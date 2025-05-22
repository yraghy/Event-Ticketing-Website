import React, { useState, useEffect } from "react";
import {
  Container,
  Typography,
  Box,
  CircularProgress,
  Alert,
  Chip,
  Button,
  Grid,
  Paper,
  Divider,
  Card,
  CardMedia,
  CardContent,
} from "@mui/material";
import { format } from "date-fns";
import { useParams, useNavigate } from "react-router-dom";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import PersonIcon from "@mui/icons-material/Person";
import ConfirmationNumberIcon from "@mui/icons-material/ConfirmationNumber";
import axios from "../../config/axios";
import { toast } from "react-toastify";

// Default placeholder image
const DEFAULT_IMAGE =
  "https://placehold.co/600x400/e9ecef/495057?text=Event+Image";

const EventDetails = () => {
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { id } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchEventDetails = async () => {
      try {
        setLoading(true);
        const response = await axios.get(`/events/${id}`);
        setEvent(response.data);
        setError(null);
      } catch (err) {
        console.error("Error fetching event details:", err);
        setError(
          err.response?.data?.message || "Failed to fetch event details"
        );
        toast.error("Failed to fetch event details");
      } finally {
        setLoading(false);
      }
    };

    fetchEventDetails();
  }, [id]);

  const handleBuyTicket = () => {
    navigate(`/purchase/${id}`);
  };

  if (loading) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight="60vh"
      >
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Container sx={{ mt: 4 }}>
        <Alert severity="error">{error}</Alert>
      </Container>
    );
  }

  if (!event) {
    return (
      <Container sx={{ mt: 4 }}>
        <Alert severity="info">Event not found</Alert>
      </Container>
    );
  }

  return (
    <Container sx={{ mt: 4, mb: 8 }}>
      <Card elevation={3} sx={{ overflow: "hidden", mb: 4 }}>
        <CardMedia
          component="img"
          height="300"
          image={
            event.image
              ? `data:${event.image.contentType};base64,${
                  typeof event.image.data === "string"
                    ? event.image.data
                    : btoa(
                        String.fromCharCode(...new Uint8Array(event.image.data))
                      )
                }`
              : DEFAULT_IMAGE
          }
          alt={event.title}
          sx={{ objectFit: "cover" }}
        />
        <CardContent>
          <Box
            display="flex"
            justifyContent="space-between"
            alignItems="center"
            mb={2}
          >
            <Typography variant="h4" component="h1">
              {event.title}
            </Typography>
            <Chip
              label={event.category || "Other"}
              color="primary"
              variant="outlined"
            />
          </Box>

          <Grid container spacing={3}>
            <Grid item xs={12} md={8}>
              <Paper
                elevation={0}
                sx={{ p: 3, bgcolor: "#f8f9fa", borderRadius: 2, mb: 3 }}
              >
                <Typography variant="h6" gutterBottom>
                  Event Description
                </Typography>
                <Typography variant="body1" paragraph>
                  {event.description}
                </Typography>
              </Paper>

              <Paper
                elevation={0}
                sx={{ p: 3, bgcolor: "#f8f9fa", borderRadius: 2 }}
              >
                <Typography variant="h6" gutterBottom>
                  Event Details
                </Typography>
                <Box display="flex" alignItems="center" mb={2}>
                  <CalendarTodayIcon sx={{ mr: 2, color: "primary.main" }} />
                  <Typography>
                    {format(
                      new Date(event.date),
                      "EEEE, MMMM d, yyyy 'at' h:mm a"
                    )}
                  </Typography>
                </Box>
                <Box display="flex" alignItems="center" mb={2}>
                  <LocationOnIcon sx={{ mr: 2, color: "primary.main" }} />
                  <Typography>{event.location}</Typography>
                </Box>
                <Box display="flex" alignItems="center" mb={2}>
                  <PersonIcon sx={{ mr: 2, color: "primary.main" }} />
                  <Typography>
                    Organized by {event.organizer?.name || "Unknown"}
                  </Typography>
                </Box>
              </Paper>
            </Grid>

            <Grid item xs={12} md={4}>
              <Paper elevation={3} sx={{ p: 3, borderRadius: 2 }}>
                <Typography variant="h6" gutterBottom>
                  Ticket Information
                </Typography>
                <Box display="flex" justifyContent="space-between" mb={2}>
                  <Typography variant="body1">Price:</Typography>
                  <Typography variant="body1" fontWeight="bold">
                    ${event.ticketPricing}
                  </Typography>
                </Box>
                <Box display="flex" justifyContent="space-between" mb={3}>
                  <Typography variant="body1">Available Tickets:</Typography>
                  <Typography
                    variant="body1"
                    fontWeight="bold"
                    color={
                      event.remainingTickets > 10
                        ? "success.main"
                        : event.remainingTickets > 0
                        ? "warning.main"
                        : "error.main"
                    }
                  >
                    {event.remainingTickets} / {event.totalTickets}
                  </Typography>
                </Box>
                <Divider sx={{ mb: 3 }} />
                <Button
                  variant="contained"
                  color="primary"
                  size="large"
                  fullWidth
                  startIcon={<ConfirmationNumberIcon />}
                  onClick={handleBuyTicket}
                  disabled={event.remainingTickets <= 0}
                >
                  {event.remainingTickets > 0 ? "Get Tickets" : "Sold Out"}
                </Button>
                {event.remainingTickets <= 10 && event.remainingTickets > 0 && (
                  <Alert severity="warning" sx={{ mt: 2 }}>
                    Only {event.remainingTickets} tickets left!
                  </Alert>
                )}
                {event.remainingTickets <= 0 && (
                  <Alert severity="error" sx={{ mt: 2 }}>
                    This event is sold out.
                  </Alert>
                )}
              </Paper>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    </Container>
  );
};

export default EventDetails;
