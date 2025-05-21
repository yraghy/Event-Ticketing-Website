import React, { useEffect, useState } from "react";
import axios from "axios";
import "../../stylesheets/profile.css";
import { format } from "date-fns";

const UserBooking = () => {
    const [bookings, setBookings] = useState([]);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchBookings = async () => {
            try {
                const response = await axios.get("http://localhost:8000/api/v1/users/bookings", {
                    withCredentials: true,
                });
                setBookings(response.data);
            } catch (err) {
                setError("Failed to fetch bookings. Please try again.");
            } finally {
                setLoading(false);
            }
        };
        fetchBookings();
    }, []);

    if (loading) return <div className="loading-message">Loading your bookings...</div>;
    if (error) return <div className="error-message">{error}</div>;
    if (bookings.length === 0) return <div className="info-message">No bookings found.</div>;

    return (
        <div className="profile-container">
            <h2 className="profile-title">Your Bookings</h2>
            <div className="bookings-list">
                {bookings.map((booking) => (
                    <div className="booking-card" key={booking._id}>
                        <div className="booking-header">
                            <span className="booking-event-title">
                                {booking.event?.title || "Event"}
                            </span>
                            <span className={`booking-status status-${booking.status}`}>
                                {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                            </span>
                        </div>
                        <div className="booking-details">
                            <div>
                                <strong>Date:</strong>{" "}
                                {booking.event?.date
                                    ? format(new Date(booking.event.date), "PPP")
                                    : "N/A"}
                            </div>
                            <div>
                                <strong>Location:</strong> {booking.event?.location || "N/A"}
                            </div>
                            <div>
                                <strong>Tickets:</strong> {booking.numberOfTicketsBooked}
                            </div>
                            <div>
                                <strong>Total Price:</strong> ${booking.totalPrice}
                            </div>
                            <div>
                                <strong>Booked On:</strong>{" "}
                                {booking.timestamp
                                    ? format(new Date(booking.timestamp), "PPP p")
                                    : "N/A"}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default UserBooking;