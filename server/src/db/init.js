import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import db from './connection.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const SEAT_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];
const SEAT_ROWS = 12;
const PRE_BOOKED_MAX_ROW = 10;
const PRE_BOOKED_RATE_MIN = 0.2;
const PRE_BOOKED_RATE_MAX = 0.3;

function generateSeatsForFlight(flightId) {
  const insertSeat = db.prepare(
    `INSERT INTO seats (flight_id, seat_row, seat_letter, seat_number, is_booked)
     VALUES (?, ?, ?, ?, ?)`
  );

  const preBookedRate =
    PRE_BOOKED_RATE_MIN + Math.random() * (PRE_BOOKED_RATE_MAX - PRE_BOOKED_RATE_MIN);

  for (let row = 1; row <= SEAT_ROWS; row += 1) {
    for (const letter of SEAT_LETTERS) {
      const isPreBookable = row <= PRE_BOOKED_MAX_ROW;
      const isBooked = isPreBookable && Math.random() < preBookedRate ? 1 : 0;
      insertSeat.run(flightId, row, letter, `${row}${letter}`, isBooked);
    }
  }
}

function seedDatabase() {
  const seedSql = fs.readFileSync(path.join(__dirname, 'seed.sql'), 'utf-8');
  db.exec(seedSql);

  const flights = db.prepare('SELECT id FROM flights').all();
  const seatTx = db.transaction((rows) => {
    for (const { id } of rows) {
      generateSeatsForFlight(id);
    }
  });
  seatTx(flights);

  console.log(`Seeded ${flights.length} flights with ${flights.length * SEAT_ROWS * SEAT_LETTERS.length} seats.`);
}

export function ensureDatabase() {
  const schemaSql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf-8');
  db.exec(schemaSql);

  const { count } = db.prepare('SELECT COUNT(*) AS count FROM flights').get();
  if (count === 0) {
    seedDatabase();
  }
}

function reseed() {
  db.exec('DROP TABLE IF EXISTS passengers');
  db.exec('DROP TABLE IF EXISTS bookings');
  db.exec('DROP TABLE IF EXISTS seats');
  db.exec('DROP TABLE IF EXISTS flights');
  ensureDatabase();
}

const isMain = process.argv[1] === fileURLToPath(import.meta.url);
if (isMain) {
  if (process.argv.includes('--reseed')) {
    reseed();
  } else {
    ensureDatabase();
  }
  console.log('Database ready.');
}
