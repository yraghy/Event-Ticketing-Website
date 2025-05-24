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
  IconButton,
  Breadcrumbs,
  Link,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Snackbar,
  Rating,
  Avatar,
  Tooltip,
} from "@mui/material";
import { format } from "date-fns";
import { useParams, useNavigate, Link as RouterLink } from "react-router-dom";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import PersonIcon from "@mui/icons-material/Person";
import ConfirmationNumberIcon from "@mui/icons-material/ConfirmationNumber";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ShareIcon from "@mui/icons-material/Share";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import CategoryIcon from "@mui/icons-material/Category";
import VerifiedIcon from "@mui/icons-material/Verified";
import axios from "../../config/axios";
import { toast } from "react-toastify";

// Default placeholder image
const DEFAULT_IMAGE =
  "https://placehold.co/600x400/e9ecef/495057?text=Event+Image";

const EventDetails = () => {
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const { id } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchEventDetails = async () => {
      try {
        setLoading(true);
        const response = await axios.get(`/events/${id}`);
        setEvent(response.data);
        setError(null);
        // Set page title for SEO
        document.title = `${response.data.title} - EventTix`;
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

    // Cleanup function
    return () => {
      document.title = "EventTix"; // Reset title on unmount
    };
  }, [id]);

  const handleBuyTicket = () => {
    if (event.remainingTickets > 0) {
      setOpenDialog(true);
    }
  };

  const confirmPurchase = () => {
    setOpenDialog(false);
    navigate(`/purchase/${id}`);
  };

  const cancelPurchase = () => {
    setOpenDialog(false);
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator
        .share({
          title: event.title,
          text: `Check out this event: ${event.title}`,
          url: window.location.href,
        })
        .catch((error) => console.error("Error sharing:", error));
    } else {
      // Fallback - copy to clipboard
      navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied to clipboard!");
    }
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
      {/* Breadcrumbs navigation */}
      <Breadcrumbs aria-label="breadcrumb" sx={{ mb: 2 }}>
        <Link component={RouterLink} to="/" color="inherit">
          Home
        </Link>
        <Link component={RouterLink} to="/events" color="inherit">
          Events
        </Link>
        <Typography color="text.primary">{event.title}</Typography>
      </Breadcrumbs>

      {/* Back button */}
      <Box sx={{ mb: 3 }}>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate("/events")}
          variant="text"
          color="primary"
        >
          Back to Events
        </Button>
      </Box>

      <Card elevation={3} sx={{ overflow: "hidden", mb: 4, borderRadius: 2 }}>
        <Box sx={{ position: "relative" }}>
          <CardMedia
            component="img"
            height="100"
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
            sx={{ objectFit: "cover" }}
          />

          {/* Event status badge */}
          <Chip
            label={
              event.status === "approved"
                ? "Confirmed Event"
                : "Pending Approval"
            }
            color={event.status === "approved" ? "success" : "warning"}
            icon={event.status === "approved" ? <VerifiedIcon /> : null}
            sx={{
              position: "absolute",
              top: 16,
              right: 16,
              fontWeight: "bold",
            }}
          />
        </Box>

        <CardContent sx={{ p: 4 }}>
          <Box
            display="flex"
            justifyContent="space-between"
            alignItems="flex-start"
            mb={3}
          >
            <Box>
              <Typography
                variant="h3"
                component="h1"
                gutterBottom
                fontWeight="bold"
              >
                {event.title}
              </Typography>
              <Box display="flex" flexWrap="wrap" gap={1} mb={2}>
                <Chip
                  label={event.category || "Other"}
                  color="primary"
                  variant="outlined"
                  icon={<CategoryIcon />}
                  size="medium"
                />
                {event.tags &&
                  event.tags.map((tag, index) => (
                    <Chip key={index} label={tag} size="small" />
                  ))}
              </Box>
            </Box>

            <Tooltip title="Share this event">
              <IconButton
                aria-label="share"
                onClick={handleShare}
                color="primary"
                sx={{
                  bgcolor: "rgba(25, 118, 210, 0.08)",
                  height: 48,
                  width: 48,
                }}
              >
                <ShareIcon />
              </IconButton>
            </Tooltip>
          </Box>

          <Grid container spacing={4}>
            <Grid item xs={12} md={8}>
              <Paper
                elevation={0}
                sx={{ p: 4, bgcolor: "#f8f9fa", borderRadius: 2, mb: 4 }}
              >
                <Typography variant="h5" gutterBottom fontWeight="medium">
                  About This Event
                </Typography>
                <Typography variant="body1" paragraph sx={{ lineHeight: 1.8 }}>
                  {event.description}
                </Typography>
              </Paper>

              <Paper
                elevation={0}
                sx={{ p: 4, bgcolor: "#f8f9fa", borderRadius: 2 }}
              >
                <Typography variant="h5" gutterBottom fontWeight="medium">
                  Event Details
                </Typography>

                <Grid container spacing={3}>
                  <Grid item xs={12} md={6}>
                    <Box sx={{ mb: 3 }}>
                      <Box display="flex" alignItems="center" mb={1.5}>
                        <CalendarTodayIcon
                          sx={{ mr: 2, color: "primary.main" }}
                        />
                        <Typography variant="subtitle1" fontWeight="medium">
                          Date & Time
                        </Typography>
                      </Box>
                      <Typography variant="body1" sx={{ ml: 6 }}>
                        {format(new Date(event.date), "EEEE, MMMM d, yyyy")}
                      </Typography>
                      <Typography variant="body1" sx={{ ml: 6 }}>
                        {format(new Date(event.date), "h:mm a")}
                      </Typography>
                    </Box>

                    <Box>
                      <Box display="flex" alignItems="center" mb={1.5}>
                        <AccessTimeIcon sx={{ mr: 2, color: "primary.main" }} />
                        <Typography variant="subtitle1" fontWeight="medium">
                          Duration
                        </Typography>
                      </Box>
                      <Typography variant="body1" sx={{ ml: 6 }}>
                        {event.duration || "2 hours"}{" "}
                        {/* Fallback if duration not specified */}
                      </Typography>
                    </Box>
                  </Grid>

                  <Grid item xs={12} md={6}>
                    <Box sx={{ mb: 3 }}>
                      <Box display="flex" alignItems="center" mb={1.5}>
                        <LocationOnIcon sx={{ mr: 2, color: "primary.main" }} />
                        <Typography variant="subtitle1" fontWeight="medium">
                          Location
                        </Typography>
                      </Box>
                      <Typography variant="body1" sx={{ ml: 6 }}>
                        {event.location}
                      </Typography>
                    </Box>

                    <Box>
                      <Box display="flex" alignItems="center" mb={1.5}>
                        <PersonIcon sx={{ mr: 2, color: "primary.main" }} />
                        <Typography variant="subtitle1" fontWeight="medium">
                          Organizer
                        </Typography>
                      </Box>
                      <Box display="flex" alignItems="center" sx={{ ml: 6 }}>
                        <Avatar sx={{ mr: 2, width: 24, height: 24 }}>
                          {(event.organizer?.name || "U")[0]}
                        </Avatar>
                        <Typography variant="body1">
                          {event.organizer?.name || "Unknown"}
                        </Typography>
                      </Box>
                    </Box>
                  </Grid>
                </Grid>
              </Paper>
            </Grid>

            <Grid item xs={12} md={4}>
              <Paper
                elevation={3}
                sx={{ p: 4, borderRadius: 2, position: "sticky", top: 20 }}
              >
                <Typography variant="h5" gutterBottom fontWeight="medium">
                  Ticket Information
                </Typography>

                <Box sx={{ mb: 3, p: 2, bgcolor: "#f8f9fa", borderRadius: 1 }}>
                  <Box display="flex" justifyContent="space-between" mb={1}>
                    <Typography variant="body1" color="text.secondary">
                      Price:
                    </Typography>
                    <Typography
                      variant="h6"
                      fontWeight="bold"
                      color="primary.main"
                    >
                      ${event.ticketPricing}
                    </Typography>
                  </Box>

                  <Box display="flex" justifyContent="space-between">
                    <Typography variant="body1" color="text.secondary">
                      Available:
                    </Typography>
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
                </Box>

                <Button
                  variant="contained"
                  color="primary"
                  size="large"
                  fullWidth
                  startIcon={<ConfirmationNumberIcon />}
                  onClick={handleBuyTicket}
                  disabled={event.remainingTickets <= 0}
                  sx={{
                    py: 1.5,
                    borderRadius: 2,
                    fontWeight: "bold",
                    boxShadow: "0 4px 12px rgba(25, 118, 210, 0.3)",
                  }}
                >
                  {event.remainingTickets > 0 ? "Get Tickets" : "Sold Out"}
                </Button>

                {event.remainingTickets <= 10 && event.remainingTickets > 0 && (
                  <Alert
                    severity="warning"
                    sx={{ mt: 2, borderRadius: 1 }}
                    variant="filled"
                  >
                    Only {event.remainingTickets} tickets left!
                  </Alert>
                )}

                {event.remainingTickets <= 0 && (
                  <Alert
                    severity="error"
                    sx={{ mt: 2, borderRadius: 1 }}
                    variant="filled"
                  >
                    This event is sold out.
                  </Alert>
                )}

                <Box sx={{ mt: 4 }}>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mb: 1 }}
                  >
                    * Tickets are non-refundable
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    * Please arrive 15 minutes before the event
                  </Typography>
                </Box>
              </Paper>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Confirmation Dialog */}
      <Dialog open={openDialog} onClose={cancelPurchase}>
        <DialogTitle>Confirm Ticket Purchase</DialogTitle>
        <DialogContent>
          <Typography>
            You are about to purchase tickets for "{event.title}". Continue to
            the payment process?
          </Typography>
          <Box mt={2}>
            <Typography variant="body2" color="text.secondary">
              Price: ${event.ticketPricing} per ticket
            </Typography>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={cancelPurchase} color="inherit">
            Cancel
          </Button>
          <Button onClick={confirmPurchase} color="primary" variant="contained">
            Continue to Payment
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default EventDetails;
