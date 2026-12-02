import { useEffect, useMemo, useRef, useState } from "react";
import type { CityIndex } from "../content";
import { useCanvasLoop } from "../hooks/useCanvasLoop";
import { useReducedMotion } from "../hooks/useMediaQuery";
import { usePrefs } from "../hooks/usePrefs";
import { createGlobe, type GlobeColors } from "../lib/globe";
import styles from "./Education.module.css";


/** Canvas colours, read from the theme variables of global.css. */
function readColors(): GlobeColors {
  const css = getComputedStyle(document.documentElement);
  const v = (name: string, fallback: string) => css.getPropertyValue(name).trim() || fallback;
  return {
    sphere: v("--surface2", "#f7f7f5"),
    ink: v("--ink", "#1b1b1f"),
    line: v("--line2", "rgba(27, 27, 31, 0.18)"),
    accent: v("--accent", "#2f6feb"),
    label: v("--hl-yellow", "#ffe680"),
    labelInk: v("--hl-ink", "#1f1f24")
  };
}

/** Follows the theme: the colours are read again whenever data-theme changes on <html>. */
function useThemeColors(): GlobeColors {
  const [colors, setColors] = useState<GlobeColors>(readColors);
  useEffect(() => {
    setColors(readColors());
    const mo = new MutationObserver(() => setColors(readColors()));
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => mo.disconnect();
  }, []);
  return colors;
}

interface Props {
  onCity: (city: CityIndex | null) => void;
}

/** The journey globe. Its loop stops off screen, when paused, and with "reduce motion". */
export function Globe({ onCity }: Props) {
  const { t, paused } = usePrefs();
  const reduced = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const onCityRef = useRef(onCity);
  onCityRef.current = onCity;
  const draw = useMemo(() => createGlobe((c) => onCityRef.current(c)), []);
  const colors = useThemeColors();
  const labels = t.education.cities;

  useCanvasLoop(canvasRef, ({ ctx, dt, width, height }) => draw(ctx, dt, width, height, colors, labels, !reduced), {
    animate: !reduced && !paused,
    version: `${colors.ink}|${labels.join()}`
  });

  return (
    <div className={styles.globe}>
      <canvas ref={canvasRef} role="img" aria-label={labels.join(" → ")} />
    </div>
  );
}
