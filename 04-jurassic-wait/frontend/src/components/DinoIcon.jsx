// Stégosaure stylisé dessiné en SVG pour le bouton d'estimation.
export default function DinoIcon({ className = "h-10 w-16" }) {
  const line = { stroke: "#0d1f17", strokeWidth: 1.3, strokeLinejoin: "round" };
  return (
    <svg viewBox="0 0 52 34" aria-hidden="true" className={`dino-icon ${className}`}>
      <path d="M13 14 L16 3 L20 12Z M20 12 L24 1 L28 11Z M28 11 L32 3 L35 13Z" fill="#f2a93b" {...line} />
      <path d="M12 19 L2 22 L11 25Z" fill="#fff" {...line} />
      <path d="M4 21 l1 -4 M7 20 l1 -4" stroke="#f2a93b" strokeWidth="2" strokeLinecap="round" />
      <rect x="13" y="24" width="5" height="8" rx="2" fill="#fff" {...line} />
      <rect x="31" y="24" width="5" height="8" rx="2" fill="#fff" {...line} />
      <ellipse cx="25" cy="20" rx="15" ry="9" fill="#fff" {...line} />
      <rect x="20" y="24" width="5" height="8" rx="2" fill="#fff" {...line} />
      <rect x="36" y="24" width="5" height="8" rx="2" fill="#fff" {...line} />
      <path d="M37 17 C40 12 47 14 49 19 C50 22 47 24 43 24 L38 23Z" fill="#fff" {...line} />
      <circle cx="44" cy="18" r="1.4" fill="#0d1f17" />
      <path d="M41 22 q3 1.5 6 0" stroke="#0d1f17" strokeWidth="1" fill="none" strokeLinecap="round" />
    </svg>
  );
}
