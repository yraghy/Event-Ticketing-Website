import React, { useState, useEffect } from "react";
import {
  Container,
  Grid,
  Card,
  CardContent,
  CardMedia,
  Typography,
  Box,
  CircularProgress,
  Alert,
  Chip,
  Button,
  CardActions,
} from "@mui/material";
import { format } from "date-fns";
import { publicAxios } from "../../config/axios";
import { useNavigate } from "react-router-dom";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";

// Default placeholder image
const DEFAULT_IMAGE =
  "https://placehold.co/600x400/e9ecef/495057?text=Event+Image";

const EventList = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const response = await publicAxios.get("/events/approved");
      setEvents(response.data);
      setError(null);
    } catch (err) {
      console.error("Error fetching events:", err);
      setError(err.response?.data?.message || "Failed to fetch events");
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = (eventId) => {
    navigate(`/events/${eventId}`);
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

  if (events.length === 0) {
    return (
      <Container sx={{ mt: 4 }}>
        <Alert severity="info">No events available at the moment.</Alert>
      </Container>
    );
  }

  return (
    <Container sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" gutterBottom>
        Upcoming Events
      </Typography>
      <Grid container spacing={3}>
        {events.map((event) => (
          <Grid item xs={12} sm={6} md={4} key={event._id}>
            <Card
              sx={{
                height: "100%",
                display: "flex",
                flexDirection: "column",
                transition: "transform 0.3s ease, box-shadow 0.3s ease",
                "&:hover": {
                  transform: "translateY(-5px)",
                  boxShadow: "0 10px 20px rgba(0,0,0,0.1)",
                },
              }}
            >
              <CardMedia
                component="img"
                height="140"
                image={
                  event.image
                    ? `data:${event.image.contentType};base64,${
                        typeof event.image.data === "string"
                          ? event.image.data
                          : btoa(
                              String.fromCharCode(
                                ...new Uint8Array(event.image.data)
                              )
                            )
                      }`
                    : DEFAULT_IMAGE
                }
                alt={event.title}
                onError={(e) => {
                  e.target.onerror = null; // Prevent infinite loop
                  e.target.src = DEFAULT_IMAGE;
                }}
              />
              <CardContent sx={{ flexGrow: 1 }}>
                <Typography gutterBottom variant="h5" component="h2">
                  {event.title}
                </Typography>
                <Typography variant="body2" color="text.secondary" paragraph>
                  {event.description?.slice(0, 100)}
                  {event.description?.length > 100 ? "..." : ""}
                </Typography>
                <Box sx={{ mt: 2 }}>
                  <Typography variant="body2" color="text.secondary">
                    📅 {format(new Date(event.date), "PPP")}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    📍 {event.location}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    💰 ${event.ticketPricing}
                  </Typography>
                </Box>
                <Box sx={{ mt: 2, display: "flex", gap: 1 }}>
                  <Chip
                    label={`${event.remainingTickets} tickets left`}
                    color={
                      event.remainingTickets > 10
                        ? "success"
                        : event.remainingTickets > 0
                        ? "warning"
                        : "error"
                    }
                    size="small"
                  />
                  <Chip
                    label={event.category || "Other"}
                    variant="outlined"
                    size="small"
                  />
                </Box>
              </CardContent>
              <CardActions sx={{ padding: "0 16px 16px 16px" }}>
                <Button
                  variant="contained"
                  color="primary"
                  size="medium"
                  fullWidth
                  endIcon={<ArrowForwardIcon />}
                  onClick={() => handleViewDetails(event._id)}
                >
                  View Details
                </Button>
              </CardActions>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Container>
  );
};

export default EventList;
