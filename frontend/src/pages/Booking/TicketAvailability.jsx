import React, { useState, useEffect } from 'react';
import axios from 'axios';

function TicketAvailability({ eventId }) {
    const [event, setEvent] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchEventData = async () => {
            try {
                setLoading(true);
                const response = await axios.get(`/api/events/${eventId}`);
                setEvent(response.data);
            } catch (err) {
                console.error('Error fetching event data:', err);
                setError('Failed to load event information');
            } finally {
                setLoading(false);
            }
        };

        if (eventId) {
            fetchEventData();
        }
    }, [eventId]);

    if (loading) return <p>Loading ticket information...</p>;
    if (error) return <p className="text-red-500">{error}</p>;
    if (!event) return <p>No event information available</p>;

    const isAvailable = event.remainingTickets > 0;

    return (
        <div className="ticket-availability">
            {isAvailable ? (
                <div className="text-green-600">
                    <p><span className="font-bold">{event.remainingTickets}</span> tickets available</p>
                </div>
            ) : (
                <div className="text-red-600">
                    <p>Sold Out</p>
                </div>
            )}
        </div>
    );
}

export default TicketAvailability;