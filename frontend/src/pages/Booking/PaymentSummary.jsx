import React, { useState , useEffect } from 'react';
import TicketAvailability from "./TicketAvailability.jsx";

function PaymentSummary({BookingId}) {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [event, setEvent] = useState(null);
    const [totalPrice, setTotalPrice] = useState(0);
    const [ticketCount, setTicketCount] = useState(0);

    useEffect(() => {
        const fetchBookingDetails = async () => {
            setLoading(true);
            try {
                const response = await fetch(`/api/bookings/${BookingId}`);
                if (!response.ok) {
                    throw new Error('Failed to fetch booking details');
                }
                const data = await response.json();
                setEvent(data.event);
                setTotalPrice(data.totalPrice);
                setTicketCount(data.numberOfTicketsBooked);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchBookingDetails();
    }, [BookingId]);

    return(
        <div className="payment-summary">
            {loading && <p>Loading payment summary...</p>}
            {error && <p className="text-red-500">{error}</p>}
            {event && (
                <div>
                    <h2 className="text-lg font-bold">Payment Summary</h2>
                    <p><strong>Event:</strong> {event.title}</p>
                    <p><strong>Date:</strong> {new Date(event.date).toLocaleDateString()}</p>
                    <p><strong>Location:</strong> {event.location}</p>
                    <p><strong>Total Tickets:</strong> {ticketCount}</p>
                    <p><strong>Total Price:</strong> ${totalPrice.toFixed(2)}</p>
                </div>
            )}
        </div>
    )
}
export default TicketAvailability;