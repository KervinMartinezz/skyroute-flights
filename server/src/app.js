import express from 'express';
import cors from 'cors';
import flightsRoutes from './routes/flights.routes.js';
import bookingsRoutes from './routes/bookings.routes.js';
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js';

const app = express();

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

app.use('/api/flights', flightsRoutes);
app.use('/api/bookings', bookingsRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
