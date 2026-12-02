import { useEffect, useRef } from "react";
import { useReducedMotion } from "../hooks/useMediaQuery";
import { usePrefs } from "../hooks/usePrefs";
import { cx } from "../lib/css";
import { AppIcon } from "./Objects";
import styles from "./Route.module.css";

/** The plane, drawn pointing right around (0, 0); shared with the big plane of the tour. */
export const PLANE_PATH =
  "M-7 -1.2 L5 -1.2 L8.5 0 L5 1.2 L-7 1.2 Z M-1 -1 L-4 -7 L-2 -7 L3 -1 Z M-1 1 L-4 7 L-2 7 L3 1 Z M-7 -1 L-8.5 -4 L-6.8 -4 L-5 -1 Z M-7 1 L-8.5 4 L-6.8 4 L-5 1 Z";

/* positions on a flat map, west to east: Paris, Bucharest, Nagoya (indexed like CITIES) */
const SPOTS = [
  { x: 76, y: 52 },
  { x: 22, y: 46 },
  { x: 200, y: 48 },
] as const;
const [BUC, PAR, NGO] = SPOTS;
/* the journey: Bucharest back west to Paris, then the long flight east to Nagoya */
const PATH = `M${BUC.x} ${BUC.y} Q 50 20 ${PAR.x} ${PAR.y} Q 110 -16 ${NGO.x} ${NGO.y}`;

interface Props {
  live: boolean;
  /** On large screens the plane leaves the widget for a tour of the screen (Tour.tsx): here it only waits on the ground */
  tour: boolean;
  className?: string;
}

/**
 * "Route" widget of the lock screen: a small map of Bucharest → Paris → Nagoya. On small screens a
 * plane flies the route inside the widget, in a loop (SVG motion along the path). It only flies
 * while on screen and not paused; with "reduce motion" it waits in Bucharest.
 */
export function Route({ live, tour, className }: Props) {
  const { t, paused } = usePrefs();
  const reduced = useReducedMotion();
  const svgRef = useRef<SVGSVGElement>(null);
  const [bucharest, paris, nagoya] = t.education.cities;

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    if (live && !paused && !reduced && !tour) svg.unpauseAnimations();
    else svg.pauseAnimations();
  }, [live, paused, reduced, tour]);

  return (
    <div className={cx(styles.widget, className)}>
      <p className={styles.top}>
        <AppIcon id="education" className={styles.icon} />
        {t.education.route}
      </p>
      <svg
        ref={svgRef}
        viewBox="0 0 222 74"
        className={styles.map}
        role="img"
        aria-label={`${bucharest} → ${paris} → ${nagoya}`}
        data-park="0"
        data-route-map=""
      >
        <path id="hero-route" d={PATH} className={styles.path} />
        {SPOTS.map((p, i) => (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r="4" className={styles.dot} data-dot={i} />
            <text x={p.x} y={p.y + 20} className={styles.label}>
              {t.education.cities[i]}
            </text>
          </g>
        ))}
        {tour ? (
          /* parked planes, shown by the tour while the big plane is not in the air */
          [0, 2].map((i) => (
            <path
              key={i}
              d={PLANE_PATH}
              className={cx(styles.plane, styles.parked)}
              data-at={i}
              transform={`translate(${SPOTS[i]?.x} ${(SPOTS[i]?.y ?? 0) - 9})`}
            />
          ))
        ) : (
          <g className={styles.plane}>
            <path d={PLANE_PATH} />
            {/* short stops in Paris and Nagoya */}
            <animateMotion dur="9s" repeatCount="indefinite" rotate="auto" keyPoints="0;0.27;0.27;1;1" keyTimes="0;0.25;0.37;0.88;1" calcMode="linear">
              <mpath href="#hero-route" />
            </animateMotion>
          </g>
        )}
      </svg>
    </div>
  );
}
