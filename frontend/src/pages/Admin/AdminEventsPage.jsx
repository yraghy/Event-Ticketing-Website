import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "../../stylesheets/AdminEventsPage.css";

const AdminEventsPage = () => {
  const [events, setEvents] = useState([]);
  const [filteredEvents, setFilteredEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [redirectMessage, setRedirectMessage] = useState(null);
  const eventsPerPage = 9; // 3x3 grid layout

  const navigate = useNavigate();

  useEffect(() => {
    setLoading(true);
    console.log("Fetching events from /api/v1/events/all...");

    // Store timeouts for cleanup
    let redirectTimer = null;

    const fetchEvents = async () => {
      try {
        const response = await axios.get(
          "http://localhost:8000/api/v1/events/all",
          {
            withCredentials: true,
          }
        );
        setEvents(response.data);
        setFilteredEvents(response.data);
        setError(null);
      } catch (err) {
        console.error("Error fetching events:", err);

        // Handle specific error cases with safe access
        if (err.response?.status === 403) {
          setError(
            "You don't have permission to access this page. Only Organizers and System Admins can view all events."
          );
          setRedirectMessage("Redirecting to unauthorized page...");
          redirectTimer = setTimeout(() => {
            navigate("/unauthorized");
          }, 3000);
        } else if (err.response?.status === 401) {
          setError("Please login to access this page");
          setRedirectMessage("Redirecting to login page...");
          redirectTimer = setTimeout(() => {
            navigate("/login");
          }, 2000);
        } else {
          // Better handling for network errors where err.response might be undefined
          setError(
            err.response?.data?.message ||
              "Failed to fetch events. Please check your connection."
          );
        }
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();

    // Cleanup function properly returned from useEffect
    return () => {
      if (redirectTimer) clearTimeout(redirectTimer);
    };
  }, [navigate]);

  useEffect(() => {
    // Filter events based on search term with null safety
    const results = events.filter(
      (event) =>
        event.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        event.location?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        event.organizer?.name?.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredEvents(results);
    setCurrentPage(1); // Reset to first page on new search
  }, [searchTerm, events]);

  const handleEditEvent = (event) => {
    navigate(`/admin/events/edit/${event._id}`, {
      state: { event },
    });
  };

  const handleViewDetails = (eventId) => {
    navigate(`/events/${eventId}`);
  };

  const handleCreateEvent = () => {
    navigate("/admin/events/create");
  };

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };

  // Format date for display with error handling
  const formatDate = (dateString) => {
    if (!dateString) return "Invalid date";
    try {
      const options = { year: "numeric", month: "short", day: "numeric" };
      return new Date(dateString).toLocaleDateString(undefined, options);
    } catch (error) {
      console.error("Error formatting date:", error);
      return "Invalid date format";
    }
  };

  // Get event status with proper error handling
  const getEventStatus = (event) => {
    if (!event || !event.date) return "Unknown";

    try {
      const now = new Date();
      const eventDate = new Date(event.date);

      if (event.status === "pending") return "Pending";
      if (event.status === "rejected") return "Rejected";
      if (eventDate < now) return "Completed";
      if ((event.remainingTickets || 0) === 0) return "Sold Out";
      return "Upcoming";
    } catch {
      return "Unknown";
    }
  };

  // Get status class for styling
  const getStatusClass = (status) => {
    switch (status) {
      case "Completed":
        return "status-completed";
      case "Sold Out":
        return "status-sold-out";
      case "Upcoming":
        return "status-upcoming";
      case "Pending":
        return "status-pending";
      case "Rejected":
        return "status-rejected";
      default:
        return "status-unknown";
    }
  };

  // Pagination logic
  const indexOfLastEvent = currentPage * eventsPerPage;
  const indexOfFirstEvent = indexOfLastEvent - eventsPerPage;
  const currentEvents = filteredEvents.slice(
    indexOfFirstEvent,
    indexOfLastEvent
  );
  const totalPages = Math.ceil(filteredEvents.length / eventsPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-container">
        <div className="error-alert">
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
            <line x1="12" y1="8" x2="12" y2="12"></line>
            <line x1="12" y1="16" x2="12" y2="16"></line>
          </svg>
          <p>{error}</p>
          {redirectMessage && (
            <p className="redirect-message">{redirectMessage}</p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="admin-container">
      <div className="page-header">
        <h1 className="page-title">Event Management</h1>
        <button onClick={handleCreateEvent} className="btn-create-event">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
          Create New Event
        </button>
      </div>

      <div className="search-filter">
        <input
          type="text"
          placeholder="Search by title, location or organizer..."
          className="search-input"
          value={searchTerm}
          onChange={handleSearch}
        />
      </div>

      {/* Card layout for events */}
      <div className="events-grid">
        {currentEvents.length === 0 ? (
          <div className="no-events-message">No events found</div>
        ) : (
          currentEvents.map((event) => {
            const status = getEventStatus(event);
            const statusClass = getStatusClass(status);

            return (
              <div key={event._id} className="event-card">
                <div className="event-card-header">
                  <h3 className="event-title">{event.title || "Untitled"}</h3>
                  <span className={`event-status ${statusClass}`}>
                    {status}
                  </span>
                </div>

                <div className="event-card-content">
                  <div className="event-info">
                    <div className="event-detail">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <rect
                          x="3"
                          y="4"
                          width="18"
                          height="18"
                          rx="2"
                          ry="2"
                        ></rect>
                        <line x1="16" y1="2" x2="16" y2="6"></line>
                        <line x1="8" y1="2" x2="8" y2="6"></line>
                        <line x1="3" y1="10" x2="21" y2="10"></line>
                      </svg>
                      <span>{formatDate(event.date)}</span>
                    </div>

                    <div className="event-detail">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                        <circle cx="12" cy="10" r="3"></circle>
                      </svg>
                      <span>{event.location || "No location"}</span>
                    </div>

                    <div className="event-detail">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <line x1="12" y1="1" x2="12" y2="23"></line>
                        <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
                      </svg>
                      <span>
                        ${(event.ticketPricing || event.price || 0).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="event-card-footer">
                  <button
                    className="btn btn-view"
                    onClick={() => handleViewDetails(event._id)}
                    aria-label={`View details for ${event.title || "event"}`}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                      <circle cx="12" cy="12" r="3"></circle>
                    </svg>
                    View Details
                  </button>
                  <button
                    className="btn btn-edit"
                    onClick={() => handleEditEvent(event)}
                    aria-label={`Edit ${event.title || "event"}`}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                    </svg>
                    Edit Event
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {totalPages > 1 && (
        <div className="pagination">
          <button
            onClick={() => paginate(currentPage - 1)}
            disabled={currentPage === 1}
          >
            Previous
          </button>

          {[...Array(totalPages)].map((_, index) => (
            <button
              key={index + 1}
              onClick={() => paginate(index + 1)}
              className={currentPage === index + 1 ? "active" : ""}
            >
              {index + 1}
            </button>
          ))}

          <button
            onClick={() => paginate(currentPage + 1)}
            disabled={currentPage === totalPages}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default AdminEventsPage;
