const express = require('express');
const router = express.Router();
const BookingController = require('../controllers/BookingController');
const authorizationMiddleware = require('../middleware/authorizationMiddleware');

// Book tickets (Standard Users only)
router.post(
    '/',
    authorizationMiddleware(['Standard User']),
    BookingController.createBooking
);

// Get booking details
router.get(
    '/:id',
    authorizationMiddleware(['System Admin', 'Standard User']),
    BookingController.getBookingById
);

// Cancel booking
router.delete(
    '/:id',
    authorizationMiddleware(['System Admin', 'Standard User']),
    BookingController.cancelBooking
);

// Get all bookings for current user
router.get(
    '/user/me',
    authorizationMiddleware(['System Admin', 'Standard User']),
    BookingController.getUserBookings
);

module.exports = router;