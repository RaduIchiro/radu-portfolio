import styles from "./Hero.module.css";

const RAYS = Array.from({ length: 36 }, (_, i) => {
  const a = ((i * 5 - 90) * Math.PI) / 180;
  return { x: +(Math.cos(a) * 1000).toFixed(1), y: +(Math.sin(a) * 1000).toFixed(1) };
});

/** Large static Art déco sunburst behind the hero. */
export function SunRays() {
  return (
    <svg className={styles.rays} viewBox="-1000 -1000 2000 1000" aria-hidden="true">
      <g stroke="var(--gold)" strokeWidth="2">
        {RAYS.map((r, i) => (
          <line key={i} x1="0" y1="0" x2={r.x} y2={r.y} />
        ))}
      </g>
    </svg>
  );
}
