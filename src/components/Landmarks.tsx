/**
 * Hand-drawn SVG postcards of the three cities, shown while the plane of the lock screen flies over
 * them: the Palace of the Parliament (Bucharest), the Eiffel Tower (Paris), Nagoya Castle.
 * Decorative (aria-hidden); the city name is written under each one.
 */
import type { CityIndex } from "../content";

const SKY = ["#bcd9ff", "#ffd9c2", "#ffd2e4"] as const;

function Sky({ i }: { i: CityIndex }) {
  return (
    <>
      <defs>
        <linearGradient id={`lm-sky-${i}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={SKY[i]} />
          <stop offset="1" stopColor="#f6f3ee" />
        </linearGradient>
      </defs>
      <rect width="160" height="120" fill={`url(#lm-sky-${i})`} />
      <circle cx={i === 1 ? 124 : 34} cy="26" r="11" fill="#fff6d8" opacity="0.9" />
      <rect y="106" width="160" height="14" fill="#9cc29a" />
    </>
  );
}

/** Rows of small windows on a wall */
function windows(x: number, y: number, w: number, rows: number, color: string, gap = 6) {
  const out = [];
  for (let r = 0; r < rows; r++)
    for (let c = x + 3; c < x + w - 3; c += gap) out.push(<rect key={`${r}-${c}`} x={c} y={y + 3 + r * 7} width="2.4" height="4" fill={color} />);
  return out;
}

function Bucharest() {
  const stone = "#ece1c9";
  const edge = "#b8a682";
  const win = "#9c8a66";
  const tiers: [number, number, number, number, number][] = [
    [10, 78, 140, 28, 3],
    [24, 60, 112, 18, 2],
    [40, 46, 80, 14, 1],
    [56, 34, 48, 12, 1],
  ];
  return (
    <>
      {tiers.map(([x, y, w, h, rows]) => (
        <g key={y}>
          <rect x={x} y={y} width={w} height={h} fill={stone} stroke={edge} strokeWidth="0.8" />
          {windows(x, y, w, rows, win)}
        </g>
      ))}
      <rect x="68" y="22" width="24" height="12" fill={stone} stroke={edge} strokeWidth="0.8" />
      <rect x="74" y="14" width="12" height="8" fill={stone} stroke={edge} strokeWidth="0.8" />
      <path d="M80 14 V3" stroke="#6f6656" strokeWidth="0.9" />
      {/* Romanian flag: blue, yellow, red */}
      <rect x="80.4" y="3" width="2.6" height="5" fill="#2b4fa8" />
      <rect x="83" y="3" width="2.6" height="5" fill="#f3c623" />
      <rect x="85.6" y="3" width="2.6" height="5" fill="#cf2b2b" />
      <rect x="58" y="100" width="44" height="6" fill="#f6efe0" stroke={edge} strokeWidth="0.6" />
    </>
  );
}

function Paris() {
  const iron = "#7d5f47";
  return (
    <>
      <g fill={iron}>
        <rect x="79" y="3" width="2" height="9" />
        <polygon points="77,12 83,12 86,44 74,44" />
        <rect x="69" y="44" width="22" height="3.2" />
        <polygon points="72,47 88,47 95,74 65,74" />
        <rect x="59" y="74" width="42" height="4.2" />
        <path d="M62 78 L47 107 L60 107 Q80 86 100 107 L113 107 L98 78 Z" />
      </g>
      {/* lattice */}
      <g stroke="#c9ab8d" strokeWidth="0.7" fill="none" opacity="0.9">
        <path d="M76 16 L84 26 M84 16 L76 26 M75 28 L85 40 M85 28 L75 40" />
        <path d="M73 50 L87 72 M87 50 L73 72 M70 60 H90" />
        <path d="M62 82 L74 96 M98 82 L86 96" />
      </g>
      <ellipse cx="80" cy="108" rx="56" ry="2" fill="#7fae7c" />
    </>
  );
}

function Nagoya() {
  const wall = "#f5f2ea";
  const roof = "#4f9a8b";
  const gold = "#e2b23c";
  const roofPath = (l: number, r: number, b: number, t: number) => `M${l} ${b} Q${l + 5} ${b - 1} ${l + 9} ${t} L${r - 9} ${t} Q${r - 5} ${b - 1} ${r} ${b} Z`;
  const shachi = (x: number, y: number, dir: 1 | -1) => <path d={`M${x} ${y} q${-3 * dir} -4 ${-1 * dir} -9 q${1 * dir} 4 ${4 * dir} 5 z`} fill={gold} />;
  return (
    <>
      {/* stone base with sloping walls */}
      <polygon points="40,107 120,107 112,86 48,86" fill="#aaa397" />
      <path d="M46 93 H114 M44 100 H116 M60 86 V93 M80 93 V100 M100 86 V93 M70 100 V107 M92 100 V107" stroke="#8c857a" strokeWidth="0.7" />
      <rect x="50" y="76" width="60" height="10" fill={wall} />
      <path d={roofPath(44, 116, 77, 70)} fill={roof} />
      <rect x="56" y="62" width="48" height="8" fill={wall} />
      <path d={roofPath(50, 110, 63, 56)} fill={roof} />
      <polygon points="71,57 80,49 89,57" fill={roof} stroke={wall} strokeWidth="0.8" />
      <rect x="62" y="48" width="36" height="8" fill={wall} />
      <path d={roofPath(56, 104, 49, 42)} fill={roof} />
      <rect x="66" y="34" width="28" height="8" fill={wall} />
      <path d={roofPath(60, 100, 35, 26)} fill={roof} />
      <g fill="#58534b">
        {[54, 62, 70, 78, 86, 94, 102].map((x) => (
          <rect key={x} x={x} y="79" width="3" height="4" />
        ))}
        {[60, 68, 76, 84, 92, 98].map((x) => (
          <rect key={x} x={x} y="64.5" width="2.6" height="3.5" />
        ))}
        {[66, 74, 82, 90].map((x) => (
          <rect key={x} x={x} y="50.5" width="2.6" height="3.5" />
        ))}
        {[70, 78, 86].map((x) => (
          <rect key={x} x={x} y="36.5" width="2.6" height="3.5" />
        ))}
      </g>
      {/* golden shachihoko on the top roof */}
      {shachi(66, 26, 1)}
      {shachi(94, 26, -1)}
    </>
  );
}

export function Landmark({ city, className }: { city: CityIndex; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 160 120" aria-hidden="true">
      <Sky i={city} />
      {city === 0 && <Bucharest />}
      {city === 1 && <Paris />}
      {city === 2 && <Nagoya />}
    </svg>
  );
}
