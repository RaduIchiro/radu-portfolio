import { useMemo, useRef } from "react";
import type { CityIndex } from "../content";
import { useCanvasLoop } from "../hooks/useCanvasLoop";
import { useReducedMotion } from "../hooks/useMediaQuery";
import { usePrefs } from "../hooks/usePrefs";
import { createGlobe } from "../lib/globe";
import { themeColors } from "../lib/themeColors";
import styles from "./Education.module.css";

interface Props {
  onCity: (city: CityIndex | null) => void;
}

export function Globe({ onCity }: Props) {
  const { t, theme, paused } = usePrefs();
  const reduced = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const onCityRef = useRef(onCity);
  onCityRef.current = onCity;
  const draw = useMemo(() => createGlobe((c) => onCityRef.current(c)), []);
  const colors = themeColors(theme);
  const labels = t.education.cities;
  const animate = !reduced && !paused;

  useCanvasLoop(canvasRef, ({ ctx, dt, width, height }) => draw(ctx, dt, width, height, colors, labels, !reduced), {
    animate
  });

  return (
    <div className={styles.globe}>
      <canvas ref={canvasRef} role="img" aria-label={labels.join(" → ")} />
    </div>
  );
}
