import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { format } from "date-fns";
import { publicAxios } from "../config/axios";
import { useAuth } from "../context/AuthContext";

const CATEGORIES = ["Concert", "Conference", "Workshop", "Exhibition", "Sport"];
const ON_SALE_COUNT = 5;
const LOW_STOCK = 10;

const formatPrice = (price) =>
  Number(price) === 0 ? "Free" : `$${Number(price).toFixed(2).replace(/\.00$/, "")}`;

// Events store image as a URL/data string when present; anything else falls back to a placeholder.
const imageUrl = (event) => (typeof event.image === "string" && event.image ? event.image : null);

function stockLabel(remaining) {
  if (remaining <= 0) return { text: "SOLD OUT", className: "text-subtle" };
  if (remaining <= LOW_STOCK) return { text: `${remaining} LEFT`, className: "text-amber" };
  return { text: "AVAILABLE", className: "text-cream-dim" };
}

function ArrowIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-[18px] w-[18px]"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M5 12h14" />
      <path d="M13 6l6 6-6 6" />
    </svg>
  );
}

function FeaturedEvent({ event }) {
  const image = imageUrl(event);
  const date = new Date(event.date);

  return (
    <section
      aria-labelledby="featured-title"
      className="container mx-auto px-6 pt-14 pb-16 flex flex-wrap gap-12 items-stretch"
    >
      <div className="flex-[999_1_560px] min-w-0 flex flex-col justify-between gap-8">
        <p className="font-mono text-sm tracking-[0.12em] text-amber">
          FEATURED · {event.category ? event.category.toUpperCase() : "NEXT UP"}
        </p>
        <h1
          id="featured-title"
          className="font-display font-normal uppercase text-6xl sm:text-8xl lg:text-[120px] leading-[0.92] break-words"
        >
          {event.title}
        </h1>
        <dl className="flex flex-wrap gap-8 font-mono text-[15px] text-cream-dim">
          <div>
            <dt className="text-xs text-subtle mb-1">DATE</dt>
            <dd>{format(date, "EEE d MMM · HH:mm").toUpperCase()}</dd>
          </div>
          <div>
            <dt className="text-xs text-subtle mb-1">VENUE</dt>
            <dd>{event.location}</dd>
          </div>
          <div>
            <dt className="text-xs text-subtle mb-1">FROM</dt>
            <dd>{formatPrice(event.ticketPricing)}</dd>
          </div>
        </dl>
        <div className="flex flex-wrap gap-3 items-center">
          <Link
            to={`/events/${event._id}`}
            className="flex items-center gap-2.5 min-h-13 px-7 rounded-full bg-amber text-ink font-semibold text-[17px] hover:opacity-90"
          >
            {event.remainingTickets > 0 ? "Book tickets" : "View event"}
            <ArrowIcon />
          </Link>
          {event.remainingTickets > 0 && event.remainingTickets <= 50 && (
            <span className="font-mono text-sm text-amber">
              ● {event.remainingTickets} tickets left
            </span>
          )}
        </div>
      </div>
      <div className="flex-[1_1_380px] min-h-[280px] sm:min-h-[480px] rounded border border-[#34323a] bg-surface overflow-hidden">
        {image ? (
          <img src={image} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className="h-full w-full flex items-end p-5 font-mono text-[13px] text-muted">
            {event.title}
          </div>
        )}
      </div>
    </section>
  );
}

function OnSaleRow({ event }) {
  const date = new Date(event.date);
  const stock = stockLabel(event.remainingTickets);
  const soldOut = event.remainingTickets <= 0;

  return (
    <li className="flex flex-wrap gap-x-6 gap-y-3 items-center py-5 border-t border-line">
      <div className="flex-[0_0_120px] font-mono">
        <div className="text-[13px] text-subtle">{format(date, "EEE").toUpperCase()}</div>
        <div className="text-[26px] font-medium">{format(date, "dd MMM").toUpperCase()}</div>
      </div>
      <div className="flex-[999_1_280px] min-w-0">
        <div className="text-[22px] font-semibold">{event.title}</div>
        <div className="text-sm text-muted mt-1">{event.location}</div>
      </div>
      <div className="flex-[0_0_140px] font-mono text-[13px] text-cream-dim uppercase tracking-[0.08em]">
        {event.category || "Other"}
      </div>
      <div className={`flex-[0_0_100px] font-mono text-[13px] ${stock.className}`}>{stock.text}</div>
      <Link
        to={`/events/${event._id}`}
        aria-label={`${soldOut ? "View" : "Book"} ${event.title}`}
        className="flex-[0_0_140px] flex items-center justify-center min-h-11 rounded-full border border-cream text-[15px] font-medium hover:bg-cream hover:text-ink"
      >
        {soldOut ? "View" : formatPrice(event.ticketPricing)}
      </Link>
    </li>
  );
}

