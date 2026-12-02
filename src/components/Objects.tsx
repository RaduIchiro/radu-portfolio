/**
 * Hand-drawn SVG objects of the desk: dock app icons, folders, the four desk objects of the
 * table of contents, and the mouse cursor. All decorative (aria-hidden); labels live next to them.
 * Same line and palette as the long-term portfolio site.
 */
import type { SectionId } from "../content";

interface Props {
  className?: string;
}

export type AppId = SectionId | "contact" | "investments";

/* ---------- dock app icons (rounded squares) ---------- */

const APP_BG: Record<AppId, string> = {
  about: "#e9679a",
  experience: "#f2b532",
  skills: "#2c9a5c",
  education: "#2f6feb",
  contact: "#7b61d9",
  investments: "#1b1b1f"
};

export function AppIcon({ id, className }: Props & { id: AppId }) {
  return (
    <svg className={className} viewBox="0 0 48 48" aria-hidden="true">
      <rect width="48" height="48" rx="11" fill={APP_BG[id]} />
      {id === "investments" && <rect x="0.75" y="0.75" width="46.5" height="46.5" rx="10.5" fill="none" stroke="#fff" strokeOpacity="0.28" strokeWidth="1.5" />}
      <rect x="1" y="1" width="46" height="23" rx="10" fill="#fff" opacity="0.08" />
      {id === "about" && (
        <g fill="#fff">
          <circle cx="24" cy="18" r="6.5" />
          <path d="M12 37 a12 10 0 0 1 24 0 Z" />
        </g>
      )}
      {id === "experience" && (
        <g>
          <path d="M19 15 v-2.5 a2 2 0 0 1 2 -2 h6 a2 2 0 0 1 2 2 V15" fill="none" stroke="#fff" strokeWidth="2.4" />
          <rect x="10" y="15" width="28" height="21" rx="3.5" fill="#fff" />
          <path d="M10 23 H38" stroke="#b07a12" strokeWidth="1.8" />
          <rect x="21.5" y="21" width="5" height="5" rx="1.2" fill="#b07a12" />
        </g>
      )}
      {id === "skills" && (
        <g>
          <path d="M11 36 H30" stroke="#bff0cf" strokeWidth="5" strokeLinecap="round" />
          <g transform="rotate(40 26 22)">
            <rect x="21" y="6" width="10" height="24" rx="2" fill="#fff" />
            <rect x="21" y="6" width="10" height="7" rx="2" fill="#1f6b3f" />
            <path d="M22 30 L26 37 L30 30 Z" fill="#fff" />
          </g>
        </g>
      )}
      {id === "education" && (
        <g fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round">
          <circle cx="24" cy="24" r="12.5" />
          <ellipse cx="24" cy="24" rx="5.5" ry="12.5" />
          <path d="M11.5 24 H36.5" />
          <path d="M14 17 H34 M14 31 H34" strokeWidth="1.6" opacity="0.8" />
        </g>
      )}
      {id === "contact" && (
        <g>
          <rect x="10" y="14" width="28" height="20" rx="3" fill="#fff" />
          <path d="M11.5 15.5 L24 25 L36.5 15.5" fill="none" stroke="#5a45b5" strokeWidth="2" strokeLinejoin="round" />
        </g>
      )}
      {id === "investments" && (
        <g fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M11 33 L19 25 L25 29 L36 16" />
          <path d="M30 16 H36 V22" />
          <path d="M11 37 H37" opacity="0.5" strokeWidth="2" />
        </g>
      )}
    </svg>
  );
}

/* ---------- desktop folder ---------- */

export function FolderIcon({ className }: Props) {
  return (
    <svg className={className} viewBox="0 0 64 52" aria-hidden="true">
      <path d="M4 8 a4 4 0 0 1 4 -4 h14 l5 5 h29 a4 4 0 0 1 4 4 v4 H4 Z" fill="#5aa6f0" />
      <rect x="4" y="14" width="56" height="34" rx="4" fill="#7dbbf5" />
      <rect x="4" y="14" width="56" height="3" fill="#9ccbf8" />
    </svg>
  );
}

/* ---------- mouse cursor ---------- */

