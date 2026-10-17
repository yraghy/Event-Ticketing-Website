import React, { useState, useEffect } from "react";
import { useParams, useNavigate, useLocation, Link } from "react-router-dom";
import { format } from "date-fns";
import axios from "../../config/axios";
import { useAuth } from "../../context/AuthContext";
import { toast } from "react-toastify";
import EventImage from "../../components/EventImage.jsx";
import Icon from "../../components/Icon.jsx";
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, CircularProgress } from "@mui/material";

const MAX_PER_BOOKING = 10;

const formatPrice = (price) =>
  Number(price) === 0 ? "Free" : `$${Number(price).toFixed(2).replace(/\.00$/, "")}`;

const STATUS_STYLES = {
  upcoming: "bg-success-bg text-success",
  soldOut: "bg-danger-bg text-danger",
  ended: "bg-surface-2 text-muted",
  pending: "bg-warning-bg text-warning",
  declined: "bg-danger-bg text-danger",
};

function getEventStatus(event) {
  if (event.status === "pending") return { key: "pending", text: "Pending approval" };
  if (event.status === "declined" || event.status === "rejected") return { key: "declined", text: "Declined" };
  if (new Date(event.date) < new Date()) return { key: "ended", text: "Event ended" };
  if ((event.remainingTickets || 0) <= 0) return { key: "soldOut", text: "Sold out" };
  return { key: "upcoming", text: "On sale" };
}

function DetailTile({ icon, label, children }) {
  return (
    <div className="flex gap-4 rounded-2xl border border-line bg-surface p-5">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-warning-bg text-accent-text">
        <Icon name={icon} />
      </span>
      <div className="min-w-0">
        <div className="font-mono text-xs tracking-[0.1em] text-subtle">{label}</div>
        <div className="mt-1 font-medium break-words">{children}</div>
      </div>
    </div>
  );
}

function CenteredMessage({ title, message, action, onAction }) {
  return (
    <main className="min-h-[70vh] bg-bg text-fg font-body flex items-center justify-center px-6">
      <div className="max-w-md w-full rounded-2xl border border-line bg-surface p-8 text-center shadow-card">
        <span className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-warning-bg text-accent-text">
          <Icon name="info" className="h-6 w-6" />
        </span>
        <h1 className="font-display uppercase text-4xl">{title}</h1>
        <p className="mt-3 text-muted">{message}</p>
        <button
          onClick={onAction}
          className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-accent px-6 font-semibold text-accent-fg hover:brightness-95"
        >
          {action}
        </button>
      </div>
    </main>
  );
}

