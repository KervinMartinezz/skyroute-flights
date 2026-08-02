import { createContext, useContext, useState } from 'react';

const BookingContext = createContext(null);

export function BookingProvider({ children }) {
  const [flight, setFlight] = useState(null);
  const [passengerCount, setPassengerCount] = useState(1);
  const [passengers, setPassengers] = useState([]);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [confirmation, setConfirmation] = useState(null);

  const resetBooking = () => {
    setFlight(null);
    setPassengers([]);
    setSelectedSeats([]);
    setConfirmation(null);
  };

  const value = {
    flight,
    setFlight,
    passengerCount,
    setPassengerCount,
    passengers,
    setPassengers,
    selectedSeats,
    setSelectedSeats,
    confirmation,
    setConfirmation,
    resetBooking,
  };

  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>;
}

export function useBooking() {
  const ctx = useContext(BookingContext);
  if (!ctx) throw new Error('useBooking must be used within a BookingProvider');
  return ctx;
}
