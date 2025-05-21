import React, { useState, useEffect } from "react";
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import Loader from '../../components/Loader';
import './BookTicketForm.css';

const BookTicketForm = ({event, onBookingComplete}) => {
    const navigate = useNavigate();

    const [numberOfTickets, setNumberOfTickets] = useState(1);
    const [loading, setLoading] = useState(false);
    const [totalPrice, setTotalPrice] = useState(event.ticketPricing);

    //Check if logged in (verify token existence)
    const isLoggedIn = localStorage.getItem('token') !== null;

    useEffect(() => {
        setTotalPrice(event.ticketPricing * numberOfTickets);
    }, [numberOfTickets, event.ticketPricing]);

    const decreaseQuantity = () => {
        if(numberOfTickets > 1){
            setNumberOfTickets(numberOfTickets - 1);
        }
    };

    const increaseQuantity = () => {
        if(numberOfTickets < event.remainingTickets){
            setNumberOfTickets(numberOfTickets + 1);
        } else {
            toast.warning(`Only ${event.remainingTickets} tickets available`);
        }
    };

    const handleQuantityChange = (e) => {
        const value = parseInt(e.target.value);

        if(isNaN(value) || value < 1) {
            setNumberOfTickets(1);
        } else if(value > event.remainingTickets) {
            setNumberOfTickets(event.remainingTickets);
            toast.warning(`Only ${event.remainingTickets} tickets available`);
        } else {
            setNumberOfTickets(value);
        }
    };

    const handleBookTicket = async (e) => {
        e.preventDefault();

        if(!isLoggedIn) {
            toast.error("Please log in to book tickets");
            navigate('/login');
            return;
        }

        if (numberOfTickets > event.remainingTickets) {
            toast.error(`Sorry, only ${event.remainingTickets} tickets available`);
            return;
        }

        setLoading(true);

        try{
            const response = await axios.post('/api/bookings', {
                eventId: event._id,
                numberOfTickets: numberOfTickets
            }, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('token')}`
                }
            });

            toast.success('Booking Successful!');

            setNumberOfTickets(1);

            if(onBookingComplete) {
                onBookingComplete(response.data);
            }

            navigate('/bookings');
        } catch (error) {
            console.error('Booking error: ', error);

            if(error.response && error.response.data) {
                toast.error(error.response.data.message || 'Failed to book tickets');

                // Redirect to login if unauthorized
                if(error.response.status === 401) {
                    navigate("/login");
                }
            } else {
                toast.error('An error occurred while booking your tickets');
            }
        } finally {
            setLoading(false);
        }
    };

    if(event.remainingTickets === 0) {
        return (
            <div className="book-ticket-form sold-out">
                <h3>Sold Out</h3>
                <p>Sorry, there are no more tickets available for this event!</p>
            </div>
        );
    }

    return (
        <div className="book-ticket-form">
            <h3>Book Tickets</h3>

            {/* Show available tickets */}
            <div className="availability-info">
                {event.remainingTickets > 10 ? (
                    <p>Tickets available <span className="accent-badge">In Stock</span></p>
                ) : (
                    <p className="limited-tickets">Only {event.remainingTickets} tickets left!</p>
                )}
            </div>

            <form onSubmit={handleBookTicket}>
                <div className="price-info">
                    <span className="ticket-price">${event.ticketPricing.toFixed(2)}</span> per ticket
                </div>

                <div className="quantity-selector">
                    <label htmlFor="quantity">Number of Tickets:</label>
                    <div className="quantity-controls">
                        <button
                            type="button"
                            className="quantity-btn"
                            onClick={decreaseQuantity}
                            disabled={numberOfTickets <= 1}
                            aria-label="Decrease quantity"
                        >
                            -
                        </button>
                        <input
                            id="quantity"
                            type="number"
                            min="1"
                            max={event.remainingTickets}
                            value={numberOfTickets}
                            onChange={handleQuantityChange}
                            aria-label="Ticket quantity"
                        />
                        <button
                            type="button"
                            className="quantity-btn"
                            onClick={increaseQuantity}
                            disabled={numberOfTickets >= event.remainingTickets}
                            aria-label="Increase quantity"
                        >
                            +
                        </button>
                    </div>
                </div>

                <div className="total-section">
                    <div className="total-label">Total Price:</div>
                    <div className="total-price">${totalPrice.toFixed(2)}</div>
                </div>

                <button
                    type="submit"
                    className="book-btn"
                    disabled={loading || !isLoggedIn}
                >
                    {loading ? <Loader size="small" /> : 'Book Now'}
                </button>
            </form>

            {!isLoggedIn && (
                <div className="login-prompt">
                    <p>Please <a href="/login">log in</a> to book tickets</p>
                </div>
            )}
        </div>
    );
};

export default BookTicketForm;