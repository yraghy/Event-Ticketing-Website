// backend/routes/Bookings.js
import express from 'express';
import BookingController from '../controllers/BookingController.js';
import authorizationMiddleware from '../middleware/authorizationMiddleware.js';

const router = express.Router();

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

// Get all bookings for current user      !!!!!!!!!!!!!This should be in users.js; its route is api/v1/users/bookings!!!!!!!!!!!!!!!!!!!
router.get(
    '/user/me',
    authorizationMiddleware(['System Admin', 'Standard User']),
    BookingController.getUserBookings
);

export default router;