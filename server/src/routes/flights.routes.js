import { Router } from 'express';
import { searchFlights, getFlightById, getFlightSeats } from '../controllers/flights.controller.js';

const router = Router();

router.get('/', searchFlights);
router.get('/:id', getFlightById);
router.get('/:id/seats', getFlightSeats);

export default router;