function HomePage() {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const response = await publicAxios.get("/events/approved");
        const now = Date.now();
        const upcoming = response.data
          .filter((event) => new Date(event.date).getTime() >= now)
          .sort((a, b) => new Date(a.date) - new Date(b.date));
        setEvents(upcoming);
      } catch (err) {
        console.error("Error fetching events:", err);
        setError("We couldn't load events right now.");
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, []);

  const featured = events.find((event) => event.remainingTickets > 0) || events[0];
  const onSale = events.slice(0, ON_SALE_COUNT);

  return (
    <main className="min-h-screen bg-ink text-cream font-body">
      {loading ? (
        <section className="container mx-auto px-6 py-24" aria-busy="true">
          <p className="font-mono text-sm tracking-[0.12em] text-subtle">LOADING EVENTS…</p>
        </section>
      ) : featured ? (
        <FeaturedEvent event={featured} />
      ) : (
        <section className="container mx-auto px-6 pt-14 pb-16">
          <p className="font-mono text-sm tracking-[0.12em] text-amber mb-8">EVENTTIX</p>
          <h1 className="font-display font-normal uppercase text-6xl sm:text-8xl lg:text-[120px] leading-[0.92]">
            Live events,
            <br />
            booked fast
          </h1>
          <p className="mt-8 text-lg text-muted max-w-xl">
            {error || "No upcoming events yet. Check back soon."}
          </p>
        </section>
      )}

      <section aria-labelledby="on-sale-title" className="border-y border-line">
        <div className="container mx-auto px-6 py-12">
          <div className="flex flex-wrap justify-between items-baseline gap-4 mb-6">
            <h2
              id="on-sale-title"
              className="font-display font-normal uppercase text-[44px] leading-tight"
            >
              On sale now
            </h2>
            <Link to="/events" className="text-[15px] text-amber hover:underline">
              See all events →
            </Link>
          </div>
          {onSale.length > 0 ? (
            <ul>
              {onSale.map((event) => (
                <OnSaleRow key={event._id} event={event} />
              ))}
            </ul>
          ) : (
            <p className="py-5 border-t border-line text-muted">
              {loading ? "Loading…" : error || "Nothing on sale right now."}
            </p>
          )}
        </div>
      </section>

      <section aria-labelledby="browse-title" className="container mx-auto px-6 py-14">
        <h2
          id="browse-title"
          className="font-mono font-medium text-sm tracking-[0.12em] text-subtle mb-5"
        >
          BROWSE BY CATEGORY
        </h2>
        <ul className="flex flex-wrap gap-x-7 gap-y-1 font-display uppercase text-5xl sm:text-[64px] leading-[1.1]">
          {CATEGORIES.map((category, index) => (
            <li key={category} className="flex gap-7">
              <Link
                to={`/events?category=${encodeURIComponent(category)}`}
                className="hover:text-amber"
              >
                {category}
              </Link>
              {index < CATEGORIES.length - 1 && (
                <span aria-hidden="true" className="text-amber">/</span>
              )}
            </li>
          ))}
        </ul>
      </section>

      {(!user || user.role === "Organizer") && (
        <section className="container mx-auto px-6 mb-14">
          <div className="bg-amber text-ink rounded p-10 flex flex-wrap gap-6 justify-between items-center">
            <div className="flex-[1_1_420px]">
              <h2 className="font-display font-normal uppercase text-[40px] leading-tight mb-2">
                Running an event?
              </h2>
              <p className="text-[17px] leading-relaxed max-w-xl">
                Publish it, set ticket prices and capacity, and track sales from
                your organizer dashboard.
              </p>
            </div>
            <Link
              to={user ? "/my-events/new" : "/register"}
              className="flex items-center min-h-13 px-7 rounded-full bg-ink text-cream font-semibold hover:opacity-90"
            >
              {user ? "Create an event" : "Get started"}
            </Link>
          </div>
        </section>
      )}

      <footer className="border-t border-line px-6 py-8">
        <div className="container mx-auto flex flex-wrap justify-between gap-4 text-sm text-muted">
          <p>© {new Date().getFullYear()} EventTix</p>
          <nav aria-label="Footer" className="flex flex-wrap gap-6">
            <Link to="/events" className="hover:text-amber">Events</Link>
            <Link to="/contact" className="hover:text-amber">Contact</Link>
          </nav>
        </div>
      </footer>
    </main>
  );
}

export default HomePage;
