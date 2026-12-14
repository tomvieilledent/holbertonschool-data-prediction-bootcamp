// Illustrations originales dessinées en SVG (aucune image externe).

const TREX = "M18 112 C22 78 60 58 100 62 C112 44 138 34 158 40 C176 44 184 58 176 70 L152 74 L174 80 C176 92 162 98 142 94 C134 106 126 120 124 138 L108 138 L110 122 C96 116 82 114 70 116 L46 134 L22 132 Z";
const RAPTOR = "M14 120 C26 96 56 84 84 86 C96 70 114 62 130 66 C142 69 148 78 144 86 L126 88 L146 96 C146 104 134 106 120 102 C112 112 108 124 108 138 L96 138 L96 120 C84 116 74 116 66 118 L42 136 L22 134 Z";
const BRACHIO = "M10 128 C14 104 44 96 74 98 C90 98 100 94 104 80 C108 56 106 34 112 22 C116 14 130 12 136 18 C140 24 134 28 128 28 C122 34 124 56 122 80 C122 100 130 112 134 128 L120 128 L116 112 C100 112 84 112 74 114 L70 128 L54 128 L52 116 C40 116 28 118 24 128 Z";

function Scene({ children, label }) {
  return (
    <svg viewBox="0 0 400 220" role="img" aria-label={label} className="h-full w-full" preserveAspectRatio="xMidYMid slice">
      {children}
    </svg>
  );
}

export function TRexScene() {
  return (
    <Scene label="Un tyrannosaure rugit derrière une clôture électrique, sous la lune">
      <defs>
        <linearGradient id="trexSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1b1035" />
          <stop offset="1" stopColor="#7a2e2e" />
        </linearGradient>
      </defs>
      <rect width="400" height="220" fill="url(#trexSky)" />
      <circle className="sun-glow" cx="320" cy="56" r="30" fill="#ffe9b0" />
      <circle cx="310" cy="50" r="30" fill="#1d1238" opacity=".18" />
      <path d="M0 170 L60 120 L110 160 L170 100 L240 165 L300 125 L400 170 L400 220 L0 220Z" fill="#2a1830" />
      <g transform="translate(70 50) scale(1.15)" fill="#0f1a12">
        <g className="trex-body">
          <path d={TREX} />
          <circle className="eye-blink" cx="160" cy="52" r="3" fill="#ffcf4a" />
          <path className="jaw" d="M150 74 l4 7 l4 -6 l4 7 l4 -7" stroke="#e9eadf" strokeWidth="2" fill="none" />
        </g>
      </g>
      <rect y="168" width="400" height="52" fill="#0b120d" />
      {[20, 80, 140, 200, 260, 320, 380].map((x) => (
        <rect key={x} x={x - 3} y="140" width="6" height="80" fill="#2c3a31" />
      ))}
      <path d="M0 160 H400 M0 186 H400" stroke="#f2a93b" strokeWidth="3" />
      <path className="flash" d="M268 150 l-12 22 h10 l-8 20 l20 -26 h-11 l9 -16z" fill="#ffe14a" />
      <rect className="flash" width="400" height="220" fill="#fff" opacity="0" />
    </Scene>
  );
}

