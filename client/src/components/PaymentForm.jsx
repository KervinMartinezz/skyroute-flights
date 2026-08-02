export default function PaymentForm({ payment, onChange }) {
  function update(field, value) {
    onChange({ ...payment, [field]: value });
  }

  function handleCardNumberChange(e) {
    const digits = e.target.value.replace(/\D/g, '').slice(0, 19);
    update('card_number', digits);
  }

  function handleExpiryChange(e) {
    let value = e.target.value.replace(/[^\d/]/g, '');
    if (value.length === 2 && payment.expiry.length !== 3 && !value.includes('/')) {
      value = `${value}/`;
    }
    update('expiry', value.slice(0, 5));
  }

  function handleCvcChange(e) {
    update('cvc', e.target.value.replace(/\D/g, '').slice(0, 4));
  }

  return (
    <div className="ticket-card p-6">
      <div className="stamp-badge text-xs mb-4">Demo Payment &mdash; No Real Charge</div>

      <div className="grid gap-4">
        <label className="flex flex-col gap-1">
          <span className="text-xs font-body text-charcoal/60">Name on Card</span>
          <input
            value={payment.name_on_card}
            onChange={(e) => update('name_on_card', e.target.value)}
            className="border-2 border-charcoal/30 rounded-sm px-3 py-2 font-body bg-white focus:outline-none focus:border-teal"
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-xs font-body text-charcoal/60">Card Number</span>
          <input
            inputMode="numeric"
            placeholder="4111 1111 1111 1111"
            value={payment.card_number}
            onChange={handleCardNumberChange}
            className="border-2 border-charcoal/30 rounded-sm px-3 py-2 font-body bg-white focus:outline-none focus:border-teal"
          />
        </label>

        <div className="grid grid-cols-2 gap-4">
          <label className="flex flex-col gap-1">
            <span className="text-xs font-body text-charcoal/60">Expiry (MM/YY)</span>
            <input
              inputMode="numeric"
              placeholder="12/30"
              value={payment.expiry}
              onChange={handleExpiryChange}
              className="border-2 border-charcoal/30 rounded-sm px-3 py-2 font-body bg-white focus:outline-none focus:border-teal"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-body text-charcoal/60">CVC</span>
            <input
              inputMode="numeric"
              placeholder="123"
              value={payment.cvc}
              onChange={handleCvcChange}
              className="border-2 border-charcoal/30 rounded-sm px-3 py-2 font-body bg-white focus:outline-none focus:border-teal"
            />
          </label>
        </div>
      </div>
    </div>
  );
}