const EventDetails = () => {
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [ticketQuantity, setTicketQuantity] = useState(1);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  useEffect(() => {
    const fetchEventDetails = async () => {
      setLoading(true);
      try {
        const response = await axios.get(`/events/${id}?t=${Date.now()}`);
        setEvent(response.data);
        setTicketQuantity(1);
        setError(null);
      } catch (err) {
        console.error("Error fetching event details:", err);
        setError(
          err.response?.status === 404
            ? null
            : err.response?.data?.message || "Failed to load event details. Please try again later."
        );
        setEvent(null);
      } finally {
        setLoading(false);
      }
    };
    fetchEventDetails();
  }, [id, location.search]); // Re-fetch when URL parameters change

  const maxQuantity = Math.min(event?.remainingTickets || 0, MAX_PER_BOOKING);
  const changeQuantity = (delta) =>
    setTicketQuantity((q) => Math.min(Math.max(q + delta, 1), Math.max(maxQuantity, 1)));

  const handlePurchaseClick = () => {
    if (!user) {
      toast.error("Please login to purchase tickets");
      navigate("/login", { state: { from: location.pathname } });
      return;
    }
    setIsBookingModalOpen(true);
  };

  const handlePurchaseConfirm = async () => {
    if (!user) {
      toast.error("Please login to purchase tickets");
      navigate("/login", { state: { from: location.pathname } });
      return;
    }

    setIsProcessing(true);
    try {
      // First check availability
      const availabilityCheck = await axios.get(`/events/${id}`);
      const latest = availabilityCheck.data;

      if (!latest.remainingTickets || latest.remainingTickets < ticketQuantity) {
        toast.error("Sorry, not enough tickets available.");
        setIsBookingModalOpen(false);
        return;
      }

      const response = await axios.post(`/bookings`, {
        eventId: id,
        numberOfTickets: ticketQuantity,
      });

      if (response.data) {
        toast.success("Tickets booked successfully!");
        setIsBookingModalOpen(false);
        // Redirect to bookings page after a short delay to show the success message
        setTimeout(() => {
          navigate("/bookings");
        }, 1500);
      }
    } catch (error) {
      console.error("Booking error:", error);
      toast.error(error.response?.data?.message || "Failed to book tickets. Please try again.");
      if (error.response?.status === 400) {
        setIsBookingModalOpen(false);
      }
    } finally {
      setIsProcessing(false);
    }
  };

  if (loading) {
    return (
      <main className="bg-bg font-body" aria-busy="true">
        <div className="container mx-auto px-6 py-10 animate-pulse">
          <div className="h-4 w-28 rounded-full bg-surface-2" />
          <div className="mt-8 h-20 w-3/4 rounded-2xl bg-surface-2" />
          <div className="mt-10 flex flex-wrap gap-10">
            <div className="flex-[999_1_560px] h-[420px] rounded-3xl bg-surface-2" />
            <div className="flex-[1_1_340px] h-[360px] rounded-3xl bg-surface-2" />
          </div>
          <span className="sr-only">Loading event details…</span>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <CenteredMessage
        title="Something went wrong"
        message={error}
        action="Go back"
        onAction={() => navigate(-1)}
      />
    );
  }

  if (!event) {
    return (
      <CenteredMessage
        title="Event not found"
        message="The event you're looking for doesn't exist or has been removed."
        action="Browse events"
        onAction={() => navigate("/events")}
      />
    );
  }

  const status = getEventStatus(event);
  const onSale = status.key === "upcoming";
  const canBook = !user || user.role === "Standard User";
  const date = new Date(event.date);
  const total = Number(event.ticketPricing) * ticketQuantity;
  const soldPct = event.totalTickets
    ? Math.round(((event.totalTickets - event.remainingTickets) / event.totalTickets) * 100)
    : 0;
  const lowStock = onSale && event.remainingTickets <= 10;

  return (
    <main className="bg-bg text-fg font-body">
      <div className="container mx-auto px-6 pt-8 pb-20">
        <Link
          to="/events"
          className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-muted hover:text-fg"
        >
          <Icon name="arrowLeft" className="h-4 w-4" />
          All events
        </Link>

        <header className="mt-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-line-strong px-3 py-1 font-mono text-xs tracking-[0.1em] uppercase">
              {event.category || "Other"}
            </span>
            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${STATUS_STYLES[status.key]}`}>
              {status.text}
            </span>
          </div>
          <h1 className="mt-5 font-display font-normal uppercase text-5xl sm:text-7xl lg:text-[96px] leading-[0.95] break-words">
            {event.title}
          </h1>
          <p className="mt-4 font-mono text-sm sm:text-[15px] text-fg-dim">
            {format(date, "EEE d MMM yyyy · HH:mm").toUpperCase()} — {event.location}
          </p>
        </header>

        <div className="mt-10 flex flex-wrap items-start gap-10">
          <div className="flex-[999_1_560px] min-w-0">
            <div className="relative aspect-[16/10] overflow-hidden rounded-3xl border border-line">
              <EventImage
                event={event}
                className="absolute inset-0 h-full w-full"
                titleClassName="text-5xl sm:text-6xl"
              />
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <DetailTile icon="calendar" label="DATE">
                {format(date, "EEEE, d MMMM yyyy")}
              </DetailTile>
              <DetailTile icon="clock" label="TIME">
                {format(date, "HH:mm")}
              </DetailTile>
              <DetailTile icon="pin" label="VENUE">
                {event.location}
              </DetailTile>
              <DetailTile icon="user" label="ORGANIZER">
                {event.organizer?.name || "Unknown"}
              </DetailTile>
            </div>

            <section aria-labelledby="about-title" className="mt-12">
              <h2 id="about-title" className="font-display font-normal uppercase text-4xl">
                About this event
              </h2>
              <p className="mt-4 max-w-3xl text-lg leading-relaxed text-fg-dim whitespace-pre-line">
                {event.description || "The organizer hasn't added a description yet."}
              </p>
            </section>
          </div>

          <aside
            aria-label="Tickets"
            className="flex-[1_1_340px] max-lg:order-first lg:sticky lg:top-6 rounded-3xl border border-line bg-surface p-6 sm:p-7 shadow-card"
          >
            <div className="font-mono text-xs tracking-[0.12em] text-subtle">TICKETS</div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-display text-6xl leading-none">{formatPrice(event.ticketPricing)}</span>
              {Number(event.ticketPricing) > 0 && <span className="text-muted">per ticket</span>}
            </div>

            <div className="mt-6">
              <div className="flex justify-between text-sm">
                <span className={lowStock ? "font-semibold text-danger" : "text-muted"}>
                  {event.remainingTickets <= 0
                    ? "No tickets left"
                    : lowStock
                      ? `Only ${event.remainingTickets} left`
                      : `${event.remainingTickets} of ${event.totalTickets} left`}
                </span>
                <span className="font-mono text-subtle">{soldPct}% sold</span>
              </div>
              <div
                className="mt-2 h-2 overflow-hidden rounded-full bg-surface-2"
                role="progressbar"
                aria-label="Tickets sold"
                aria-valuenow={soldPct}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div
                  className={`h-full rounded-full ${lowStock || !event.remainingTickets ? "bg-danger" : "bg-accent"}`}
                  style={{ width: `${soldPct}%` }}
                />
              </div>
            </div>

            {onSale && canBook ? (
              <>
                <div className="mt-7 flex items-center justify-between gap-4">
                  <span id="qty-label" className="font-medium">
                    Quantity
                  </span>
                  <div
                    role="group"
                    aria-labelledby="qty-label"
                    className="flex items-center gap-1 rounded-full border border-line bg-bg p-1"
                  >
                    <button
                      type="button"
                      onClick={() => changeQuantity(-1)}
                      disabled={ticketQuantity <= 1}
                      aria-label="Decrease quantity"
                      className="flex h-10 w-10 items-center justify-center rounded-full bg-transparent text-fg hover:bg-surface-2 disabled:opacity-35 disabled:hover:bg-transparent"
                    >
                      <Icon name="minus" className="h-4 w-4" strokeWidth={2.2} />
                    </button>
                    <output aria-live="polite" className="w-8 text-center font-mono text-lg font-medium">
                      {ticketQuantity}
                    </output>
                    <button
                      type="button"
                      onClick={() => changeQuantity(1)}
                      disabled={ticketQuantity >= maxQuantity}
                      aria-label="Increase quantity"
                      className="flex h-10 w-10 items-center justify-center rounded-full bg-transparent text-fg hover:bg-surface-2 disabled:opacity-35 disabled:hover:bg-transparent"
                    >
                      <Icon name="plus" className="h-4 w-4" strokeWidth={2.2} />
                    </button>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-line pt-5">
                  <span className="text-muted">Total</span>
                  <span className="font-mono text-2xl font-medium">{formatPrice(total)}</span>
                </div>

                <button
                  onClick={handlePurchaseClick}
                  className="mt-6 flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-accent text-lg font-semibold text-accent-fg shadow-[0_8px_24px_rgba(255,176,32,0.35)] transition hover:brightness-95 hover:-translate-y-px active:translate-y-0"
                >
                  {user ? "Book tickets" : "Sign in to book"}
                  <Icon name="arrowRight" className="h-5 w-5" strokeWidth={2.2} />
                </button>
                <p className="mt-4 flex items-start gap-2 text-sm text-muted">
                  <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-success" strokeWidth={2.4} />
                  Free cancellation from My Bookings until the event starts.
                </p>
              </>
            ) : (
              <div className="mt-7 rounded-2xl bg-surface-2 p-5">
                <p className="font-medium">
                  {!onSale
                    ? status.key === "soldOut"
                      ? "This event is sold out."
                      : status.key === "ended"
                        ? "This event has already taken place."
                        : "Tickets go on sale once the event is approved."
                    : "Booking is available to attendee accounts."}
                </p>
                <Link
                  to="/events"
                  className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full border border-line-strong px-5 font-semibold hover:border-fg"
                >
                  Browse other events
                  <Icon name="arrowRight" className="h-4 w-4" />
                </Link>
              </div>
            )}
          </aside>
        </div>
      </div>

      <Dialog
        open={isBookingModalOpen}
        onClose={() => !isProcessing && setIsBookingModalOpen(false)}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle>Confirm your booking</DialogTitle>
        <DialogContent>
          <div className="font-body text-fg">
            <div className="text-lg font-semibold leading-snug">{event.title}</div>
            <div className="mt-1 text-sm text-muted">
              {format(date, "EEE d MMM yyyy · HH:mm")} · {event.location}
            </div>
            <dl className="mt-5 space-y-2 rounded-2xl bg-surface-2 p-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted">Tickets</dt>
                <dd className="font-mono">{ticketQuantity}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Price per ticket</dt>
                <dd className="font-mono">{formatPrice(event.ticketPricing)}</dd>
              </div>
              <div className="flex justify-between border-t border-line pt-2 text-base font-semibold">
                <dt>Total</dt>
                <dd className="font-mono">{formatPrice(total)}</dd>
              </div>
            </dl>
          </div>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setIsBookingModalOpen(false)} disabled={isProcessing}>
            Cancel
          </Button>
          <Button onClick={handlePurchaseConfirm} variant="contained" disabled={isProcessing}>
            {isProcessing ? <CircularProgress size={22} color="inherit" /> : "Confirm booking"}
          </Button>
        </DialogActions>
      </Dialog>
    </main>
  );
};

export default EventDetails;
