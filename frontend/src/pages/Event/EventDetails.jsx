import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import "../../stylesheets/EventDetails.css";

const EventDetails = () => {
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [ticketQuantity, setTicketQuantity] = useState(1);
  const [organizerDetails, setOrganizerDetails] = useState(null);

  const { id } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchEventDetails = async () => {
      setLoading(true);
      try {
        const response = await axios.get(
          `http://localhost:8000/api/v1/events/${id}`,
          { withCredentials: true }
        );
        setEvent(response.data);

        // Fetch organizer details if we have an organizer ID
        if (
          response.data.organizer &&
          typeof response.data.organizer === "string"
        ) {
          try {
            const orgResponse = await axios.get(
              `http://localhost:8000/api/v1/users/${response.data.organizer}`,
              { withCredentials: true }
            );
            setOrganizerDetails(orgResponse.data);
          } catch (orgErr) {
            console.error("Error fetching organizer details:", orgErr);
          }
        }

        setError(null);
      } catch (err) {
        console.error("Error fetching event details:", err);
        setError(
          err.response?.data?.message ||
            "Failed to load event details. Please try again later."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchEventDetails();
  }, [id]);

  const handleQuantityChange = (e) => {
    const value = parseInt(e.target.value);
    const maxTickets = event?.remainingTickets || 0;
    if (value > 0 && value <= maxTickets) {
      setTicketQuantity(value);
    }
  };

  const handlePurchaseTickets = () => {
    navigate(`/checkout/${id}`, {
      state: {
        event,
        quantity: ticketQuantity,
        totalPrice: (event.ticketPricing * ticketQuantity).toFixed(2),
      },
    });
  };

  // Format date for display
  const formatDate = (dateString) => {
    if (!dateString) return "TBA";
    try {
      const options = {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      };
      return new Date(dateString).toLocaleDateString(undefined, options);
    } catch {
      return "Invalid date";
    }
  };

  // Check if event is available for purchase
  const isEventAvailable = () => {
    if (!event) return false;

    const now = new Date();
    const eventDate = new Date(event.date);
    const hasRemainingTickets = (event.remainingTickets || 0) > 0;
    const isApproved = event.status === "approved" || !event.status;

    return eventDate > now && hasRemainingTickets && isApproved;
  };

  // Get event status badge text and class
  const getEventStatus = () => {
    if (!event) return { text: "Unknown", className: "status-unknown" };

    const now = new Date();
    const eventDate = new Date(event.date);

    if (event.status === "pending") {
      return { text: "Pending Approval", className: "event-pending" };
    } else if (event.status === "rejected") {
      return { text: "Rejected", className: "event-rejected" };
    } else if (eventDate < now) {
      return { text: "Event Ended", className: "event-past" };
    } else if ((event.remainingTickets || 0) === 0) {
      return { text: "Sold Out", className: "event-sold-out" };
    } else {
      return { text: "Upcoming", className: "event-upcoming" };
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner">
          <span className="visually-hidden">Loading event details...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <div className="error-alert">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="12" y1="8" x2="12" y2="12"></line>
            <line x1="12" y1="16" x2="12" y2="16"></line>
          </svg>
          <h2>Error</h2>
          <p>{error}</p>
          <button onClick={() => navigate(-1)} className="btn-back">
            Go Back
          </button>
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="not-found-container">
        <h2>Event Not Found</h2>
        <p>The event you're looking for doesn't exist or has been removed.</p>
        <button onClick={() => navigate("/events")} className="btn-back">
          Browse Events
        </button>
      </div>
    );
  }

  const status = getEventStatus();

  return (
    <div className="event-details-container">
      <div
        className="event-hero"
        style={event.image ? { backgroundImage: `url(${event.image})` } : {}}
      >
        <div className="event-hero-overlay">
          <div className="event-hero-content">
            <h1 className="eventDetails-title">{event.title}</h1>
            <div className="event-badges">
              <span className="event-category">
                {event.category || "General"}
              </span>
              <span className={status.className}>{status.text}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="event-details-content">
        <div className="event-main-info">
          <div className="event-info-card">
            <div className="event-detail-item">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                <line x1="16" y1="2" x2="16" y2="6"></line>
                <line x1="8" y1="2" x2="8" y2="6"></line>
                <line x1="3" y1="10" x2="21" y2="10"></line>
              </svg>
              <div>
                <h3>Date & Time</h3>
                <p>{formatDate(event.date)}</p>
              </div>
            </div>

            <div className="event-detail-item">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                <circle cx="12" cy="10" r="3"></circle>
              </svg>
              <div>
                <h3>Location</h3>
                <p>{event.location || "TBA"}</p>
              </div>
            </div>

            <div className="event-detail-item">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="12" cy="12" r="10"></circle>
                <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path>
                <line x1="12" y1="17" x2="12.01" y2="17"></line>
              </svg>
              <div>
                <h3>Organizer</h3>
                <p>
                  {organizerDetails?.name ||
                    (typeof event.organizer === "object" &&
                      event.organizer?.name) ||
                    "Event Organizer"}
                </p>
              </div>
            </div>

            <div className="event-detail-item">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect>
                <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path>
              </svg>
              <div>
                <h3>Total Capacity</h3>
                <p>{event.totalTickets || "Unlimited"}</p>
              </div>
            </div>
          </div>

          <div className="event-description">
            <h2>About This Event</h2>
            <div className="event-description-content">
              {event.description ? (
                <p>{event.description}</p>
              ) : (
                <p>No description available for this event.</p>
              )}
            </div>
          </div>
        </div>

        <div className="event-sidebar">
          <div className="ticket-purchase-card">
            <h2>Tickets</h2>
            <div className="ticket-price">
              <span className="price">${event.ticketPricing.toFixed(2)}</span>
              <span className="per-ticket">per ticket</span>
            </div>

            <div className="tickets-available">
              {(event.remainingTickets || 0) > 0 ? (
                <p>{event.remainingTickets} tickets remaining</p>
              ) : (
                <p className="sold-out-text">Sold Out</p>
              )}
            </div>

            {isEventAvailable() ? (
              <>
                <div className="ticket-quantity">
                  <label htmlFor="ticket-quantity">Quantity:</label>
                  <div className="quantity-selector">
                    <button
                      onClick={() =>
                        ticketQuantity > 1 &&
                        setTicketQuantity(ticketQuantity - 1)
                      }
                      className="quantity-btn"
                      disabled={ticketQuantity <= 1}
                    >
                      -
                    </button>
                    <input
                      id="ticket-quantity"
                      type="number"
                      min="1"
                      max={event.remainingTickets}
                      value={ticketQuantity}
                      onChange={handleQuantityChange}
                    />
                    <button
                      onClick={() =>
                        ticketQuantity < event.remainingTickets &&
                        setTicketQuantity(ticketQuantity + 1)
                      }
                      className="quantity-btn"
                      disabled={ticketQuantity >= event.remainingTickets}
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="total-price">
                  <span>Total:</span>
                  <span className="price">
                    ${(event.ticketPricing * ticketQuantity).toFixed(2)}
                  </span>
                </div>

                <button
                  className="btn-purchase"
                  onClick={handlePurchaseTickets}
                >
                  Purchase Tickets
                </button>
              </>
            ) : (
              <button className="btn-unavailable" disabled>
                {status.text}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventDetails;
