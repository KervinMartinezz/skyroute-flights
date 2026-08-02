import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getFlight } from '../api/flights';
import { useBooking } from '../context/BookingContext';
import { formatDateTime, formatDuration, formatCurrency } from '../utils/format';

export default function FlightDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { setFlight } = useBooking();
  const [flight, setFlightData] = useState(null);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setStatus('loading');

    getFlight(id)
      .then((data) => {
        if (cancelled) return;
        setFlightData(data);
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
  }, [id]);

  function handleBook() {
    setFlight(flight);
    navigate(`/booking/${flight.id}`);
  }

  if (status === 'loading') {
    return <p className="font-body text-charcoal/60">Loading flight details&hellip;</p>;
  }

  if (status === 'error') {
    return (
      <div className="ticket-card p-8 text-center max-w-lg mx-auto">
        <p className="font-display text-lg text-rust mb-2">
          {error === 'Flight not found' ? 'Flight not found' : 'Something went wrong'}
        </p>
        <Link to="/" className="font-body text-teal underline">
          Back to search
        </Link>
      </div>
    );
  }

  const soldOut = flight.available_seats === 0;

  return (
    <div className="max-w-2xl mx-auto">
      <div className="ticket-card p-8">
        <div className="flex items-center justify-between mb-6">
          <span className="font-display text-sm tracking-widest text-teal">{flight.airline}</span>
          <span className="stamp-badge text-xs">{flight.flight_number}</span>
        </div>

        <div className="flex items-center justify-between mb-6">
          <div className="text-center">
            <p className="font-display text-4xl">{flight.origin_code}</p>
            <p className="font-body text-charcoal/60">{flight.origin}</p>
          </div>
          <div className="flex-1 flex flex-col items-center px-4">
            <span className="text-sm text-charcoal/60 mb-1">
              {formatDuration(flight.departure_time, flight.arrival_time)}
            </span>
            <div className="w-full dashed-divider" />
            <span className="text-xs text-charcoal/50 mt-1">Nonstop &middot; {flight.aircraft_type}</span>
          </div>
          <div className="text-center">
            <p className="font-display text-4xl">{flight.destination_code}</p>
            <p className="font-body text-charcoal/60">{flight.destination}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-6 font-body">
          <div>
            <p className="text-xs uppercase tracking-wide text-charcoal/50">Departs</p>
            <p className="text-lg">{formatDateTime(flight.departure_time)}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-charcoal/50">Arrives</p>
            <p className="text-lg">{formatDateTime(flight.arrival_time)}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-charcoal/50">Aircraft</p>
            <p className="text-lg">{flight.aircraft_type}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-charcoal/50">Seats Available</p>
            <p className="text-lg">{flight.available_seats} / {flight.total_seats}</p>
          </div>
        </div>

        <div className="dashed-divider mb-6" />

        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-wide text-charcoal/50">Price per passenger</p>
            <p className="font-display text-3xl text-rust">{formatCurrency(flight.price)}</p>
          </div>
          <button
            type="button"
            disabled={soldOut}
            onClick={handleBook}
            className="font-display text-lg uppercase tracking-wide bg-rust hover:bg-rust-light disabled:bg-charcoal/20 disabled:cursor-not-allowed text-cream px-6 py-3 rounded-sm border-2 border-charcoal transition-colors"
          >
            {soldOut ? 'Sold Out' : 'Book This Flight'}
          </button>
        </div>
      </div>
    </div>
  );
}
