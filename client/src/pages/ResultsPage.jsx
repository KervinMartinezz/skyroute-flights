import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { searchFlights } from '../api/flights';
import FlightCard from '../components/FlightCard';

export default function ResultsPage() {
  const [searchParams] = useSearchParams();
  const [flights, setFlights] = useState([]);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState(null);

  const origin = searchParams.get('origin') || '';
  const destination = searchParams.get('destination') || '';
  const date = searchParams.get('date') || '';

  useEffect(() => {
    let cancelled = false;
    setStatus('loading');

    searchFlights({ origin, destination, date })
      .then((data) => {
        if (cancelled) return;
        setFlights(data);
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
  }, [origin, destination, date]);

  return (
    <div>
      <div className="mb-6 flex items-center justify-between flex-wrap gap-2">
        <div>
          <h1 className="text-4xl mb-1">Flight Results</h1>
          <p className="font-body text-charcoal/60 text-sm">
            {origin || 'Anywhere'} &rarr; {destination || 'Anywhere'}
            {date ? ` · ${date}` : ''}
          </p>
        </div>
        <Link
          to="/"
          className="font-display uppercase text-sm tracking-wide text-teal border-2 border-teal px-3 py-2 rounded-sm hover:bg-teal hover:text-cream transition-colors"
        >
          New Search
        </Link>
      </div>

      {status === 'loading' && (
        <p className="font-body text-charcoal/60">Searching the skies&hellip;</p>
      )}

      {status === 'error' && (
        <div className="ticket-card p-6 text-center">
          <p className="font-display text-lg text-rust mb-1">Something went wrong</p>
          <p className="font-body text-charcoal/60">{error}</p>
        </div>
      )}

      {status === 'done' && flights.length === 0 && (
        <div className="ticket-card p-8 text-center">
          <p className="font-display text-xl mb-2">No flights found</p>
          <p className="font-body text-charcoal/60">
            Try a different origin, destination, or date &mdash; SkyRoute currently flies out of Atlanta (ATL).
          </p>
        </div>
      )}

      {status === 'done' && flights.length > 0 && (
        <div className="flex flex-col gap-4">
          {flights.map((flight) => (
            <FlightCard key={flight.id} flight={flight} />
          ))}
        </div>
      )}
    </div>
  );
}
