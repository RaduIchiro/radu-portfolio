import { useRef } from "react";
import { useCanvasLoop } from "../hooks/useCanvasLoop";
import { useReducedMotion } from "../hooks/useMediaQuery";
import { usePrefs } from "../hooks/usePrefs";
import { createParticles, drawDust } from "../lib/dust";
import { themeColors } from "../lib/themeColors";
import styles from "./GoldDust.module.css";

/** Full-page layer of slowly rising gold sparkles, behind all content. */
export function GoldDust() {
  const { theme, paused } = usePrefs();
  const reduced = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particles = useRef(createParticles(110));
  const color = themeColors(theme).gold;

  useCanvasLoop(
    canvasRef,
    ({ ctx, dt, width, height }) => drawDust(ctx, particles.current, dt, width, height, color, !paused),
    { animate: !reduced && !paused, maxDpr: 1.5 }
  );

  return <canvas ref={canvasRef} className={styles.dust} aria-hidden="true" />;
}