export function RaptorScene() {
  return (
    <Scene label="Un vélociraptor surveille des rapides sur une rivière">
      <defs>
        <linearGradient id="rapSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8fd3e8" />
          <stop offset="1" stopColor="#e8f6ee" />
        </linearGradient>
        <linearGradient id="river" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2aa6b8" />
          <stop offset="1" stopColor="#0b5d78" />
        </linearGradient>
      </defs>
      <rect width="400" height="220" fill="url(#rapSky)" />
      <path d="M0 120 C60 70 110 100 170 80 C240 55 320 90 400 70 V150 H0Z" fill="#2f7a4a" />
      <path d="M0 140 C80 110 140 130 220 112 C300 96 350 120 400 108 V160 H0Z" fill="#1f5c38" />
      <g transform="translate(18 20) scale(1.05)" fill="#0f2a1a">
        <g className="raptor-body">
          <path d={RAPTOR} />
          <circle className="eye-blink" cx="132" cy="76" r="2.6" fill="#ffcf4a" />
        </g>
      </g>
      <rect y="150" width="400" height="70" fill="url(#river)" />
      <g className="wave-drift" fill="none" stroke="#e8fbff" strokeWidth="3" strokeLinecap="round" opacity=".85">
        <path d="M10 172 q14 -12 28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0" />
        <path d="M-10 196 q14 -12 28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0" />
      </g>
      <g className="raft">
        <path d="M250 205 q10 -28 40 -26 q28 2 30 26z" fill="#f2a93b" />
        <path d="M262 190 q18 -22 44 -8" stroke="#8a4a10" strokeWidth="3" fill="none" />
      </g>
      {[[120, 190, 0], [170, 205, 0.8], [220, 195, 1.6], [350, 200, 0.4]].map(([x, y, d]) => (
        <circle key={x} className="bubble" cx={x} cy={y} r="4" fill="#fff" opacity=".7" style={{ animationDelay: `${d}s` }} />
      ))}
    </Scene>
  );
}

export function SafariScene() {
  return (
    <Scene label="Un 4x4 de safari croise un brachiosaure dans la savane">
      <defs>
        <linearGradient id="safSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffb85c" />
          <stop offset="1" stopColor="#ffe9b8" />
        </linearGradient>
      </defs>
      <rect width="400" height="220" fill="url(#safSky)" />
      <circle className="sun-glow" cx="90" cy="80" r="38" fill="#fff3c4" opacity=".9" />
      <path d="M0 150 C80 128 160 142 240 130 C320 118 360 136 400 128 V220 H0Z" fill="#c68b3a" />
      <g transform="translate(190 18) scale(1.18)" fill="#3b5a2f">
        <g className="sway">
          <path d={BRACHIO} />
          <circle cx="131" cy="21" r="2.4" fill="#fff" />
        </g>
      </g>
      <path d="M0 180 C100 165 220 190 400 170 V220 H0Z" fill="#8f5f22" />
      {[0, 0.7, 1.4].map((d) => (
        <circle key={d} className="dust" cx="52" cy="190" r="7" fill="#e2b877" style={{ animationDelay: `${d}s` }} />
      ))}
      <g transform="translate(60 128)">
        <g className="jeep">
        <rect x="0" y="22" width="120" height="30" rx="8" fill="#2f6b3c" />
        <rect x="14" y="4" width="80" height="22" rx="4" fill="none" stroke="#1d3d24" strokeWidth="4" />
        <rect x="18" y="8" width="26" height="16" fill="#cfeaf5" opacity=".8" />
        {[26, 96].map((x) => (
          <g key={x}>
            <circle cx={x} cy="56" r="13" fill="#1a1a1a" />
            <g className="wheel" style={{ transformOrigin: `${x}px 56px` }}>
              <circle cx={x} cy="56" r="5" fill="#bbb" />
              <path d={`M${x - 11} 56 H${x + 11} M${x} 45 V67`} stroke="#777" strokeWidth="2" />
            </g>
          </g>
        ))}
        </g>
      </g>
      <path d="M312 196 l8 -20 l8 20 M340 200 l8 -18 l8 18" stroke="#5a3b12" strokeWidth="3" fill="none" />
    </Scene>
  );
}

export const SCENES = { t_rex_escape: TRexScene, raptor_river: RaptorScene, jurassic_safari: SafariScene };

