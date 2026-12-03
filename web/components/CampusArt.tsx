// The campus at the foot of the Western Ghats, drawn in SVG so the
// hero needs no photo for the POC. Swap for a real campus photo from
// Sanity in the full build.
const windows = Array.from({ length: 4 }, (_, r) =>
  Array.from({ length: 9 }, (_, c) => ({ x: 214 + c * 24, y: 262 + r * 26 }))
).flat();
const trees = [
  { x: 92, y: 360, r: 30 },
  { x: 140, y: 372, r: 22 },
  { x: 498, y: 356, r: 32 },
  { x: 548, y: 372, r: 22 },
];

export default function CampusArt() {
  return (
    <svg viewBox="0 0 600 440" role="img" aria-label="Illustration of the SECE campus with hills behind it">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffd9b8" />
          <stop offset="1" stopColor="#ffeede" />
        </linearGradient>
        <linearGradient id="wall" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#efe7e2" />
        </linearGradient>
      </defs>
      <rect width="600" height="440" fill="url(#sky)" />
      <circle className="sun" cx="455" cy="96" r="40" fill="#ffb26b" />
      {/* Western Ghats, three layers */}
      <path d="M0 230 L80 160 L150 200 L240 120 L330 190 L420 140 L510 200 L600 150 V440 H0Z" fill="#8fbcbf" />
      <path d="M0 270 L100 210 L190 250 L290 190 L380 240 L470 200 L600 250 V440 H0Z" fill="#4f9aa0" />
      <path d="M0 330 Q150 290 300 320 T600 310 V440 H0Z" fill="#2f7d72" />
      {/* Academic block */}
      <rect x="190" y="230" width="240" height="140" fill="url(#wall)" />
      <rect x="190" y="230" width="240" height="14" fill="#9b1b30" />
      <rect x="282" y="196" width="56" height="48" fill="#9b1b30" />
      <rect x="296" y="206" width="28" height="28" rx="14" fill="#ffeede" />
      {windows.map((w, i) => (
        <rect key={i} x={w.x} y={w.y} width="14" height="16" rx="2" fill={i % 7 === 3 ? "#ffcf8a" : "#3b5563"} />
      ))}
      <rect x="290" y="330" width="40" height="40" fill="#6f1222" />
      {/* Ground and path */}
      <path d="M0 370 H600 V440 H0Z" fill="#256b61" />
      <path d="M290 370 L330 370 L380 440 L240 440Z" fill="#e9dccd" />
      {trees.map((t, i) => (
        <g key={i}>
          <rect x={t.x - 4} y={t.y} width="8" height="26" fill="#5a3b2a" />
          <circle cx={t.x} cy={t.y - t.r / 2} r={t.r} fill="#1f5f4f" />
          <circle cx={t.x - t.r / 3} cy={t.y - t.r / 1.4} r={t.r / 2.2} fill="#2e7d64" />
        </g>
      ))}
    </svg>
  );
}
