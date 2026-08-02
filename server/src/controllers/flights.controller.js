import db from '../db/connection.js';

const FLIGHT_WITH_AVAILABILITY = `
  SELECT
    f.*,
    (SELECT COUNT(*) FROM seats s WHERE s.flight_id = f.id AND s.is_booked = 0) AS available_seats
  FROM flights f
`;

export function searchFlights(req, res) {
  const { origin, destination, date } = req.query;

  const clauses = [];
  const params = [];

  if (origin) {
    clauses.push('(f.origin_code = ? OR f.origin LIKE ?)');
    params.push(origin.toUpperCase(), `%${origin}%`);
  }
  if (destination) {
    clauses.push('(f.destination_code = ? OR f.destination LIKE ?)');
    params.push(destination.toUpperCase(), `%${destination}%`);
  }
  if (date?.trim()) {
    clauses.push('f.departure_time LIKE ?');
    params.push(`${date.trim()}%`);
  }

  const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
  const rows = db
    .prepare(`${FLIGHT_WITH_AVAILABILITY} ${where} ORDER BY f.departure_time ASC`)
    .all(...params);

  res.json(rows);
}

export function getFlightById(req, res) {
  const flight = db
    .prepare(`${FLIGHT_WITH_AVAILABILITY} WHERE f.id = ?`)
    .get(req.params.id);

  if (!flight) {
    return res.status(404).json({ error: 'Flight not found' });
  }

  res.json(flight);
}

export function getFlightSeats(req, res) {
  const flight = db.prepare('SELECT id FROM flights WHERE id = ?').get(req.params.id);
  if (!flight) {
    return res.status(404).json({ error: 'Flight not found' });
  }

  const seats = db
    .prepare(
      `SELECT id, seat_row, seat_letter, seat_number, is_booked
       FROM seats WHERE flight_id = ? ORDER BY seat_row ASC, seat_letter ASC`
    )
    .all(flight.id);

  res.json(seats);
}
