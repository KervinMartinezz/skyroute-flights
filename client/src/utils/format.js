export function parseDateTime(value) {
  return new Date(value.replace(' ', 'T'));
}

export function formatDateTime(value) {
  const date = parseDateTime(value);
  return date.toLocaleString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatTime(value) {
  const date = parseDateTime(value);
  return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}

export function formatDuration(departure, arrival) {
  const start = parseDateTime(departure);
  const end = parseDateTime(arrival);
  const minutes = Math.round((end - start) / 60000);
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hours}h ${mins}m`;
}

export function formatCurrency(amount) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
}

export function formatMonthName(value) {
  const date = parseDateTime(value);
  return date.toLocaleString('en-US', { month: 'long' });
}