export function ParkBanner() {
  return (
    <svg viewBox="0 0 1200 380" aria-hidden="true" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="bSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#12303b" />
          <stop offset=".55" stopColor="#d9692f" />
          <stop offset="1" stopColor="#ffbf5a" />
        </linearGradient>
        <radialGradient id="bSun" cx=".5" cy=".5" r=".5">
          <stop offset="0" stopColor="#fff4c4" />
          <stop offset="1" stopColor="#fff4c4" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="lava" cx=".5" cy=".5" r=".5">
          <stop offset="0" stopColor="#ff7a2f" />
          <stop offset="1" stopColor="#ff7a2f" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1200" height="380" fill="url(#bSky)" />
      <circle className="sun-glow" cx="880" cy="250" r="150" fill="url(#bSun)" />
      <g className="rays" style={{ transformOrigin: "880px 250px" }} stroke="#fff0b8" strokeWidth="3" opacity=".35" strokeLinecap="round">
        {Array.from({ length: 12 }, (_, i) => (
          <line key={i} x1="880" y1="170" x2="880" y2="140" transform={`rotate(${i * 30} 880 250)`} />
        ))}
      </g>
      <circle cx="880" cy="250" r="52" fill="#fff0b8" />
      <g className="cloud-a" fill="#ffffff" opacity=".22">
        <ellipse cx="200" cy="90" rx="90" ry="20" /><ellipse cx="250" cy="76" rx="60" ry="18" />
      </g>
      <g className="cloud-b" fill="#ffffff" opacity=".18">
        <ellipse cx="760" cy="60" rx="110" ry="22" /><ellipse cx="820" cy="46" rx="70" ry="18" />
      </g>
      <path d="M140 300 L300 130 L340 150 L400 120 L560 300Z" fill="#241b2b" />
      <ellipse cx="350" cy="132" rx="40" ry="16" fill="url(#lava)" className="sun-glow" />
      <path className="smoke" d="M350 120 C330 90 370 70 350 40 C340 24 360 10 380 4" stroke="#3a3040" strokeWidth="14" strokeLinecap="round" fill="none" opacity=".5" />
      {[0, 0.9, 1.8, 2.6].map((d, i) => (
        <circle key={d} className="spark" cx={338 + i * 9} cy="128" r="3.5" fill="#ffb347" style={{ animationDelay: `${d}s` }} />
      ))}
      <g className="fly-a" fill="#1b1224">
        <path d="M0 0 q14 -14 28 0 q-14 -5 -28 0z M28 0 q14 -14 28 0 q-14 -5 -28 0z" transform="translate(120 70) scale(1.4)" />
      </g>
      <g className="fly-b" fill="#1b1224">
        <path d="M0 0 q14 -14 28 0 q-14 -5 -28 0z M28 0 q14 -14 28 0 q-14 -5 -28 0z" transform="translate(300 40)" />
      </g>
      <path d="M0 300 C140 250 260 290 420 262 C600 232 760 292 940 258 C1060 238 1140 262 1200 250 V380 H0Z" fill="#245a3a" />
      <g transform="translate(640 150) scale(1.5)" fill="#173a26">
        <g className="sway">
          <path d={BRACHIO} />
        </g>
      </g>
      <path d="M0 330 C160 290 300 330 480 306 C680 280 820 336 1010 304 C1100 290 1160 304 1200 298 V380 H0Z" fill="#0f2c1d" />
      <g fill="#0a1d13">
        {[60, 190, 1020, 1130].map((x, i) => (
          <g key={x} transform={`translate(${x} ${i % 2 ? 250 : 236})`}>
            <rect x="-4" y="40" width="8" height="110" />
            <g className="palm" style={{ animationDelay: `${i * 0.6}s` }}>
              <path d="M0 40 C-50 30 -80 50 -90 74 C-60 56 -30 50 0 56 C30 50 60 56 90 74 C80 50 50 30 0 40Z" />
              <path d="M0 40 C-20 0 -50 -6 -70 6 C-40 10 -20 24 0 40 C20 24 40 10 70 6 C50 -6 20 0 0 40Z" />
            </g>
          </g>
        ))}
      </g>
    </svg>
  );
}
