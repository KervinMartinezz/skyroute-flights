import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getFlight, getFlightSeats } from '../api/flights';
import { createBooking } from '../api/bookings';
import { useBooking } from '../context/BookingContext';
import PassengerForm from '../components/PassengerForm';
import SeatMap from '../components/SeatMap';
import PaymentForm from '../components/PaymentForm';
import { formatCurrency, formatDateTime } from '../utils/format';
import { validatePassengers, validatePayment } from '../utils/validation';

const STEPS = ['passengers', 'seats', 'payment'];
const STEP_LABELS = { passengers: 'Passengers', seats: 'Seats', payment: 'Payment' };

const emptyPassenger = () => ({ first_name: '', last_name: '', email: '' });
const emptyPayment = () => ({ name_on_card: '', card_number: '', expiry: '', cvc: '' });

export default function BookingPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    flight: contextFlight,
    setFlight: setContextFlight,
    passengerCount,
    setPassengerCount,
    setConfirmation,
  } = useBooking();

  const [flight, setFlightData] = useState(contextFlight?.id === Number(id) ? contextFlight : null);
  const [seats, setSeats] = useState([]);
  const [loadStatus, setLoadStatus] = useState(flight ? 'done' : 'loading');
  const [loadError, setLoadError] = useState(null);

  const [step, setStep] = useState('passengers');
  const [passengers, setPassengers] = useState(
    Array.from({ length: passengerCount || 1 }, emptyPassenger)
  );
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [payment, setPayment] = useState(emptyPayment());
  const [stepError, setStepError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoadStatus('loading');
      try {
        const [flightData, seatData] = await Promise.all([
          flight ? Promise.resolve(flight) : getFlight(id),
          getFlightSeats(id),
        ]);
        if (cancelled) return;
        setFlightData(flightData);
        setContextFlight(flightData);
        setSeats(seatData);
        setLoadStatus('done');
      } catch (err) {
        if (cancelled) return;
        setLoadError(err.message);
        setLoadStatus('error');
      }
    }

    load();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  function updatePassengerCount(count) {
    setPassengerCount(count);
    setPassengers((prev) => {
      const next = [...prev];
      while (next.length < count) next.push(emptyPassenger());
      return next.slice(0, count);
    });
    setSelectedSeats((prev) => prev.slice(0, count));
  }

  function toggleSeat(seat) {
    setSelectedSeats((prev) => {
      const exists = prev.some((s) => s.id === seat.id);
      if (exists) return prev.filter((s) => s.id !== seat.id);
      if (prev.length >= passengers.length) return prev;
      return [...prev, seat];
    });
  }

  function goToStep(target) {
    setStepError(null);

    if (target === 'seats') {
      const err = validatePassengers(passengers);
      if (err) return setStepError(err);
    }
    if (target === 'payment') {
      if (selectedSeats.length !== passengers.length) {
        return setStepError(`Please select exactly ${passengers.length} seat(s).`);
      }
    }
    setStep(target);
  }

  const orderedSeats = useMemo(
    () => [...selectedSeats].sort((a, b) => a.seat_row - b.seat_row || a.seat_letter.localeCompare(b.seat_letter)),
    [selectedSeats]
  );

  async function handleSubmit() {
    setStepError(null);
    const err = validatePayment(payment);
    if (err) return setStepError(err);

    const payload = {
      flight_id: Number(id),
      passengers: passengers.map((p, i) => ({
        first_name: p.first_name.trim(),
        last_name: p.last_name.trim(),
        email: p.email.trim(),
        seat_number: orderedSeats[i].seat_number,
      })),
      payment,
    };

    setSubmitting(true);
    try {
      const result = await createBooking(payload);
      setConfirmation(result);
      navigate(`/confirmation/${result.booking_reference}`);
    } catch (apiErr) {
      setStepError(apiErr.message);
      if (apiErr.message.toLowerCase().includes('seat')) {
        setStep('seats');
        getFlightSeats(id).then(setSeats);
        setSelectedSeats([]);
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (loadStatus === 'loading') {
    return <p className="font-body text-charcoal/60">Loading booking details&hellip;</p>;
  }

  if (loadStatus === 'error') {
    return (
      <div className="ticket-card p-8 text-center max-w-lg mx-auto">
        <p className="font-display text-lg text-rust mb-2">Could not load this flight</p>
        <p className="font-body text-charcoal/60">{loadError}</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6 text-center">
        <h1 className="text-4xl mb-1">Book Your Trip</h1>
        <p className="font-body text-charcoal/60 text-sm">
          {flight.origin_code} &rarr; {flight.destination_code} &middot; {formatDateTime(flight.departure_time)}
        </p>
      </div>

      <div className="flex items-center justify-center gap-4 mb-8">
        {STEPS.map((s, i) => (
          <div key={s} className="flex items-center gap-2">
            <span
              className={`w-7 h-7 flex items-center justify-center rounded-full font-display text-sm border-2 ${
                step === s
                  ? 'bg-rust text-cream border-charcoal'
                  : STEPS.indexOf(step) > i
                  ? 'bg-teal text-cream border-charcoal'
                  : 'bg-white text-charcoal/50 border-charcoal/30'
              }`}
            >
              {i + 1}
            </span>
            <span className="font-display text-xs uppercase tracking-wide text-charcoal/60">
              {STEP_LABELS[s]}
            </span>
            {i < STEPS.length - 1 && <span className="w-6 dashed-divider" />}
          </div>
        ))}
      </div>

      {stepError && (
        <div className="ticket-card p-3 mb-4 text-center text-rust font-body text-sm">{stepError}</div>
      )}

      {step === 'passengers' && (
        <>
          <div className="ticket-card p-4 mb-6 flex items-center justify-between">
            <span className="font-body text-sm text-charcoal/60">Number of passengers</span>
            <select
              value={passengers.length}
              onChange={(e) => updatePassengerCount(Number(e.target.value))}
              className="border-2 border-charcoal/30 rounded-sm px-3 py-1 font-body bg-white focus:outline-none focus:border-teal"
            >
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>

          <PassengerForm passengers={passengers} onChange={setPassengers} />

          <div className="flex justify-end mt-6">
            <button
              type="button"
              onClick={() => goToStep('seats')}
              className="font-display uppercase tracking-wide bg-rust hover:bg-rust-light text-cream px-6 py-3 rounded-sm border-2 border-charcoal transition-colors"
            >
              Continue to Seats
            </button>
          </div>
        </>
      )}

      {step === 'seats' && (
        <>
          <div className="ticket-card p-6">
            <p className="text-center font-body text-sm text-charcoal/60 mb-4">
              Select {passengers.length} seat{passengers.length > 1 ? 's' : ''} &middot; {selectedSeats.length}/
              {passengers.length} selected
            </p>
            <SeatMap
              seats={seats}
              selectedSeats={selectedSeats}
              onToggle={toggleSeat}
              maxSelectable={passengers.length}
            />
          </div>

          <div className="flex justify-between mt-6">
            <button
              type="button"
              onClick={() => setStep('passengers')}
              className="font-display uppercase tracking-wide border-2 border-charcoal px-6 py-3 rounded-sm hover:bg-charcoal hover:text-cream transition-colors"
            >
              Back
            </button>
            <button
              type="button"
              onClick={() => goToStep('payment')}
              className="font-display uppercase tracking-wide bg-rust hover:bg-rust-light text-cream px-6 py-3 rounded-sm border-2 border-charcoal transition-colors"
            >
              Continue to Payment
            </button>
          </div>
        </>
      )}

      {step === 'payment' && (
        <>
          <div className="ticket-card p-4 mb-6 flex items-center justify-between">
            <span className="font-body text-sm text-charcoal/60">
              {passengers.length} passenger{passengers.length > 1 ? 's' : ''} &middot; seats{' '}
              {orderedSeats.map((s) => s.seat_number).join(', ')}
            </span>
            <span className="font-display text-xl text-rust">
              {formatCurrency(flight.price * passengers.length)}
            </span>
          </div>

          <PaymentForm payment={payment} onChange={setPayment} />

          <div className="flex justify-between mt-6">
            <button
              type="button"
              onClick={() => setStep('seats')}
              className="font-display uppercase tracking-wide border-2 border-charcoal px-6 py-3 rounded-sm hover:bg-charcoal hover:text-cream transition-colors"
            >
              Back
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={handleSubmit}
              className="font-display uppercase tracking-wide bg-rust hover:bg-rust-light disabled:bg-charcoal/30 text-cream px-6 py-3 rounded-sm border-2 border-charcoal transition-colors"
            >
              {submitting ? 'Confirming…' : 'Confirm & Pay'}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
