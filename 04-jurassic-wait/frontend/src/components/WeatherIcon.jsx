// Icônes météo originales en SVG (aucun emoji).
const CLOUD = "M14 36 C6 36 4 26 12 24 C12 16 22 12 28 17 C34 12 44 17 42 26 C48 27 48 36 40 36 Z";

function Cloud({ fill = "#eef3f6", className = "" }) {
  return <path className={className} d={CLOUD} fill={fill} stroke="#0d1f17" strokeWidth="2.2" strokeLinejoin="round" />;
}

const ICONS = {
  Sunny: (
    <>
      <g className="w-rays">
        {Array.from({ length: 8 }, (_, i) => (
          <line key={i} x1="24" y1="4" x2="24" y2="10" stroke="#0d1f17" strokeWidth="2.6" strokeLinecap="round" transform={`rotate(${i * 45} 24 24)`} />
        ))}
      </g>
      <circle cx="24" cy="24" r="9.5" fill="#ffd23f" stroke="#0d1f17" strokeWidth="2.2" />
      <path d="M19 22 q2 -3 5 -3" stroke="#fff6c9" strokeWidth="2" strokeLinecap="round" fill="none" />
    </>
  ),
  Cloudy: (
    <>
      <g className="w-cloud-back">
        <path d="M22 28 C16 28 14 21 20 19 C21 13 29 11 33 15 C38 12 45 17 43 23 C48 24 47 30 41 30 Z" fill="#c4d3dc" stroke="#0d1f17" strokeWidth="2" strokeLinejoin="round" />
      </g>
      <g className="w-cloud">
        <Cloud />
      </g>
    </>
  ),
  Rainy: (
    <>
      <Cloud fill="#9fb6c6" />
      {[16, 25, 34].map((x, i) => (
        <line key={x} className="w-drop" x1={x} y1="38" x2={x - 3} y2="45" stroke="#1d8fe0" strokeWidth="3" strokeLinecap="round" style={{ animationDelay: `${i * 0.25}s` }} />
      ))}
    </>
  ),
  Storm: (
    <>
      <Cloud fill="#6d7f8f" />
      <path className="w-bolt" d="M26 31 L19 42 H25 L22 50 L33 37 H27 L30 31Z" fill="#ffd23f" stroke="#0d1f17" strokeWidth="1.8" strokeLinejoin="round" />
    </>
  ),
};

export default function WeatherIcon({ type, className = "h-14 w-14" }) {
  return (
    <svg viewBox="0 0 48 52" aria-hidden="true" className={className}>
      {ICONS[type]}
    </svg>
  );
}
