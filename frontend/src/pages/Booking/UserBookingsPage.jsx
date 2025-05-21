import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
    Container,
    Typography,
    Box,
    Grid,
    CircularProgress,
    Alert,
    Button
} from '@mui/material';
import axios from 'axios';
import { toast } from 'react-toastify';
import BookingCard from './BookingCard';
import CancelBookingModal from './CancelBookingModal';

const UserBookingsPage = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedBooking, setSelectedBooking] = useState(null);
    const [cancelModalOpen, setCancelModalOpen] = useState(false);
    const [cancelLoading, setCancelLoading] = useState(false);

    useEffect(() => {
        fetchBookings();
    }, []);

    const fetchBookings = async () => {
        try {
            const response = await axios.get('/api/bookings/user');
            const bookingsData = response.data.bookings || response.data || [];
            setBookings(Array.isArray(bookingsData) ? bookingsData : []);
            setError(null);
        } catch (err) {
            console.error('Error fetching bookings:', err);
            setBookings([]);
            setError(err.response?.data?.message || 'Failed to fetch bookings');
        } finally {
            setLoading(false);
        }
    };

    const handleCancelClick = (booking) => {
        setSelectedBooking(booking);
        setCancelModalOpen(true);
    };

    const handleCancelConfirm = async () => {
        if (!selectedBooking) return;

        setCancelLoading(true);
        try {
            await axios.patch(`/api/bookings/${selectedBooking._id}/cancel`);
            toast.success('Booking cancelled successfully');
            fetchBookings();
            setCancelModalOpen(false);
        } catch (err) {
            console.error('Error cancelling booking:', err);
            toast.error(err.response?.data?.message || 'Failed to cancel booking');
        } finally {
            setCancelLoading(false);
        }
    };

    if (loading) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Container maxWidth="lg">
            <Box my={4}>
                <Typography variant="h4" gutterBottom>
                    My Bookings
                </Typography>

                {error && (
                    <Alert severity="error" sx={{ mb: 3 }}>
                        {error}
                    </Alert>
                )}

                {!Array.isArray(bookings) || bookings.length === 0 ? (
                    <Box textAlign="center" py={4}>
                        <Alert severity="info" sx={{ mb: 3 }}>
                            You haven't made any bookings yet.
                        </Alert>
                        <Button
                            component={Link}
                            to="/"
                            variant="contained"
                            color="primary"
                        >
                            Browse Events
                        </Button>
                    </Box>
                ) : (
                    <Grid container spacing={3}>
                        {bookings.map((booking) => (
                            <Grid item xs={12} key={booking._id}>
                                <BookingCard
                                    booking={booking}
                                    onCancel={() => handleCancelClick(booking)}
                                />
                            </Grid>
                        ))}
                    </Grid>
                )}
            </Box>

            <CancelBookingModal
                open={cancelModalOpen}
                onClose={() => setCancelModalOpen(false)}
                onConfirm={handleCancelConfirm}
                booking={selectedBooking}
                loading={cancelLoading}
            />
        </Container>
    );
};

export default UserBookingsPage;