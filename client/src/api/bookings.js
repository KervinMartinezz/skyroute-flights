import request from './client';

export function createBooking(payload) {
  return request('/bookings', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function getBooking(reference) {
  return request(`/bookings/${reference}`);
}
