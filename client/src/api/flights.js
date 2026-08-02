import request from './client';

export function searchFlights({ origin, destination, date } = {}) {
  const params = new URLSearchParams();
  if (origin?.trim()) params.set('origin', origin.trim());
  if (destination?.trim()) params.set('destination', destination.trim());
  if (date?.trim()) params.set('date', date.trim());

  const query = params.toString();
  return request(`/flights${query ? `?${query}` : ''}`);
}

export function getFlight(id) {
  return request(`/flights/${id}`);
}

export function getFlightSeats(id) {
  return request(`/flights/${id}/seats`);
}
