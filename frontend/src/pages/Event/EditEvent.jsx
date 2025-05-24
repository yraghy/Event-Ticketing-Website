import React, { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import axios from "../../config/axios";
import "../../stylesheets/EventEdit.css";
import { toast } from 'react-toastify';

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

  const [formErrors, setFormErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [hasChanges, setHasChanges] = useState(false);
  const [initialFormData, setInitialFormData] = useState({});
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

  // Validate single field
  const validateField = useCallback((name, value) => {
    let error = "";

    switch (name) {
      case "title":
        if (!value) error = "Title is required";
        else if (value.length > 100)
          error = "Title must be less than 100 characters";
        break;
      case "date":
        if (!value) error = "Date is required";
        else {
          const eventDate = new Date(value);
          if (eventDate < new Date())
            error = "Event date must be in the future";
        }
        break;
      case "location":
        if (!value) error = "Location is required";
        break;
      case "ticketPricing":
        if (value < 0) error = "Price cannot be negative";
        break;
      case "totalTickets":
        if (value < 0) error = "Tickets cannot be negative";
        break;
      default:
        break;
    }

    return error;
  }, []);

  // Validate all fields
  const validateForm = useCallback(() => {
    const errors = {};

    Object.entries(formData).forEach(([key, value]) => {
      const error = validateField(key, value);
      if (error) errors[key] = error;
    });

    return errors;
  }, [formData, validateField]);

  useEffect(() => {
    const fetchEventDetails = async () => {
      try {
        // If we already have event data from location state, use it
        if (eventData) {
          // Format date for input field (YYYY-MM-DDThh:mm)
          const eventDate = eventData.date
              ? new Date(eventData.date).toISOString().slice(0, 16)
              : "";

          const processedData = {
            title: eventData.title || "",
            description: eventData.description || "",
            date: eventDate,
            location: eventData.location || "",
            category: eventData.category || "",
            ticketPricing: eventData.ticketPricing || 0,
            totalTickets: eventData.totalTickets || 0,
            image: eventData.image || "",
          };

          setFormData(processedData);
          setInitialFormData(processedData);
          setLoading(false);
          return;
        }

        // Otherwise fetch from API
        const response = await axios.get(`/events/${eventId}`);
        const event = response.data;

        // Format date for input field (YYYY-MM-DDThh:mm)
        const eventDate = event.date
            ? new Date(event.date).toISOString().slice(0, 16)
            : "";

        const processedData = {
          title: event.title || "",
          description: event.description || "",
          date: eventDate,
          location: event.location || "",
          category: event.category || "",
          ticketPricing: event.ticketPricing || 0,
          totalTickets: event.totalTickets || 0,
          image: event.image || "",
        };

        setFormData(processedData);
        setInitialFormData(processedData);
        setError(null);
      } catch (err) {
        console.error("Error fetching event details:", err);
        toast.error(err.response?.data?.message || "Failed to load event details");
        navigate('/my-events');
      } finally {
        setLoading(false);
      }
    };

    fetchEventDetails();
  }, [eventId, eventData, navigate]);

  // Check for unsaved changes
  useEffect(() => {
    if (Object.keys(initialFormData).length === 0) return;

    // Compare current form data with initial data
    const isDifferent = Object.keys(formData).some((key) => {
      return (
          JSON.stringify(formData[key]) !== JSON.stringify(initialFormData[key])
      );
    });

    setHasChanges(isDifferent);
  }, [formData, initialFormData]);

  // Add confirmation before leaving if there are unsaved changes
  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (hasChanges) {
        e.preventDefault();
        e.returnValue =
            "You have unsaved changes. Are you sure you want to leave?";
        return e.returnValue;
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [hasChanges]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    // Special handling for numeric fields
    const processedValue =
        name === "ticketPricing" || name === "totalTickets"
            ? value === ""
                ? ""
                : Number(value)
            : value;

    setFormData((prev) => ({
      ...prev,
      [name]: processedValue,
    }));

    // Live validation
    const error = validateField(name, processedValue);
    setFormErrors((prev) => ({
      ...prev,
      [name]: error,
    }));
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    const error = validateField(name, value);

    setFormErrors((prev) => ({
      ...prev,
      [name]: error,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate all fields
    const errors = validateForm();
    setFormErrors(errors);

    if (Object.keys(errors).length > 0) {
      setError("Please correct the errors in the form");
      return;
    }

    setSubmitting(true);
    setError(null);
    setSuccess(null);

    try {
      await axios.put(
          `http://localhost:8000/api/v1/events/${eventId}`,
          formData,
          { withCredentials: true }
      );

      setSuccess("Event updated successfully!");
      setHasChanges(false);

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

  const handleCancel = () => {
    if (hasChanges) {
      const confirmed = window.confirm(
          "You have unsaved changes. Are you sure you want to leave?"
      );
      if (!confirmed) return;
    }
    navigate("/admin/events");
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
                onBlur={handleBlur}
                className={formErrors.title ? "input-error" : ""}
                required
                placeholder="Enter event title"
            />
            {formErrors.title && (
                <div className="error-message">{formErrors.title}</div>
            )}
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
                  onBlur={handleBlur}
                  className={formErrors.date ? "input-error" : ""}
                  required
              />
              {formErrors.date && (
                  <div className="error-message">{formErrors.date}</div>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="location">Location *</label>
              <input
                  type="text"
                  id="location"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={formErrors.location ? "input-error" : ""}
                  required
                  placeholder="Event location"
              />
              {formErrors.location && (
                  <div className="error-message">{formErrors.location}</div>
              )}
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

          {formData.image && (
              <div className="image-preview">
                <h3>Image Preview</h3>
                <img
                    src={formData.image}
                    alt="Event preview"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src =
                          "https://via.placeholder.com/400x200?text=Invalid+Image+URL";
                    }}
                />
              </div>
          )}

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="ticketPricing">Ticket Price ($)</label>
              <input
                  type="number"
                  id="ticketPricing"
                  name="ticketPricing"
                  value={formData.ticketPricing}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={formErrors.ticketPricing ? "input-error" : ""}
                  min="0"
                  step="0.01"
                  placeholder="0.00"
              />
              {formErrors.ticketPricing && (
                  <div className="error-message">{formErrors.ticketPricing}</div>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="totalTickets">Total Tickets</label>
              <input
                  type="number"
                  id="totalTickets"
                  name="totalTickets"
                  value={formData.totalTickets}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={formErrors.totalTickets ? "input-error" : ""}
                  min="0"
                  placeholder="Number of available tickets"
              />
              {formErrors.totalTickets && (
                  <div className="error-message">{formErrors.totalTickets}</div>
              )}
            </div>
          </div>

          <div className="form-actions">
            <button
                type="button"
                className="btn-cancel"
                onClick={handleCancel}
                disabled={submitting}
            >
              Cancel
            </button>
            <button
                type="submit"
                className={`btn-submit ${hasChanges ? "has-changes" : ""}`}
                disabled={
                    submitting ||
                    Object.keys(formErrors).some((key) => formErrors[key])
                }
            >
              {submitting ? "Updating..." : "Update Event"}
            </button>
          </div>
        </form>
      </div>
  );
};

export default EditEvent;
