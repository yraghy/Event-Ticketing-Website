import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, Typography, Button, Box, CircularProgress, Alert } from '@mui/material';
import axios from 'axios';
import { format } from 'date-fns';

const BookingDetails = () => {
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { id } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchBookingDetails = async () => {
      try {
        const response = await axios.get(`/api/bookings/${id}`);
        setBooking(response.data);
        setError(null);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to fetch booking details');
      } finally {
        setLoading(false);
      }
    };

    fetchBookingDetails();
  }, [id]);

  const handleCancelBooking = async () => {
    try {
      await axios.patch(`/api/bookings/${id}/cancel`);
      // Refresh booking details
      const response = await axios.get(`/api/bookings/${id}`);
      setBooking(response.data);
      setError(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to cancel booking');
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box m={2}>
        <Alert severity="error">{error}</Alert>
      </Box>
    );
  }

  if (!booking) {
    return (
      <Box m={2}>
        <Alert severity="info">Booking not found</Alert>
      </Box>
    );
  }

  return (
    <Box m={2}>
      <Card>
        <CardContent>
          <Typography variant="h5" gutterBottom>
            Booking Details
          </Typography>
          
          <Typography variant="h6" color="primary" gutterBottom>
            {booking.event.title}
          </Typography>

          <Box my={2}>
            <Typography variant="body1">
              <strong>Booking ID:</strong> {booking._id}
            </Typography>
            <Typography variant="body1">
              <strong>Status:</strong> {booking.status}
            </Typography>
            <Typography variant="body1">
              <strong>Number of Tickets:</strong> {booking.quantity}
            </Typography>
            <Typography variant="body1">
              <strong>Total Price:</strong> ${booking.totalPrice}
            </Typography>
            <Typography variant="body1">
              <strong>Booking Date:</strong> {format(new Date(booking.createdAt), 'PPP')}
            </Typography>
          </Box>

          <Box my={2}>
            <Typography variant="h6" gutterBottom>
              Event Details
            </Typography>
            <Typography variant="body1">
              <strong>Date:</strong> {format(new Date(booking.event.date), 'PPP')}
            </Typography>
            <Typography variant="body1">
              <strong>Location:</strong> {booking.event.location}
            </Typography>
          </Box>

          <Box mt={3} display="flex" gap={2}>
            <Button
              variant="contained"
              color="primary"
              onClick={() => navigate('/bookings')}
            >
              Back to Bookings
            </Button>
            {booking.status === 'Confirmed' && (
              <Button
                variant="contained"
                color="error"
                onClick={handleCancelBooking}
              >
                Cancel Booking
              </Button>
            )}
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default BookingDetails;