export function Cursor({ className }: Props) {
  return (
    <svg className={className} viewBox="0 0 20 28" aria-hidden="true">
      <path d="M2 2 L2 22 L7 17.5 L10.5 25.5 L14 24 L10.5 16 L17 16 Z" fill="#111" stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

/* ---------- desk objects (table of contents) ---------- */

/** About: an ID badge on its lanyard */
export function BadgeObject({ className }: Props) {
  return (
    <svg className={className} viewBox="0 0 120 140" aria-hidden="true">
      <path d="M44 4 L56 40 M76 4 L64 40" stroke="#e9679a" strokeWidth="6" strokeLinecap="round" />
      <g transform="rotate(-5 60 84)">
        <rect x="52" y="34" width="16" height="12" rx="3" fill="#9a9aa3" />
        <rect x="26" y="42" width="68" height="90" rx="9" fill="#fff" stroke="#e4e4e0" />
        <rect x="26" y="42" width="68" height="16" rx="9" fill="#e9679a" />
        <rect x="26" y="50" width="68" height="8" fill="#e9679a" />
        <rect x="50" y="46" width="20" height="4" rx="2" fill="#fff" opacity="0.7" />
        <rect x="42" y="66" width="36" height="34" rx="5" fill="#cfe1ff" />
        <circle cx="60" cy="79" r="7" fill="#2f6feb" opacity="0.75" />
        <path d="M47 100 a13 10 0 0 1 26 0 Z" fill="#2f6feb" opacity="0.75" />
        <rect x="38" y="108" width="44" height="5" rx="2.5" fill="#2a2a2e" />
        <rect x="44" y="118" width="32" height="4" rx="2" fill="#d9d9d4" />
      </g>
    </svg>
  );
}

/** Experience: a briefcase with papers sticking out */
export function BriefcaseObject({ className }: Props) {
  return (
    <svg className={className} viewBox="0 0 120 140" aria-hidden="true">
      <g transform="rotate(4 60 80)">
        <path d="M46 46 v-8 a5 5 0 0 1 5 -5 h18 a5 5 0 0 1 5 5 v8" fill="none" stroke="#7a4f12" strokeWidth="5" />
        <rect x="34" y="40" width="40" height="22" rx="2" fill="#fff" stroke="#e4e4e0" transform="rotate(-8 54 51)" />
        <rect x="48" y="38" width="38" height="22" rx="2" fill="#ffe680" transform="rotate(6 67 49)" />
        <rect x="14" y="48" width="92" height="66" rx="9" fill="#c98b3a" />
        <rect x="14" y="48" width="92" height="28" rx="9" fill="#d99b4a" />
        <path d="M14 76 H106" stroke="#7a4f12" strokeWidth="2" />
        <rect x="52" y="70" width="16" height="13" rx="3" fill="#f2d48a" stroke="#7a4f12" strokeWidth="1.5" />
        <path d="M32 48 V114 M88 48 V114" stroke="#7a4f12" strokeWidth="2" opacity="0.35" />
      </g>
    </svg>
  );
}

/** Skills: a pencil cup of highlighters */
export function HighlighterCup({ className }: Props) {
  const pens = [
    { x: 38, r: -14, body: "#ffe680", cap: "#f2b532" },
    { x: 54, r: -3, body: "#c9efa6", cap: "#2c9a5c" },
    { x: 70, r: 10, body: "#ffc8de", cap: "#e9679a" }
  ];
  return (
    <svg className={className} viewBox="0 0 120 140" aria-hidden="true">
      {pens.map((p) => (
        <g key={p.x} transform={`rotate(${p.r} ${p.x + 6} 100)`}>
          <path d={`M${p.x + 1} 26 L${p.x + 6} 16 L${p.x + 11} 26 Z`} fill="#2a2a2e" />
          <rect x={p.x} y="26" width="12" height="70" rx="3" fill={p.body} />
          <rect x={p.x} y="26" width="12" height="14" rx="3" fill={p.cap} />
        </g>
      ))}
      <path d="M30 70 H90 L85 128 a6 6 0 0 1 -6 5 H41 a6 6 0 0 1 -6 -5 Z" fill="#2b2b31" />
      <path d="M30 70 H90 L89 80 H31 Z" fill="#fff" opacity="0.08" />
      <rect x="44" y="96" width="32" height="6" rx="3" fill="#cbe4ff" opacity="0.8" />
    </svg>
  );
}

/** Education: a small desk globe with the route of the three cities */
export function DeskGlobeObject({ className }: Props) {
  return (
    <svg className={className} viewBox="0 0 120 140" aria-hidden="true">
      <path d="M26 60 a36 36 0 0 0 56 30" fill="none" stroke="#9a9aa3" strokeWidth="3" strokeLinecap="round" />
      <path d="M56 98 V118" stroke="#2b2b31" strokeWidth="4" />
      <rect x="34" y="116" width="44" height="9" rx="4.5" fill="#2b2b31" />
      <g transform="rotate(-18 56 58)">
        <circle cx="56" cy="58" r="32" fill="#cbe4ff" />
        <g fill="none" stroke="#2f6feb" strokeWidth="1" opacity="0.45">
          <ellipse cx="56" cy="58" rx="14" ry="32" />
          <ellipse cx="56" cy="58" rx="27" ry="32" />
          <path d="M24 58 H88 M28 42 H84 M28 74 H84" />
        </g>
        <circle cx="56" cy="58" r="32" fill="none" stroke="#2f6feb" strokeWidth="1.5" />
      </g>
      <path d="M38 50 Q46 38 54 46 Q66 30 80 56" fill="none" stroke="#2f6feb" strokeWidth="2.2" strokeLinecap="round" strokeDasharray="0.5 5" />
      <circle cx="38" cy="50" r="3.5" fill="#2f6feb" />
      <circle cx="54" cy="46" r="3.5" fill="#2f6feb" />
      <circle cx="80" cy="56" r="4.5" fill="#fff" stroke="#2f6feb" strokeWidth="2.5" />
    </svg>
  );
}

export const DESK_OBJECT: Record<SectionId, (p: Props) => JSX.Element> = {
  about: BadgeObject,
  experience: BriefcaseObject,
  skills: HighlighterCup,
  education: DeskGlobeObject
};
