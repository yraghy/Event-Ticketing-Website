const express = require('express');
const router = express.Router();
const BookingController = require('../controllers/BookingController');
const authorizationMiddleware = require('../middleware/authorizationMiddleware');

// Book tickets (standard users only)
router.post(
  '/',
  authorizationMiddleware(['user']),
  BookingController.createBooking
);

// Get booking details
router.get(
  '/:id',
  authorizationMiddleware(['admin', 'user']),
  BookingController.getBookingById
);

// Cancel booking
router.delete(
  '/:id',
  authorizationMiddleware(['admin', 'user']),
  BookingController.cancelBooking
);

// Get all bookings for current user
router.get(
  '/user/me',
  authorizationMiddleware(['admin', 'user']),
  BookingController.getUserBookings
);

module.exports = router;