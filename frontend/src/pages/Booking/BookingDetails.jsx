import React from 'react';
import PropTypes from 'prop-types';
import { Card, Typography, Box, Chip, Button } from '@mui/material';
import { format } from 'date-fns';

const BookingDetails = ({ booking }) => {
  const formatDate = (dateString) => {
    return format(new Date(dateString), 'PPP p');
  };

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case 'confirmed':
        return 'success';
      case 'pending':
        return 'warning';
      case 'cancelled':
        return 'error';
      default:
        return 'default';
    }
  };

  return (
    <Card sx={{ p: 3, mb: 2, boxShadow: 2 }}>
      <Box display="flex" justifyContent="space-between" alignItems="flex-start">
        <Box>
          <Typography variant="h6" gutterBottom>
            {booking.eventName}
          </Typography>
          <Typography variant="body1" color="text.secondary" gutterBottom>
            Booking ID: {booking.bookingId}
          </Typography>
          <Typography variant="body2" gutterBottom>
            Event Date: {formatDate(booking.eventDate)}
          </Typography>
          <Typography variant="body2" gutterBottom>
            Booking Date: {formatDate(booking.bookingDate)}
          </Typography>
          <Typography variant="body2" gutterBottom>
            Number of Tickets: {booking.numberOfTickets}
          </Typography>
          <Typography variant="body2" gutterBottom>
            Total Amount: ${booking.totalAmount}
          </Typography>
        </Box>
        <Box display="flex" flexDirection="column" alignItems="flex-end">
          <Chip
            label={booking.status}
            color={getStatusColor(booking.status)}
            sx={{ mb: 2 }}
          />
          {booking.status.toLowerCase() !== 'cancelled' && (
            <Button
              variant="outlined"
              color="error"
              size="small"
              onClick={() => booking.onCancelBooking(booking.bookingId)}
            >
              Cancel Booking
            </Button>
          )}
        </Box>
      </Box>
    </Card>
  );
};

BookingDetails.propTypes = {
  booking: PropTypes.shape({
    bookingId: PropTypes.string.isRequired,
    eventName: PropTypes.string.isRequired,
    eventDate: PropTypes.string.isRequired,
    bookingDate: PropTypes.string.isRequired,
    numberOfTickets: PropTypes.number.isRequired,
    totalAmount: PropTypes.number.isRequired,
    status: PropTypes.string.isRequired,
    onCancelBooking: PropTypes.func.isRequired,
  }).isRequired,
};

export default BookingDetails;
