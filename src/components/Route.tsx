import { useEffect, useRef } from "react";
import { useReducedMotion } from "../hooks/useMediaQuery";
import { usePrefs } from "../hooks/usePrefs";
import { cx } from "../lib/css";
import { AppIcon } from "./Objects";
import styles from "./Route.module.css";

/* positions on a flat map, west to east: Paris, Bucharest, Nagoya */
const BUC = { x: 76, y: 52 };
const PAR = { x: 22, y: 46 };
const NGO = { x: 200, y: 48 };
/* the journey: Bucharest back west to Paris, then the long flight east to Nagoya */
const PATH = `M${BUC.x} ${BUC.y} Q 50 20 ${PAR.x} ${PAR.y} Q 110 -16 ${NGO.x} ${NGO.y}`;

interface Props {
  live: boolean;
  className?: string;
}

/**
 * "Route" widget of the lock screen: a small map where a plane flies Bucharest → Paris → Nagoya in
 * a loop (SVG motion along the path). It only flies while on screen and not paused; with "reduce
 * motion" it waits in Bucharest.
 */
export function Route({ live, className }: Props) {
  const { t, paused } = usePrefs();
  const reduced = useReducedMotion();
  const svgRef = useRef<SVGSVGElement>(null);
  const [bucharest, paris, nagoya] = t.education.cities;

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    if (live && !paused && !reduced) svg.unpauseAnimations();
    else svg.pauseAnimations();
  }, [live, paused, reduced]);

  const city = (p: { x: number; y: number }, label: string) => (
    <g>
      <circle cx={p.x} cy={p.y} r="4" className={styles.dot} />
      <text x={p.x} y={p.y + 20} className={styles.label}>
        {label}
      </text>
    </g>
  );

  return (
    <div className={cx(styles.widget, className)}>
      <p className={styles.top}>
        <AppIcon id="education" className={styles.icon} />
        {t.education.route}
      </p>
      <svg ref={svgRef} viewBox="0 0 222 74" className={styles.map} role="img" aria-label={`${bucharest} → ${paris} → ${nagoya}`}>
        <path id="hero-route" d={PATH} className={styles.path} />
        {city(PAR, paris)}
        {city(BUC, bucharest)}
        {city(NGO, nagoya)}
        {/* the plane, drawn pointing right; it turns with the path. Short stops in Paris and Nagoya. */}
        <g className={styles.plane}>
          <path d="M-7 -1.2 L5 -1.2 L8.5 0 L5 1.2 L-7 1.2 Z M-1 -1 L-4 -7 L-2 -7 L3 -1 Z M-1 1 L-4 7 L-2 7 L3 1 Z M-7 -1 L-8.5 -4 L-6.8 -4 L-5 -1 Z M-7 1 L-8.5 4 L-6.8 4 L-5 1 Z" />
          <animateMotion dur="9s" repeatCount="indefinite" rotate="auto" keyPoints="0;0.27;0.27;1;1" keyTimes="0;0.25;0.37;0.88;1" calcMode="linear">
            <mpath href="#hero-route" />
          </animateMotion>
        </g>
      </svg>
    </div>
  );
}
