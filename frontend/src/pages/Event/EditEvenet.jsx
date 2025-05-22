import React, { useState, useEffect } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import "../../stylesheets/EventForms.css";

const EditEvent = () => {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const eventData = location.state?.event || null;

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    date: "",
    location: "",
    category: "",
    ticketPricing: 0,
    totalTickets: 0,
    image: "",
  });

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [categories] = useState([
    "Music",
    "Arts",
    "Sports",
    "Food",
    "Business",
    "Technology",
    "Health",
    "Education",
    "Other",
  ]);

  useEffect(() => {
    const fetchEventDetails = async () => {
      // If we already have event data from location state, use it
      if (eventData) {
        // Format date for input field (YYYY-MM-DDThh:mm)
        const eventDate = eventData.date
          ? new Date(eventData.date).toISOString().slice(0, 16)
          : "";

        setFormData({
          title: eventData.title || "",
          description: eventData.description || "",
          date: eventDate,
          location: eventData.location || "",
          category: eventData.category || "",
          ticketPricing: eventData.ticketPricing || 0,
          totalTickets: eventData.totalTickets || 0,
          image: eventData.image || "",
        });
        setLoading(false);
        return;
      }

      // Otherwise fetch from API
      try {
        const response = await axios.get(
          `http://localhost:8000/api/v1/events/${eventId}`,
          { withCredentials: true }
        );

        const event = response.data;
        // Format date for input field (YYYY-MM-DDThh:mm)
        const eventDate = event.date
          ? new Date(event.date).toISOString().slice(0, 16)
          : "";

        setFormData({
          title: event.title || "",
          description: event.description || "",
          date: eventDate,
          location: event.location || "",
          category: event.category || "",
          ticketPricing: event.ticketPricing || 0,
          totalTickets: event.totalTickets || 0,
          image: event.image || "",
        });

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
  }, [eventId, eventData]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    // Special handling for numeric fields
    if (name === "ticketPricing" || name === "totalTickets") {
      setFormData({
        ...formData,
        [name]: value === "" ? "" : Number(value),
      });
    } else {
      setFormData({
        ...formData,
        [name]: value,
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setSuccess(null);

    try {
      // Validate form
      if (!formData.title) {
        throw new Error("Title is required");
      }
      if (!formData.date) {
        throw new Error("Date is required");
      }
      if (!formData.location) {
        throw new Error("Location is required");
      }
      if (formData.ticketPricing < 0) {
        throw new Error("Ticket price cannot be negative");
      }
      if (formData.totalTickets < 0) {
        throw new Error("Total tickets cannot be negative");
      }

      await axios.put(
        `http://localhost:8000/api/v1/events/${eventId}`,
        formData,
        { withCredentials: true }
      );

      setSuccess("Event updated successfully!");

      // Wait a moment before redirecting
      setTimeout(() => {
        navigate("/admin/events");
      }, 2000);
    } catch (err) {
      console.error("Error updating event:", err);
      setError(
        err.message ||
          err.response?.data?.message ||
          "Failed to update event. Please try again later."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="form-container loading">
        <div className="spinner">
          <span className="visually-hidden">Loading event details...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="form-container">
      <div className="form-header">
        <h1>Edit Event</h1>
        <p>Update the event details below</p>
      </div>

      {error && (
        <div className="alert alert-error">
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
            <line x1="12" y1="16" x2="12.01" y2="16"></line>
          </svg>
          {error}
        </div>
      )}

      {success && (
        <div className="alert alert-success">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
            <polyline points="22 4 12 14.01 9 11.01"></polyline>
          </svg>
          {success}
        </div>
      )}

      <form onSubmit={handleSubmit} className="event-form">
        <div className="form-group">
          <label htmlFor="title">Event Title *</label>
          <input
            type="text"
            id="title"
            name="title"
            value={formData.title}
            onChange={handleChange}
            required
            placeholder="Enter event title"
          />
        </div>

        <div className="form-group">
          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows="4"
            placeholder="Describe your event"
          ></textarea>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="date">Date and Time *</label>
            <input
              type="datetime-local"
              id="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="location">Location *</label>
            <input
              type="text"
              id="location"
              name="location"
              value={formData.location}
              onChange={handleChange}
              required
              placeholder="Event location"
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="category">Category</label>
            <select
              id="category"
              name="category"
              value={formData.category}
              onChange={handleChange}
            >
              <option value="">Select a category</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="image">Image URL</label>
            <input
              type="text"
              id="image"
              name="image"
              value={formData.image}
              onChange={handleChange}
              placeholder="URL to event image"
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="ticketPricing">Ticket Price ($)</label>
            <input
              type="number"
              id="ticketPricing"
              name="ticketPricing"
              value={formData.ticketPricing}
              onChange={handleChange}
              min="0"
              step="0.01"
              placeholder="0.00"
            />
          </div>

          <div className="form-group">
            <label htmlFor="totalTickets">Total Tickets</label>
            <input
              type="number"
              id="totalTickets"
              name="totalTickets"
              value={formData.totalTickets}
              onChange={handleChange}
              min="0"
              placeholder="Number of available tickets"
            />
          </div>
        </div>

        <div className="form-actions">
          <button
            type="button"
            className="btn-cancel"
            onClick={() => navigate("/admin/events")}
            disabled={submitting}
          >
            Cancel
          </button>
          <button type="submit" className="btn-submit" disabled={submitting}>
            {submitting ? "Updating..." : "Update Event"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditEvent;
