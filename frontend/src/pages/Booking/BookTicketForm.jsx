import React, { useState, useEffect } from "react";
import { useNavigate } from 'react-router-dom';
import {
    Box,
    Typography,
    Button,
    TextField,
    IconButton,
    Paper,
    Alert,
    CircularProgress,
    Divider
} from '@mui/material';
import axios from 'axios';
import { toast } from 'react-toastify';

const BookTicketForm = ({ event, onBookingComplete }) => {
    const navigate = useNavigate();
    const [numberOfTickets, setNumberOfTickets] = useState(1);
    const [loading, setLoading] = useState(false);
    const [totalPrice, setTotalPrice] = useState(event.ticketPricing);

    // Check if logged in (verify token existence)
    const isLoggedIn = localStorage.getItem('token') !== null;

    useEffect(() => {
        setTotalPrice(event.ticketPricing * numberOfTickets);
    }, [numberOfTickets, event.ticketPricing]);

    const decreaseQuantity = () => {
        if (numberOfTickets > 1) {
            setNumberOfTickets(numberOfTickets - 1);
        }
    };

    const increaseQuantity = () => {
        if (numberOfTickets < event.remainingTickets) {
            setNumberOfTickets(numberOfTickets + 1);
        } else {
            toast.warning(`Only ${event.remainingTickets} tickets available`);
        }
    };

    const handleQuantityChange = (e) => {
        const value = parseInt(e.target.value);

        if (isNaN(value) || value < 1) {
            setNumberOfTickets(1);
        } else if (value > event.remainingTickets) {
            setNumberOfTickets(event.remainingTickets);
            toast.warning(`Only ${event.remainingTickets} tickets available`);
        } else {
            setNumberOfTickets(value);
        }
    };

    const handleBookTicket = async (e) => {
        e.preventDefault();

        if (!isLoggedIn) {
            toast.error("Please log in to book tickets");
            navigate('/login');
            return;
        }

        if (numberOfTickets > event.remainingTickets) {
            toast.error(`Sorry, only ${event.remainingTickets} tickets available`);
            return;
        }

        setLoading(true);

        try {
            const response = await axios.post('/api/bookings', {
                eventId: event._id,
                numberOfTickets: numberOfTickets
            });

            toast.success('Booking Successful!');
            setNumberOfTickets(1);

            if (onBookingComplete) {
                onBookingComplete(response.data);
            }

            navigate('/bookings');
        } catch (error) {
            console.error('Booking error: ', error);

            if (error.response?.data) {
                toast.error(error.response.data.message || 'Failed to book tickets');

                // Redirect to login if unauthorized
                if (error.response.status === 401) {
                    navigate("/login");
                }
            } else {
                toast.error('An error occurred while booking your tickets');
            }
        } finally {
            setLoading(false);
        }
    };

    if (event.remainingTickets === 0) {
        return (
            <Paper elevation={3} sx={{ p: 3, mb: 2 }}>
                <Typography variant="h6" color="error" gutterBottom>
                    Sold Out
                </Typography>
                <Typography variant="body1">
                    Sorry, there are no more tickets available for this event!
                </Typography>
            </Paper>
        );
    }

    return (
        <Paper elevation={3} sx={{ p: 3, mb: 2 }}>
            <Typography variant="h6" gutterBottom>
                Book Tickets
            </Typography>

            {/* Show available tickets */}
            <Box mb={2}>
                {event.remainingTickets > 10 ? (
                    <Alert severity="success">
                        Tickets available
                    </Alert>
                ) : (
                    <Alert severity="warning">
                        Only {event.remainingTickets} tickets left!
                    </Alert>
                )}
            </Box>

            <form onSubmit={handleBookTicket}>
                <Box mb={3}>
                    <Typography variant="subtitle1" gutterBottom>
                        Price: ${event.ticketPricing.toFixed(2)} per ticket
                    </Typography>
                </Box>

                <Box mb={3}>
                    <Typography variant="subtitle1" gutterBottom>
                        Number of Tickets:
                    </Typography>
                    <Box display="flex" alignItems="center" gap={1}>
                        <IconButton
                            onClick={decreaseQuantity}
                            disabled={numberOfTickets <= 1 || loading}
                            size="small"
                        >
                            −
                        </IconButton>
                        <TextField
                            type="number"
                            value={numberOfTickets}
                            onChange={handleQuantityChange}
                            inputProps={{
                                min: 1,
                                max: event.remainingTickets,
                                style: { textAlign: 'center' }
                            }}
                            sx={{ width: '80px' }}
                        />
                        <IconButton
                            onClick={increaseQuantity}
                            disabled={numberOfTickets >= event.remainingTickets || loading}
                            size="small"
                        >
                            +
                        </IconButton>
                    </Box>
                </Box>

                <Divider sx={{ my: 2 }} />

                <Box mb={3} display="flex" justifyContent="space-between" alignItems="center">
                    <Typography variant="h6">
                        Total Price:
                    </Typography>
                    <Typography variant="h6" color="primary">
                        ${totalPrice.toFixed(2)}
                    </Typography>
                </Box>

                <Box>
                    {!isLoggedIn ? (
                        <Alert severity="info" sx={{ mb: 2 }}>
                            Please <Button color="primary" onClick={() => navigate('/login')}>log in</Button> to book tickets
                        </Alert>
                    ) : (
                        <Button
                            type="submit"
                            variant="contained"
                            color="primary"
                            fullWidth
                            disabled={loading}
                            sx={{ py: 1.5 }}
                        >
                            {loading ? <CircularProgress size={24} /> : 'Book Now'}
                        </Button>
                    )}
                </Box>
            </form>
        </Paper>
    );
};

export default BookTicketForm;