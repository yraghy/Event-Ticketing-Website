import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Box,
  Alert,
  MenuItem,
  CircularProgress,
  InputAdornment
} from "@mui/material";
import { toast } from 'react-toastify';
import axios from "../../config/axios";

const CATEGORIES = [
  "Conference",
  "Workshop",
  "Concert",
  "Exhibition",
  "Sport",
  "Other"
];

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_FILE_TYPES = ['image/jpeg', 'image/png', 'image/gif'];

function CreateEvent() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    date: "",
    location: "",
    category: "",
    ticketPricing: "",
    totalTickets: "",
  });
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Check authentication on component mount
  useEffect(() => {
    const token = localStorage.getItem("token");
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    
    console.log("Auth state:", { 
      hasToken: !!token, 
      user,
      role: user.role 
    });

    if (!token) {
      toast.error("You must be logged in to create an event");
      navigate("/login");
      return;
    }

    if (user.role !== "Organizer") {
      toast.error("Only organizers can create events");
      navigate("/");
      return;
    }
  }, [navigate]);

  const validateForm = () => {
    if (!formData.title?.trim()) {
      setError("Event title is required");
      return false;
    }
    if (!formData.date) {
      setError("Event date is required");
      return false;
    }
    if (new Date(formData.date) < new Date()) {
      setError("Event date cannot be in the past");
      return false;
    }
    if (!formData.location?.trim()) {
      setError("Location is required");
      return false;
    }
    if (!formData.ticketPricing || Number(formData.ticketPricing) < 0) {
      setError("Please enter a valid ticket price");
      return false;
    }
    if (!formData.totalTickets || Number(formData.totalTickets) < 1) {
      setError("Please enter a valid number of tickets");
      return false;
    }
    return true;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!ALLOWED_FILE_TYPES.includes(file.type)) {
      setError("Please upload an image file (JPEG, PNG, or GIF)");
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError("File size should be less than 5MB");
      return;
    }

    setImage(file);
    setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!validateForm()) return;

    // Convert form data to proper format
    const eventPayload = {
      title: formData.title,
      description: formData.description || "",
      date: formData.date,
      location: formData.location,
      category: formData.category || "Other",
      ticketPricing: Number(formData.ticketPricing),
      totalTickets: Number(formData.totalTickets),
    };

    const token = localStorage.getItem("token");
    if (!token) {
      toast.error("You must be logged in to create an event");
      navigate("/login");
      return;
    }

    setLoading(true);

    try {
      console.log("Submitting event data:", eventPayload);
      const response = await axios.post("/events", eventPayload);

      console.log("Event creation response:", response.data);
      toast.success("Event created successfully! It will be visible after admin approval.");
      
      // Clear form
      setFormData({
        title: "",
        description: "",
        date: "",
        location: "",
        category: "",
        ticketPricing: "",
        totalTickets: "",
      });
      setImage(null);
      
      // Navigate after a short delay to allow the user to see the success message
      setTimeout(() => {
        navigate("/events");
      }, 1500);
    } catch (err) {
      console.error("Error creating event:", {
        error: err,
        response: err.response?.data,
        status: err.response?.status,
        headers: err.response?.headers
      });
      setError(err.response?.data?.message || "Failed to create event");
      toast.error(err.response?.data?.message || "Failed to create event");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="md">
      <Box my={4}>
        <Paper elevation={3} sx={{ p: 4 }}>
          <Typography variant="h4" gutterBottom align="center">
            Create New Event
          </Typography>

          {error && (
            <Alert severity="error" sx={{ mb: 3 }}>
              {error}
            </Alert>
          )}

          <form onSubmit={handleSubmit}>
            <Box display="flex" flexDirection="column" gap={3}>
              <TextField
                label="Event Title"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
                fullWidth
              />

              <TextField
                label="Description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                multiline
                rows={4}
                fullWidth
              />

              <TextField
                label="Event Date & Time"
                name="date"
                type="datetime-local"
                value={formData.date}
                onChange={handleChange}
                required
                fullWidth
                InputLabelProps={{
                  shrink: true,
                }}
                inputProps={{
                  min: new Date().toISOString().slice(0, 16)
                }}
              />

              <TextField
                label="Location"
                name="location"
                value={formData.location}
                onChange={handleChange}
                required
                fullWidth
              />

              <TextField
                select
                label="Category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                fullWidth
              >
                <MenuItem value="">
                  <em>Select a category</em>
                </MenuItem>
                {CATEGORIES.map((category) => (
                  <MenuItem key={category} value={category}>
                    {category}
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                label="Ticket Price"
                name="ticketPricing"
                type="number"
                value={formData.ticketPricing}
                onChange={handleChange}
                required
                fullWidth
                InputProps={{
                  startAdornment: <InputAdornment position="start">$</InputAdornment>,
                  inputProps: { min: 0, step: 0.01 }
                }}
              />

              <TextField
                label="Total Available Tickets"
                name="totalTickets"
                type="number"
                value={formData.totalTickets}
                onChange={handleChange}
                required
                fullWidth
                InputProps={{
                  inputProps: { min: 1 }
                }}
              />

              <Box>
                <input
                  accept="image/*"
                  style={{ display: 'none' }}
                  id="image-upload"
                  type="file"
                  onChange={handleImageChange}
                />
                <label htmlFor="image-upload">
                  <Button variant="outlined" component="span" fullWidth>
                    Upload Event Image
                  </Button>
                </label>
                {image && (
                  <Typography variant="caption" display="block" mt={1}>
                    Selected file: {image.name}
                  </Typography>
                )}
              </Box>

              <Button
                type="submit"
                variant="contained"
                color="primary"
                size="large"
                disabled={loading}
                fullWidth
              >
                {loading ? (
                  <>
                    <CircularProgress size={24} sx={{ mr: 1 }} />
                    Creating Event...
                  </>
                ) : (
                  "Create Event"
                )}
              </Button>
            </Box>
          </form>
        </Paper>
      </Box>
    </Container>
  );
}

export default CreateEvent;
