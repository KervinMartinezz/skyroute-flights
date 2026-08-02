import { Router } from 'express';
import { createBooking, getBookingByReference } from '../controllers/bookings.controller.js';

const router = Router();

router.post('/', createBooking);
router.get('/:reference', getBookingByReference);

export default router;
