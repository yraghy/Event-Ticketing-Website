const express = require('express');
const router = express.Router();
const BookingController = require('../controllers/BookingController');
const authorizationMiddleware = require('../middleware/authorizationMiddleware');

router.post('/', authorizationMiddleware(['Standard User']), BookingController.bookEvent);

router.get('/:id', BookingController.viewBooking);

router.delete('/:id', authorizationMiddleware(['System Admin','Standard User']), BookingController.cancelBooking);

router.get('/user/me', authorizationMiddleware(['System Admin', 'Standard User']), BookingController.getUserBookings);

module.exports=router