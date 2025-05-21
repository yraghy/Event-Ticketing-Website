import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import Loader from '../../components/Loader.jsx';
import '../../stylesheets/UserBookingsPage.css';
import TicketAvailability from "./TicketAvailability.jsx";
import PaymentSummary from "./PaymentSummary.jsx";
import BookingDetails from "./BookingDetails.jsx";

const UserBookingsPage = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [cancelingBookingId, setCancelingBookingId] = useState(null);

    // Fetch all bookings for the current user
    useEffect(() => {
        const fetchUserBookings = async () => {
            try {
                const response = await axios.get('/api/bookings/user', {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem('token')}`
                    }
                });
                setBookings(response.data);
            } catch (err) {
                console.error('Error fetching user bookings:', err);
                setError('Failed to load your bookings');
                toast.error('Could not load your bookings');
            } finally {
                setLoading(false);
            }
        };

        fetchUserBookings();
    }, []);

    // Handle booking cancellation
    const handleCancelBooking = async (bookingId) => {
        // Set the canceling booking ID to show loading state
        setCancelingBookingId(bookingId);

        try {
            // Make API call to cancel booking
            await axios.put(`/api/bookings/${bookingId}/cancel`, {}, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('token')}`
                }
            });

            // Update local state to reflect cancellation
            setBookings(prevBookings =>
                prevBookings.map(booking =>
                    booking._id === bookingId ? { ...booking, status: 'canceled' } : booking
                )
            );

            toast.success('Booking canceled successfully');
        } catch (err) {
            console.error('Error canceling booking:', err);
            toast.error(err.response?.data?.message || 'Failed to cancel booking');
        } finally {
            setCancelingBookingId(null);
        }
    };

    // Format date for display
    const formatDate = (dateString) => {
        const options = {
            weekday: 'short',
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        };
        return new Date(dateString).toLocaleDateString('en-US', options);
    };

    if (loading) return <Loader />;

    if (error) {
        return (
            <div className="error-container">
                <h2>Error</h2>
                <p>{error}</p>
            </div>
        );
    }

    if (bookings.length === 0) {
        return (
            <div className="no-bookings-container">
                <h2>My Bookings</h2>
                <div className="no-bookings-message">
                    <p>You don't have any bookings yet.</p>
                    <Link to="/events" className="browse-events-btn">Browse Events</Link>
                </div>
            </div>
        );
    }

    return (
        <div className="user-bookings-container">
            <h2>My Bookings</h2>

            <div className="bookings-list">
                {bookings.map(booking => (
                    <div
                        key={booking._id}
                        className={`booking-card ${booking.status === 'canceled' ? 'canceled' : ''}`}
                    >
                        <div className="booking-header">
                            <div className="booking-status">
                                {booking.status === 'confirmed' && (
                                    <span className="status-badge confirmed">Confirmed</span>
                                )}
                                {booking.status === 'canceled' && (
                                    <span className="status-badge canceled">Canceled</span>
                                )}
                            </div>
                            <div className="booking-date">
                                Booked on: {new Date(booking.createdAt).toLocaleDateString()}
                            </div>
                        </div>

                        <div className="booking-event-details">
                            <h3>{booking.event.title}</h3>
                            <div className="event-datetime">
                                <FaCalendarAlt /> {formatDate(booking.event.date)}
                            </div>
                            <div className="event-location">
                                <FaMapMarkerAlt /> {booking.event.location}
                            </div>
                        </div>

                        <div className="booking-details">
                            <div className="tickets-info">
                                <span className="ticket-count">{booking.numberOfTicketsBooked}</span> tickets
                            </div>
                            <div className="price-info">
                                Total: <span className="total-price">${booking.totalPrice.toFixed(2)}</span>
                            </div>
                        </div>

                        <div className="booking-actions">
                            <Link
                                to={`/events/${booking.event._id}`}
                                className="view-event-btn"
                            >
                                View Event
                            </Link>

                            {booking.status === 'confirmed' && (
                                <button
                                    className="cancel-booking-btn"
                                    onClick={() => handleCancelBooking(booking._id)}
                                    disabled={cancelingBookingId === booking._id}
                                >
                                    {cancelingBookingId === booking._id
                                        ? <Loader size="small" />
                                        : 'Cancel Booking'}
                                </button>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default UserBookingsPage;