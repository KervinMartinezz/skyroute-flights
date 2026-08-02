const LEFT_SEATS = ['A', 'B', 'C'];
const RIGHT_SEATS = ['D', 'E', 'F'];

function Seat({ seat, isSelected, isSelectable, onToggle }) {
  const base = 'w-9 h-9 flex items-center justify-center text-xs font-display rounded-sm border-2 transition-colors';

  if (seat.is_booked) {
    return (
      <div
        className={`${base} bg-charcoal/30 border-charcoal/30 text-charcoal/50 cursor-not-allowed`}
        title={`${seat.seat_number} — booked`}
        aria-label={`Seat ${seat.seat_number}, booked`}
      >
        {seat.seat_letter}
      </div>
    );
  }

  if (isSelected) {
    return (
      <button
        type="button"
        onClick={() => onToggle(seat)}
        className={`${base} bg-mustard border-charcoal text-charcoal`}
        title={`${seat.seat_number} — selected`}
        aria-label={`Seat ${seat.seat_number}, selected`}
        aria-pressed="true"
      >
        {seat.seat_letter}
      </button>
    );
  }

  return (
    <button
      type="button"
      disabled={!isSelectable}
      onClick={() => onToggle(seat)}
      className={`${base} bg-white border-teal/50 text-teal hover:bg-teal/10 disabled:opacity-40 disabled:cursor-not-allowed`}
      title={`${seat.seat_number} — available`}
      aria-label={`Seat ${seat.seat_number}, available`}
      aria-pressed="false"
    >
      {seat.seat_letter}
    </button>
  );
}

export default function SeatMap({ seats, selectedSeats, onToggle, maxSelectable }) {
  const rows = [...new Set(seats.map((s) => s.seat_row))].sort((a, b) => a - b);
  const selectedIds = new Set(selectedSeats.map((s) => s.id));

  const seatAt = (row, letter) => seats.find((s) => s.seat_row === row && s.seat_letter === letter);

  return (
    <div>
      <div className="flex items-center justify-center gap-6 mb-4 text-xs font-body text-charcoal/60">
        <span className="flex items-center gap-1">
          <span className="inline-block w-4 h-4 bg-white border-2 border-teal/50 rounded-sm" /> Available
        </span>
        <span className="flex items-center gap-1">
          <span className="inline-block w-4 h-4 bg-mustard border-2 border-charcoal rounded-sm" /> Selected
        </span>
        <span className="flex items-center gap-1">
          <span className="inline-block w-4 h-4 bg-charcoal/30 border-2 border-charcoal/30 rounded-sm" /> Booked
        </span>
      </div>

      <div className="overflow-x-auto">
      <div className="inline-flex flex-col gap-2 mx-auto">
        {rows.map((row) => (
          <div key={row} className="flex items-center gap-3">
            <span className="w-5 text-right text-xs font-body text-charcoal/50">{row}</span>
            <div className="flex gap-1">
              {LEFT_SEATS.map((letter) => {
                const seat = seatAt(row, letter);
                if (!seat) return null;
                const isSelected = selectedIds.has(seat.id);
                const isSelectable = isSelected || selectedSeats.length < maxSelectable;
                return (
                  <Seat
                    key={seat.id}
                    seat={seat}
                    isSelected={isSelected}
                    isSelectable={isSelectable}
                    onToggle={onToggle}
                  />
                );
              })}
            </div>
            <div className="w-6" />
            <div className="flex gap-1">
              {RIGHT_SEATS.map((letter) => {
                const seat = seatAt(row, letter);
                if (!seat) return null;
                const isSelected = selectedIds.has(seat.id);
                const isSelectable = isSelected || selectedSeats.length < maxSelectable;
                return (
                  <Seat
                    key={seat.id}
                    seat={seat}
                    isSelected={isSelected}
                    isSelectable={isSelectable}
                    onToggle={onToggle}
                  />
                );
              })}
            </div>
          </div>
        ))}
      </div>
      </div>
    </div>
  );
}
