import { customAlphabet } from 'nanoid';
import db from '../db/connection.js';
import { generateConciergeNote } from '../services/conciergeService.js';

const generateSuffix = customAlphabet('ABCDEFGHJKLMNPQRSTUVWXYZ0123456789', 6);
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validatePassengers(passengers) {
  if (!Array.isArray(passengers) || passengers.length === 0) {
    return 'At least one passenger is required';
  }
  if (passengers.length > 6) {
    return 'A maximum of 6 passengers is allowed per booking';
  }

  for (const p of passengers) {
    if (!p?.first_name?.trim() || !p?.last_name?.trim() || !p?.email?.trim() || !p?.seat_number?.trim()) {
      return 'Each passenger needs a first name, last name, email, and seat number';
    }
    if (!EMAIL_RE.test(p.email.trim())) {
      return `Invalid email address: ${p.email}`;
    }
  }

  const seatNumbers = passengers.map((p) => p.seat_number.trim());
  if (new Set(seatNumbers).size !== seatNumbers.length) {
    return 'Each passenger must have a unique seat';
  }

  return null;
}

function validatePayment(payment) {
  if (!payment) return 'Payment details are required';

  const cardNumber = String(payment.card_number || '').replace(/\s+/g, '');
  if (!/^\d{13,19}$/.test(cardNumber)) {
    return 'Card number must be 13-19 digits';
  }

  if (!/^\d{2}\/\d{2}$/.test(payment.expiry || '')) {
    return 'Expiry must be in MM/YY format';
  }
  const [mm, yy] = payment.expiry.split('/').map(Number);
  if (mm < 1 || mm > 12) {
    return 'Expiry month must be between 01 and 12';
  }
  const expiryDate = new Date(2000 + yy, mm, 0, 23, 59, 59);
  if (expiryDate < new Date()) {
    return 'Card has expired';
  }

  if (!/^\d{3,4}$/.test(payment.cvc || '')) {
    return 'CVC must be 3 or 4 digits';
  }

  if (!payment.name_on_card?.trim()) {
    return 'Name on card is required';
  }

  return null;
}

const runBookingTransaction = db.transaction((flightId, passengers, seatNumbers) => {
  const flight = db.prepare('SELECT * FROM flights WHERE id = ?').get(flightId);
  if (!flight) {
    const err = new Error('Flight not found');
    err.status = 404;
    throw err;
  }

  const placeholders = seatNumbers.map(() => '?').join(',');
  const seatRows = db
    .prepare(`SELECT * FROM seats WHERE flight_id = ? AND seat_number IN (${placeholders})`)
    .all(flightId, ...seatNumbers);

  if (seatRows.length !== seatNumbers.length) {
    const err = new Error('One or more selected seats do not exist on this flight');
    err.status = 400;
    throw err;
  }

  const alreadyBooked = seatRows.filter((s) => s.is_booked);
  if (alreadyBooked.length > 0) {
    const err = new Error(
      `Seat(s) ${alreadyBooked.map((s) => s.seat_number).join(', ')} were just booked by someone else — please choose different seats`
    );
    err.status = 409;
    throw err;
  }

  const totalPrice = flight.price * passengers.length;
  const bookingReference = `SR${generateSuffix()}`;

  const bookingInfo = db
    .prepare('INSERT INTO bookings (flight_id, booking_reference, status, total_price) VALUES (?, ?, ?, ?)')
    .run(flightId, bookingReference, 'confirmed', totalPrice);
  const bookingId = bookingInfo.lastInsertRowid;

  const seatByNumber = new Map(seatRows.map((s) => [s.seat_number, s]));
  const insertPassenger = db.prepare(
    'INSERT INTO passengers (booking_id, first_name, last_name, email, seat_id) VALUES (?, ?, ?, ?, ?)'
  );
  const markSeatBooked = db.prepare('UPDATE seats SET is_booked = 1 WHERE id = ?');

  const passengerRecords = passengers.map((p) => {
    const seat = seatByNumber.get(p.seat_number.trim());
    insertPassenger.run(bookingId, p.first_name.trim(), p.last_name.trim(), p.email.trim(), seat.id);
    markSeatBooked.run(seat.id);
    return {
      first_name: p.first_name.trim(),
      last_name: p.last_name.trim(),
      email: p.email.trim(),
      seat_number: seat.seat_number,
    };
  });

  return {
    id: bookingId,
    booking_reference: bookingReference,
    flight_id: flightId,
    status: 'confirmed',
    total_price: totalPrice,
    passengers: passengerRecords,
    flight,
  };
});

export async function createBooking(req, res) {
  const { flight_id, passengers, payment } = req.body;

  if (!flight_id) {
    return res.status(400).json({ error: 'flight_id is required' });
  }

  const passengerError = validatePassengers(passengers);
  if (passengerError) {
    return res.status(400).json({ error: passengerError });
  }

  const paymentError = validatePayment(payment);
  if (paymentError) {
    return res.status(400).json({ error: paymentError });
  }

  const seatNumbers = passengers.map((p) => p.seat_number.trim());

  let result;
  try {
    result = runBookingTransaction(flight_id, passengers, seatNumbers);
  } catch (err) {
    if (err.status) {
      return res.status(err.status).json({ error: err.message });
    }
    throw err;
  }

  const departureMonth = new Date(result.flight.departure_time.replace(' ', 'T')).toLocaleString(
    'en-US',
    { month: 'long' }
  );
  const conciergeNote = await generateConciergeNote({
    destination: result.flight.destination,
    month: departureMonth,
  });
  db.prepare('UPDATE bookings SET concierge_note = ? WHERE id = ?').run(conciergeNote, result.id);
  result.concierge_note = conciergeNote;

  res.status(201).json(result);
}

export function getBookingByReference(req, res) {
  const booking = db
    .prepare('SELECT * FROM bookings WHERE booking_reference = ?')
    .get(req.params.reference);

  if (!booking) {
    return res.status(404).json({ error: 'Booking not found' });
  }

  const flight = db.prepare('SELECT * FROM flights WHERE id = ?').get(booking.flight_id);
  const passengers = db
    .prepare(
      `SELECT p.first_name, p.last_name, p.email, s.seat_number
       FROM passengers p
       JOIN seats s ON s.id = p.seat_id
       WHERE p.booking_id = ?
       ORDER BY s.seat_row ASC, s.seat_letter ASC`
    )
    .all(booking.id);

  res.json({ ...booking, flight, passengers });
}
