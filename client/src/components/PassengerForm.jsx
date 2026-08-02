export default function PassengerForm({ passengers, onChange }) {
  function updatePassenger(index, field, value) {
    const next = passengers.map((p, i) => (i === index ? { ...p, [field]: value } : p));
    onChange(next);
  }

  return (
    <div className="flex flex-col gap-6">
      {passengers.map((passenger, index) => (
        <div key={index} className="ticket-card p-5">
          <p className="font-display text-sm uppercase tracking-wide text-teal mb-3">
            Passenger {index + 1}
          </p>
          <div className="grid sm:grid-cols-3 gap-3">
            <label className="flex flex-col gap-1">
              <span className="text-xs font-body text-charcoal/60">First Name</span>
              <input
                value={passenger.first_name}
                onChange={(e) => updatePassenger(index, 'first_name', e.target.value)}
                className="border-2 border-charcoal/30 rounded-sm px-3 py-2 font-body bg-white focus:outline-none focus:border-teal"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-body text-charcoal/60">Last Name</span>
              <input
                value={passenger.last_name}
                onChange={(e) => updatePassenger(index, 'last_name', e.target.value)}
                className="border-2 border-charcoal/30 rounded-sm px-3 py-2 font-body bg-white focus:outline-none focus:border-teal"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-body text-charcoal/60">Email</span>
              <input
                type="email"
                value={passenger.email}
                onChange={(e) => updatePassenger(index, 'email', e.target.value)}
                className="border-2 border-charcoal/30 rounded-sm px-3 py-2 font-body bg-white focus:outline-none focus:border-teal"
              />
            </label>
          </div>
        </div>
      ))}
    </div>
  );
}
