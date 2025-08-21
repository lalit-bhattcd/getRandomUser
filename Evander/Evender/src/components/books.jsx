import React, { useState } from 'react';

// Simple interactive calendar with month navigation and disabled past days.
// Not a library – enough to call it “interactive”.
export default function BookingCalendar({ value, onChange }) {
  const [viewDate, setViewDate] = useState(() => {
    const d = value ? new Date(value) : new Date();
    d.setDate(1);
    return d;
  });

  const today = new Date();
  today.setHours(0,0,0,0);

  const startOfMonth = new Date(viewDate);
  startOfMonth.setDate(1);
  const startDay = startOfMonth.getDay(); // 0 Sun .. 6 Sat

  const endOfMonth = new Date(viewDate);
  endOfMonth.setMonth(endOfMonth.getMonth() + 1);
  endOfMonth.setDate(0);
  const daysInMonth = endOfMonth.getDate();

  const prevMonth = () => {
    const d = new Date(viewDate);
    d.setMonth(d.getMonth() - 1);
    setViewDate(d);
  };
  const nextMonth = () => {
    const d = new Date(viewDate);
    d.setMonth(d.getMonth() + 1);
    setViewDate(d);
  };

  const cells = [];
  for (let i = 0; i < startDay; i++) cells.push(null);
  for (let day = 1; day <= daysInMonth; day++) cells.push(day);

  const monthLabel = viewDate.toLocaleString('default', { month: 'long', year: 'numeric' });

  const handlePick = (day) => {
    const picked = new Date(viewDate);
    picked.setDate(day);
    picked.setHours(0,0,0,0);
    if (picked < today) return; // block past
    onChange?.(picked.toISOString().slice(0,10));
  };

  const selectedISO = value || null;

  return (
    <div className="cal">
      <div className="cal-header">
        <button onClick={prevMonth}>&lt;</button>
        <div className="cal-title">{monthLabel}</div>
        <button onClick={nextMonth}>&gt;</button>
      </div>
      <div className="cal-grid cal-dow">
        {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d => <div key={d} className="dow">{d}</div>)}
      </div>
      <div className="cal-grid">
        {cells.map((c, idx) => {
          if (c === null) return <div key={idx} />;
          const dateObj = new Date(viewDate);
          dateObj.setDate(c);
          dateObj.setHours(0,0,0,0);
          const isPast = dateObj < today;
          const iso = dateObj.toISOString().slice(0,10);
          const isSelected = selectedISO === iso;
          return (
            <button
              key={idx}
              disabled={isPast}
              className={`cal-cell ${isSelected ? 'selected' : ''}`}
              onClick={() => handlePick(c)}
              aria-label={`Pick ${iso}`}
            >
              {c}
            </button>
          );
        })}
      </div>
    </div>
  );
}
