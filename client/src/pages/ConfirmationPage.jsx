import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getBooking } from '../api/bookings';
import { useBooking } from '../context/BookingContext';
import { formatDateTime, formatCurrency } from '../utils/format';

export default function ConfirmationPage() {
  const { reference } = useParams();
  const { confirmation } = useBooking();
  const [booking, setBooking] = useState(
    confirmation?.booking_reference === reference ? confirmation : null
  );
  const [status, setStatus] = useState(booking ? 'done' : 'loading');
  const [error, setError] = useState(null);

  useEffect(() => {
    if (booking) return;
    let cancelled = false;
    setStatus('loading');

    getBooking(reference)
      .then((data) => {
        if (cancelled) return;
        setBooking(data);
        setStatus('done');
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err.message);
        setStatus('error');
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reference]);

  if (status === 'loading') {
    return <p className="font-body text-charcoal/60">Retrieving your booking&hellip;</p>;
  }

  if (status === 'error') {
    return (
      <div className="ticket-card p-8 text-center max-w-lg mx-auto">
        <p className="font-display text-lg text-rust mb-2">Booking not found</p>
        <p className="font-body text-charcoal/60 mb-4">{error}</p>
        <Link to="/" className="font-body text-teal underline">
          Back to search
        </Link>
      </div>
    );
  }

  const { flight, passengers } = booking;

  return (
    <div className="max-w-2xl mx-auto">
      <div className="text-center mb-6">
        <span className="stamp-badge text-sm mb-3 inline-block">Confirmed</span>
        <h1 className="text-4xl">You&rsquo;re All Booked!</h1>
      </div>

      <div className="ticket-card p-8 mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-xs uppercase tracking-wide text-charcoal/50">Booking Reference</p>
            <p className="font-display text-2xl text-rust">{booking.booking_reference}</p>
          </div>
          <div className="text-right">
            <p className="text-xs uppercase tracking-wide text-charcoal/50">Total Paid</p>
            <p className="font-display text-2xl">{formatCurrency(booking.total_price)}</p>
          </div>
        </div>

        <div className="dashed-divider mb-4" />

        <div className="flex items-center justify-between mb-4">
          <div className="text-center">
            <p className="font-display text-3xl">{flight.origin_code}</p>
            <p className="font-body text-sm text-charcoal/60">{flight.origin}</p>
          </div>
          <div className="flex-1 flex flex-col items-center px-4">
            <span className="font-display text-sm text-teal">{flight.airline}</span>
            <span className="text-xs text-charcoal/50">{flight.flight_number}</span>
          </div>
          <div className="text-center">
            <p className="font-display text-3xl">{flight.destination_code}</p>
            <p className="font-body text-sm text-charcoal/60">{flight.destination}</p>
          </div>
        </div>

        <p className="text-center font-body text-sm text-charcoal/60 mb-4">
          Departs {formatDateTime(flight.departure_time)}
        </p>

        <div className="dashed-divider mb-4" />

        <p className="font-display text-xs uppercase tracking-wide text-teal mb-2">Passengers &amp; Seats</p>
        <ul className="flex flex-col gap-1 font-body text-sm">
          {passengers.map((p, i) => (
            <li key={i} className="flex justify-between">
              <span>
                {p.first_name} {p.last_name}
              </span>
              <span className="font-display text-charcoal/70">Seat {p.seat_number}</span>
            </li>
          ))}
        </ul>
      </div>

      {booking.concierge_note && (
        <div className="ticket-card p-6 mb-6">
          <p className="font-display text-xs uppercase tracking-wide text-teal mb-2">
            Trip Concierge Note
          </p>
          <p className="font-body text-sm text-charcoal/80 leading-relaxed">{booking.concierge_note}</p>
        </div>
      )}

      <div className="text-center">
        <Link
          to="/"
          className="font-display uppercase tracking-wide text-sm border-2 border-teal text-teal px-4 py-2 rounded-sm hover:bg-teal hover:text-cream transition-colors"
        >
          Book Another Trip
        </Link>
      </div>
    </div>
  );
}
