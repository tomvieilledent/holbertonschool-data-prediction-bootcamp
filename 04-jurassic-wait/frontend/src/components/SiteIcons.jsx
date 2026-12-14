// Petites icônes originales en SVG (remplacent les emojis).
const base = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" };

export function ClockIcon({ className = "h-4 w-4" }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} {...base}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7 V12 L15.5 14" />
    </svg>
  );
}

// Empreinte de dinosaure à trois doigts
export function FootprintIcon({ className = "h-4 w-4" }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor">
      <path d="M12 21 C8.5 21 7 18.5 8 16 C9 14 15 14 16 16 C17 18.5 15.5 21 12 21Z" />
      <path d="M5 12 C3.5 12 3 9.5 4 8 C5 7 6.5 8 7 9.5 C7.4 11 6.5 12 5 12Z" />
      <path d="M12 10.5 C10.5 10.5 9.5 8 10.5 5.5 C11.2 4 12.8 4 13.5 5.5 C14.5 8 13.5 10.5 12 10.5Z" />
      <path d="M19 12 C17.5 12 16.6 11 17 9.5 C17.5 8 19 7 20 8 C21 9.5 20.5 12 19 12Z" />
    </svg>
  );
}

export function BoltIcon({ className = "h-4 w-4" }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
      <path d="M13 2 L4 14 H11 L10 22 L20 9 H13Z" />
    </svg>
  );
}

export function TicketIcon({ className = "h-7 w-7" }) {
  return (
    <svg viewBox="0 0 32 24" aria-hidden="true" className={className}>
      <path d="M2 5 H30 V10 C27.5 10 27.5 14 30 14 V19 H2 V14 C4.5 14 4.5 10 2 10Z" fill="#f2a93b" stroke="#0d1f17" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M21 5 V19" stroke="#0d1f17" strokeWidth="1.5" strokeDasharray="2 2" />
      <path d="M8 12 H16" stroke="#0d1f17" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
