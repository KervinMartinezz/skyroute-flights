import { useNavigate } from 'react-router-dom';
import { formatTime, formatDuration, formatCurrency } from '../utils/format';

export default function FlightCard({ flight }) {
  const navigate = useNavigate();
  const lowSeats = flight.available_seats > 0 && flight.available_seats <= 8;
  const soldOut = flight.available_seats === 0;

  return (
    <div className="ticket-card p-5 flex flex-col sm:flex-row sm:items-center gap-4">
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-1">
          <span className="font-display text-sm tracking-widest text-teal">{flight.airline}</span>
          <span className="text-xs text-charcoal/50 font-body">· {flight.flight_number}</span>
        </div>
        <div className="flex items-baseline gap-3">
          <div className="text-center">
            <p className="font-display text-2xl">{formatTime(flight.departure_time)}</p>
            <p className="text-xs uppercase tracking-wide text-charcoal/60">{flight.origin_code}</p>
          </div>
          <div className="flex-1 flex flex-col items-center px-2">
            <span className="text-xs text-charcoal/60">{formatDuration(flight.departure_time, flight.arrival_time)}</span>
            <div className="w-full dashed-divider" />
            <span className="text-xs text-charcoal/60">{flight.aircraft_type}</span>
          </div>
          <div className="text-center">
            <p className="font-display text-2xl">{formatTime(flight.arrival_time)}</p>
            <p className="text-xs uppercase tracking-wide text-charcoal/60">{flight.destination_code}</p>
          </div>
        </div>
      </div>

      <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 sm:min-w-[140px] sm:border-l-2 sm:border-dashed sm:border-charcoal/30 sm:pl-4">
        <p className="font-display text-2xl text-rust">{formatCurrency(flight.price)}</p>
        {soldOut ? (
          <span className="stamp-badge text-xs">Sold Out</span>
        ) : lowSeats ? (
          <span className="text-xs font-body text-rust">Only {flight.available_seats} left</span>
        ) : (
          <span className="text-xs font-body text-charcoal/50">{flight.available_seats} seats open</span>
        )}
        <button
          type="button"
          disabled={soldOut}
          onClick={() => navigate(`/flights/${flight.id}`)}
          className="font-display uppercase tracking-wide bg-mustard hover:bg-mustard-dark disabled:bg-charcoal/20 disabled:cursor-not-allowed text-charcoal px-4 py-2 rounded-sm border-2 border-charcoal transition-colors"
        >
          View Details
        </button>
      </div>
    </div>
  );
}
