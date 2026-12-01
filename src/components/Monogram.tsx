import type { CSSVars } from "../lib/css";
import { cx } from "../lib/css";
import styles from "./Monogram.module.css";

const FAN = Array.from({ length: 13 }, (_, i) => {
  const a = Math.PI + (i * Math.PI) / 12;
  return { x: +(150 + Math.cos(a) * 98).toFixed(1), y: +(300 + Math.sin(a) * 98).toFixed(1) };
});
const STEPS = [40, 62, 84];

interface Props {
  initials: string;
  paused: boolean;
}

/** Art déco monogram shown in the arch until a photo is set. Its lines draw themselves on load. */
export function Monogram({ initials, paused }: Props) {
  const d = (delay: number): CSSVars => ({ "--d": delay });
  return (
    <>
      <div className={cx(styles.raysLayer, paused && styles.paused)} aria-hidden="true">
        <svg className={styles.svg} viewBox="0 0 300 400">
          <g fill="none" stroke="currentColor" strokeWidth="1.2">
            {FAN.map((p, i) => (
              <line key={i} x1="150" y1="300" x2={p.x} y2={p.y} />
            ))}
          </g>
        </svg>
      </div>
      <svg className={styles.svg} viewBox="0 0 300 400" aria-hidden="true">
        <g fill="none" stroke="currentColor" strokeWidth="1.5">
          {STEPS.map((r, j) => (
            <path key={r} className={styles.draw} pathLength={1} style={d(0.3 + j * 0.25)} d={`M${150 - r} 300 A${r} ${r} 0 0 1 ${150 + r} 300`} />
          ))}
          <path className={styles.draw} pathLength={1} style={d(0.1)} d="M32 300 H268" />
          <path className={styles.draw} pathLength={1} style={d(0.25)} d="M50 316 H250" />
          <path className={styles.draw} pathLength={1} style={d(0.4)} d="M70 330 H230" />
          <path d="M150 340 l10 12 -10 12 -10 -12z" fill="currentColor" />
          <path className={styles.draw} pathLength={1} style={d(0.9)} d="M60 90 V60 H90" />
          <path className={styles.draw} pathLength={1} style={d(0.9)} d="M240 90 V60 H210" />
        </g>
        <text x="150" y="178" textAnchor="middle" fill="currentColor" fontFamily="Limelight, Georgia, serif" fontSize="92">
          {initials}
        </text>
        <path d="M150 82 l6 7 -6 7 -6 -7z" fill="currentColor" />
      </svg>
    </>
  );
}
