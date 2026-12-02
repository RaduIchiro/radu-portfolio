/**
 * Hand-drawn SVG app icons of the dock and of the window title bars. Generic drawings (a note, a
 * folder, a gear, a map, an envelope), decorative only (aria-hidden): labels live next to them.
 */
import type { SectionId } from "../content";

export type AppId = SectionId | "investments" | "home";

interface Props {
  className?: string;
}

const BG: Record<AppId, string> = {
  about: "#ffffff",
  experience: "#2f6feb",
  skills: "#5f5f69",
  education: "#2c9a5c",
  contact: "#3d7bf2",
  investments: "#1b1b1f",
  home: "#5856d6"
};

export function AppIcon({ id, className }: Props & { id: AppId }) {
  return (
    <svg className={className} viewBox="0 0 48 48" aria-hidden="true">
      <rect width="48" height="48" rx="11" fill={BG[id]} />
      {id === "about" && (
        <g>
          <path d="M0 11 a11 11 0 0 1 11 -11 h26 a11 11 0 0 1 11 11 v4 H0 Z" fill="#f5c443" />
          <g stroke="#c7c7cc" strokeWidth="1.6">
            <path d="M8 23 H40 M8 30 H40 M8 37 H32" />
          </g>
          <circle cx="11" cy="7.5" r="1.4" fill="#fff" opacity="0.8" />
        </g>
      )}
      {id === "experience" && (
        <g>
          <path d="M10 15 a2.5 2.5 0 0 1 2.5 -2.5 h7 l3 3 h13 a2.5 2.5 0 0 1 2.5 2.5 V19 H10 Z" fill="#cfe1ff" />
          <rect x="10" y="18" width="28" height="18" rx="2.5" fill="#fff" />
          <path d="M10 22 H38" stroke="#cfe1ff" strokeWidth="1.5" />
        </g>
      )}
      {id === "skills" && (
        <g transform="translate(24 24)">
          {Array.from({ length: 8 }, (_, i) => (
            <rect key={i} x="-2.6" y="-15" width="5.2" height="7" rx="1.2" fill="#fff" transform={`rotate(${i * 45})`} />
          ))}
          <circle r="10.5" fill="#fff" />
          <circle r="4.5" fill="#5f5f69" />
        </g>
      )}
      {id === "education" && (
        <g>
          <path d="M9 14 L18 11 L30 15 L39 12 V34 L30 37 L18 33 L9 36 Z" fill="#fff" />
          <path d="M18 11 V33 M30 15 V37" stroke="#c9efa6" strokeWidth="1.5" />
          <path d="M24 30 c-4.5 -5 -6 -7.5 -6 -10 a6 6 0 0 1 12 0 c0 2.5 -1.5 5 -6 10 Z" fill="#e9534a" />
          <circle cx="24" cy="20" r="2.2" fill="#fff" />
        </g>
      )}
      {id === "contact" && (
        <g>
          <rect x="9" y="14" width="30" height="21" rx="3" fill="#fff" />
          <path d="M10.5 15.5 L24 26 L37.5 15.5" fill="none" stroke="#3d7bf2" strokeWidth="2" strokeLinejoin="round" />
        </g>
      )}
      {id === "home" && (
        <g>
          {/* a lock screen: phone outline, big time and a padlock */}
          <rect x="14" y="8" width="20" height="32" rx="4.5" fill="none" stroke="#fff" strokeWidth="2.2" />
          <path d="M19 15 H29" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
          <rect x="19.5" y="25" width="9" height="7" rx="1.5" fill="#fff" />
          <path d="M21.2 25 V22.6 a2.8 2.8 0 0 1 5.6 0 V25" fill="none" stroke="#fff" strokeWidth="1.6" />
        </g>
      )}
      {id === "investments" && (
        <g fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M11 33 L19 25 L25 29 L36 16" />
          <path d="M30 16 H36 V22" />
          <path d="M11 37 H37" opacity="0.5" strokeWidth="2" />
        </g>
      )}
      <rect x="0.5" y="0.5" width="47" height="47" rx="10.5" fill="none" stroke="#000" strokeOpacity="0.08" />
    </svg>
  );
}
