import React, { useState, useEffect } from "react";
import axios from "../../config/axios";
import { useNavigate } from "react-router-dom";
import {
  Container,
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Button,
  TextField,
  CircularProgress,
  Alert,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import { format } from 'date-fns';
import DeleteEvent from "../Event/DeleteEvent";
import { toast } from 'react-toastify';

const AdminEventsPage = () => {
  const [events, setEvents] = useState([]);
  const [filteredEvents, setFilteredEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [eventToDelete, setEventToDelete] = useState(null);
  const [approvalLoading, setApprovalLoading] = useState(false);
  const eventsPerPage = 9;

  const navigate = useNavigate();

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const response = await axios.get("/events/all");
      setEvents(response.data);
      setFilteredEvents(response.data);
      setError(null);
    } catch (err) {
      console.error("Error fetching events:", err);
      if (err.response?.status === 403) {
        setError("You don't have permission to access this page.");
        setTimeout(() => navigate("/unauthorized"), 3000);
      } else if (err.response?.status === 401) {
        setError("Please login to access this page");
        setTimeout(() => navigate("/login"), 2000);
      } else {
        setError(err.response?.data?.message || "Failed to fetch events");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let filtered = events;

    // Apply status filter
    if (statusFilter !== "all") {
      filtered = filtered.filter(event => event.status === statusFilter);
    }

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(
          event =>
              event.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
              event.location?.toLowerCase().includes(searchTerm.toLowerCase()) ||
              event.organizer?.name?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredEvents(filtered);
    setCurrentPage(1);
  }, [searchTerm, statusFilter, events]);

  const handleApproveEvent = async (eventId) => {
    try {
      setApprovalLoading(true);
      const response = await axios.put(`/events/${eventId}`, {
        status: 'approved'
      });
      toast.success("Event approved successfully");
      await fetchEvents(); // Refresh the events list
    } catch (err) {
      console.error("Error approving event:", err);
      toast.error(err.response?.data?.message || "Failed to approve event");
    } finally {
      setApprovalLoading(false);
    }
  };

  const handleDeclineEvent = async (eventId) => {
    try {
      setApprovalLoading(true);
      const response = await axios.put(`/events/${eventId}`, {
        status: 'declined'
      });
      toast.success("Event declined successfully");
      await fetchEvents(); // Refresh the events list
    } catch (err) {
      console.error("Error declining event:", err);
      toast.error(err.response?.data?.message || "Failed to decline event");
    } finally {
      setApprovalLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'approved':
        return 'success';
      case 'pending':
        return 'warning';
      case 'declined':
        return 'error';
      default:
        return 'default';
    }
  };

  // Pagination
  const indexOfLastEvent = currentPage * eventsPerPage;
  const indexOfFirstEvent = indexOfLastEvent - eventsPerPage;
  const currentEvents = filteredEvents.slice(indexOfFirstEvent, indexOfLastEvent);
  const totalPages = Math.ceil(filteredEvents.length / eventsPerPage);

  if (loading) {
    return (
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
          <CircularProgress />
        </Box>
    );
  }

  if (error) {
    return (
        <Container>
          <Alert severity="error" sx={{ mt: 4 }}>
            {error}
          </Alert>
        </Container>
    );
  }

  return (
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Box mb={4}>
          <Typography variant="h4" gutterBottom>
            Manage Events
          </Typography>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={6} md={4}>
              <TextField
                  fullWidth
                  label="Search events"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  variant="outlined"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <FormControl fullWidth variant="outlined">
                <InputLabel>Status Filter</InputLabel>
                <Select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    label="Status Filter"
                >
                  <MenuItem value="all">All Events</MenuItem>
                  <MenuItem value="pending">Pending</MenuItem>
                  <MenuItem value="approved">Approved</MenuItem>
                  <MenuItem value="declined">Declined</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </Box>

        <Grid container spacing={3}>
          {currentEvents.map((event) => (
              <Grid item xs={12} sm={6} md={4} key={event._id}>
                <Card>
                  <CardContent>
                    <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                      <Typography variant="h6" gutterBottom>
                        {event.title}
                      </Typography>
                      <Chip
                          label={event.status}
                          color={getStatusColor(event.status)}
                          size="small"
                      />
                    </Box>

                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      📅 {format(new Date(event.date), 'PPP')}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      📍 {event.location}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      👤 {event.organizer?.name || 'Unknown Organizer'}
                    </Typography>

                    <Box mt={2} display="flex" gap={1} flexWrap="wrap">
                      {event.status === 'pending' && (
                          <>
                            <Button
                                variant="contained"
                                color="success"
                                size="small"
                                onClick={() => handleApproveEvent(event._id)}
                                disabled={approvalLoading}
                            >
                              Approve
                            </Button>
                            <Button
                                variant="contained"
                                color="error"
                                size="small"
                                onClick={() => handleDeclineEvent(event._id)}
                                disabled={approvalLoading}
                            >
                              Decline
                            </Button>
                          </>
                      )}
                      <Button
                          variant="outlined"
                          size="small"
                          onClick={() => navigate(`/events/${event._id}`)}
                      >
                        View Details
                      </Button>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
          ))}
        </Grid>

        {filteredEvents.length > eventsPerPage && (
            <Box display="flex" justifyContent="center" mt={4}>
              {[...Array(totalPages)].map((_, index) => (
                  <Button
                      key={index + 1}
                      variant={currentPage === index + 1 ? "contained" : "outlined"}
                      onClick={() => setCurrentPage(index + 1)}
                      sx={{ mx: 0.5 }}
                  >
                    {index + 1}
                  </Button>
              ))}
            </Box>
        )}

        {eventToDelete && (
            <DeleteEvent
                event={eventToDelete}
                onClose={() => setEventToDelete(null)}
                onDeleted={(deletedEventId) => {
                  setEvents(events.filter(e => e._id !== deletedEventId));
                  setEventToDelete(null);
                }}
            />
        )}
      </Container>
  );
};

export default AdminEventsPage;
