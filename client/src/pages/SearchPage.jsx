import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useBooking } from '../context/BookingContext';

const AIRPORTS = [
  'Atlanta (ATL)',
  'New York (JFK)',
  'Los Angeles (LAX)',
  'Chicago (ORD)',
  'Miami (MIA)',
  'Denver (DEN)',
  'Seattle (SEA)',
  'London (LHR)',
  'Paris (CDG)',
  'Dallas (DFW)',
  'Boston (BOS)',
  'San Francisco (SFO)',
  'Tokyo (NRT)',
];

export default function SearchPage() {
  const navigate = useNavigate();
  const { setPassengerCount } = useBooking();
  const [origin, setOrigin] = useState('Atlanta');
  const [destination, setDestination] = useState('');
  const [date, setDate] = useState('');
  const [passengers, setPassengers] = useState(1);

  function handleSubmit(e) {
    e.preventDefault();
    setPassengerCount(passengers);

    const params = new URLSearchParams();
    if (origin.trim()) params.set('origin', origin.trim());
    if (destination.trim()) params.set('destination', destination.trim());
    if (date.trim()) params.set('date', date.trim());
    navigate(`/results?${params.toString()}`);
  }

  return (
    <div>
      <section className="text-center mb-10">
        <span className="stamp-badge text-sm mb-4 inline-block">Est. Golden Age of Air Travel</span>
        <h1 className="text-5xl mb-3">Search Flights</h1>
        <p className="font-body text-charcoal/70 max-w-xl mx-auto">
          Search SkyRoute&rsquo;s fleet and find your next journey &mdash; booked in minutes, remembered for years.
        </p>
      </section>

      <form onSubmit={handleSubmit} className="ticket-card p-6 grid gap-4 sm:grid-cols-2 max-w-2xl mx-auto">
        <label className="flex flex-col gap-1">
          <span className="font-display text-xs uppercase tracking-wide text-teal">From</span>
          <input
            list="airports"
            value={origin}
            onChange={(e) => setOrigin(e.target.value)}
            placeholder="e.g. Atlanta or ATL"
            className="border-2 border-charcoal/30 rounded-sm px-3 py-2 font-body bg-white focus:outline-none focus:border-teal"
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="font-display text-xs uppercase tracking-wide text-teal">To</span>
          <input
            list="airports"
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            placeholder="e.g. Tokyo or NRT"
            className="border-2 border-charcoal/30 rounded-sm px-3 py-2 font-body bg-white focus:outline-none focus:border-teal"
          />
        </label>

        <datalist id="airports">
          {AIRPORTS.map((airport) => (
            <option key={airport} value={airport} />
          ))}
        </datalist>

        <label className="flex flex-col gap-1">
          <span className="font-display text-xs uppercase tracking-wide text-teal">Departure Date</span>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            autoComplete="off"
            className="border-2 border-charcoal/30 rounded-sm px-3 py-2 font-body bg-white focus:outline-none focus:border-teal"
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="font-display text-xs uppercase tracking-wide text-teal">Passengers</span>
          <select
            value={passengers}
            onChange={(e) => setPassengers(Number(e.target.value))}
            className="border-2 border-charcoal/30 rounded-sm px-3 py-2 font-body bg-white focus:outline-none focus:border-teal"
          >
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <option key={n} value={n}>
                {n} {n === 1 ? 'passenger' : 'passengers'}
              </option>
            ))}
          </select>
        </label>

        <button
          type="submit"
          className="sm:col-span-2 font-display text-lg uppercase tracking-wide bg-rust hover:bg-rust-light text-cream px-4 py-3 rounded-sm border-2 border-charcoal transition-colors"
        >
          Search Flights
        </button>
      </form>
    </div>
  );
}
