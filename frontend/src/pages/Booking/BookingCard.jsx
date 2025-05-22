import React from 'react';
import { Link } from 'react-router-dom';
import {
    Card,
    CardContent,
    Typography,
    Box,
    Chip,
    Button
} from '@mui/material';
import { format } from 'date-fns';

const BookingCard = ({ booking, onCancel }) => {
    const getStatusColor = (status) => {
        switch (status?.toLowerCase()) {
            case 'confirmed':
                return 'success';
            case 'canceled':
                return 'error';
            default:
                return 'default';
        }
    };

    return (
        <Card>
            <CardContent>
                <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                    <Box>
                        <Typography variant="h6" gutterBottom>
                            {booking.event?.title || 'Event Title Not Available'}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                            Event Date: {booking.event?.date ? format(new Date(booking.event.date), 'PPP') : 'Date not available'}
                        </Typography>
                        <Typography variant="body2" gutterBottom>
                            Number of Tickets: {booking.quantity || 0}
                        </Typography>
                        <Typography variant="body2" gutterBottom>
                            Total Price: ${booking.totalPrice?.toFixed(2) || '0.00'}
                        </Typography>
                        <Typography variant="body2" gutterBottom>
                            Booked on: {booking.createdAt ? format(new Date(booking.createdAt), 'PPP') : 'Date not available'}
                        </Typography>
                    </Box>
                    <Box display="flex" flexDirection="column" alignItems="flex-end">
                        <Chip
                            label={booking.status || 'Unknown'}
                            color={getStatusColor(booking.status)}
                            sx={{ mb: 2 }}
                        />
                        <Box display="flex" gap={1}>
                            <Button
                                component={Link}
                                to={`/bookings/${booking._id}`}
                                variant="contained"
                                color="primary"
                                size="small"
                            >
                                View Details
                            </Button>
                            {booking.status?.toLowerCase() === 'confirmed' && (
                                <Button
                                    variant="outlined"
                                    color="error"
                                    size="small"
                                    onClick={() => onCancel(booking._id)}
                                >
                                    Cancel
                                </Button>
                            )}
                        </Box>
                    </Box>
                </Box>
            </CardContent>
        </Card>
    );
};

export default BookingCard;
