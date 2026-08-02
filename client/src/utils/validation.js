const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validatePassengers(passengers) {
  for (const p of passengers) {
    if (!p.first_name.trim() || !p.last_name.trim() || !p.email.trim()) {
      return 'Please fill in every passenger’s name and email.';
    }
    if (!EMAIL_RE.test(p.email.trim())) {
      return `Invalid email address: ${p.email}`;
    }
  }
  return null;
}

export function validatePayment(payment) {
  const cardNumber = payment.card_number.replace(/\s+/g, '');
  if (!/^\d{13,19}$/.test(cardNumber)) {
    return 'Card number must be 13-19 digits.';
  }
  if (!/^\d{2}\/\d{2}$/.test(payment.expiry)) {
    return 'Expiry must be in MM/YY format.';
  }
  const [mm, yy] = payment.expiry.split('/').map(Number);
  if (mm < 1 || mm > 12) {
    return 'Expiry month must be between 01 and 12.';
  }
  const expiryDate = new Date(2000 + yy, mm, 0, 23, 59, 59);
  if (expiryDate < new Date()) {
    return 'This card has expired.';
  }
  if (!/^\d{3,4}$/.test(payment.cvc)) {
    return 'CVC must be 3 or 4 digits.';
  }
  if (!payment.name_on_card.trim()) {
    return 'Name on card is required.';
  }
  return null;
}
