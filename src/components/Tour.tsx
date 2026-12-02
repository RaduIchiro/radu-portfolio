import { useEffect, useRef, type RefObject } from "react";
import type { CityIndex } from "../content";
import { usePrefs } from "../hooks/usePrefs";
import type { CSSVars } from "../lib/css";
import { Landmark } from "./Landmarks";
import { PLANE_PATH } from "./Route";
import styles from "./Tour.module.css";

type Pt = { x: number; y: number };

/* the loop, in ms: wait on the ground in Bucharest, four flights, wait in Nagoya, back to the start */
const WAIT_START = 1500;
const FLIGHTS = [2400, 3400, 3400, 2600];
const WAIT_END = 2500;
const RESET = 800;
const STARTS = FLIGHTS.map((_, k) => WAIT_START + FLIGHTS.slice(0, k).reduce((a, b) => a + b, 0));
const LAND = WAIT_START + FLIGHTS.reduce((a, b) => a + b, 0);
const TOTAL = LAND + WAIT_END + RESET;
/* each postcard shows from the end of the flight that reaches it to the start of the next one */
const CARD_WINDOWS: [number, number][] = [0, 1, 2].map((k) => [
  (STARTS[k] ?? 0) + (FLIGHTS[k] ?? 0) * 0.6,
  (STARTS[k + 1] ?? 0) + (FLIGHTS[k + 1] ?? 0) * (k === 2 ? 0.45 : 0.35),
]);
/* postcards: Bucharest on the left, Paris on the right, Nagoya on the left */
const SIDES = ["left", "right", "left"] as const;
const TILT = [-4, 4, -3];

const ease = (u: number) => 0.5 - 0.5 * Math.cos(Math.PI * u);

function bezier(p0: Pt, p1: Pt, top: number) {
  const dx = p1.x - p0.x;
  const lift = 50 + Math.abs(dx) * 0.14;
  const y = Math.max(top, Math.min(p0.y, p1.y) - lift);
  const c1 = { x: p0.x + dx * 0.3, y };
  const c2 = { x: p1.x - dx * 0.3, y };
  return (u: number) => {
    const v = 1 - u;
    const a = v * v * v,
      b = 3 * v * v * u,
      c = 3 * v * u * u,
      d = u * u * u;
    const x = a * p0.x + b * c1.x + c * c2.x + d * p1.x;
    const yy = a * p0.y + b * c1.y + c * c2.y + d * p1.y;
    const tx = 3 * v * v * (c1.x - p0.x) + 6 * v * u * (c2.x - c1.x) + 3 * u * u * (p1.x - c2.x);
    const ty = 3 * v * v * (c1.y - p0.y) + 6 * v * u * (c2.y - c1.y) + 3 * u * u * (p1.y - c2.y);
    return { x, y: yy, angle: (Math.atan2(ty, tx) * 180) / Math.PI };
  };
}

interface Props {
  /** The lock screen section */
  scope: RefObject<HTMLElement>;
  /** Plays only while on screen, not paused and without "reduce motion" */
  running: boolean;
}

/**
 * The plane of the "Route" widget takes off, flies over the lock screen to a postcard of each city
 * (Bucharest on the left, Paris on the right, Nagoya on the left), then lands back in the widget,
 * in a loop. Driven frame by frame; it only moves the plane with transform and shows the cards
 * with opacity and transform. It stops where it is when paused or off screen.
 */
export function Tour({ scope, running }: Props) {
  const { t } = usePrefs();
  const layerRef = useRef<HTMLDivElement>(null);
  const planeRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const elapsed = useRef(0);

  useEffect(() => {
    const layer = layerRef.current;
    const plane = planeRef.current;
    const root = scope.current;
    if (!running || !layer || !plane || !root) return;
    const widget = root.querySelector<SVGSVGElement>("[data-route-map]");
    let raf = 0;
    let last = performance.now();
    let flight = -1;
    let path: ReturnType<typeof bezier> | null = null;

    /* centre of an element, in the layer's coordinates */
    const spot = (el: Element | null | undefined, atTop = false): Pt => {
      const box = layer.getBoundingClientRect();
      const r = el?.getBoundingClientRect();
      if (!r) return { x: box.width / 2, y: box.height / 2 };
      return { x: r.left + r.width / 2 - box.left, y: (atTop ? r.top + 14 : r.top + r.height / 2) - box.top };
    };
    const dot = (i: number) => spot(widget?.querySelector(`[data-dot="${i}"]`));
    const card = (i: number) => spot(cardRefs.current[i], true);
    const ends = (k: number): [Pt, Pt] => (k === 0 ? [dot(0), card(0)] : k === 3 ? [card(2), dot(2)] : [card(k - 1), card(k)]);
    const park = (v: string) => widget?.setAttribute("data-park", v);

    const frame = (now: number) => {
      elapsed.current = (elapsed.current + Math.min(50, now - last)) % TOTAL;
      last = now;
      const e = elapsed.current;
      const k = STARTS.findIndex((s, i) => e >= s && e < s + (FLIGHTS[i] ?? 0));
      if (k >= 0) {
        if (k !== flight) {
          flight = k;
          const [a, b] = ends(k);
          path = bezier(a, b, 56);
        }
        const u = (e - (STARTS[k] ?? 0)) / (FLIGHTS[k] ?? 1);
        const p = path ? path(ease(u)) : { x: 0, y: 0, angle: 0 };
        /* small like the widget's plane at take-off and landing, full size in the air */
        const s = k === 0 ? 0.45 + 0.55 * Math.min(1, u / 0.35) : k === 3 ? 0.45 + 0.55 * Math.min(1, (1 - u) / 0.35) : 1;
        const flip = Math.abs(p.angle) > 90 ? -1 : 1;
        plane.style.opacity = "1";
        plane.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) rotate(${p.angle.toFixed(1)}deg) scale(${s.toFixed(3)}, ${(s * flip).toFixed(3)})`;
        park("");
      } else {
        flight = -1;
        plane.style.opacity = "0";
        park(e >= LAND && e < LAND + WAIT_END ? "2" : "0");
      }
      CARD_WINDOWS.forEach(([from, to], i) => cardRefs.current[i]?.toggleAttribute("data-show", e >= from && e < to));
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    const onResize = () => (flight = -1);
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
  }, [running, scope]);

  return (
    <div ref={layerRef} className={styles.layer} aria-hidden="true">
      {([0, 1, 2] as CityIndex[]).map((i) => (
        <div
          key={i}
          ref={(el) => {
            cardRefs.current[i] = el;
          }}
          className={styles.card}
          data-side={SIDES[i]}
          style={{ "--tilt": `${TILT[i]}deg` } as CSSVars}
        >
          <Landmark city={i} className={styles.picture} />
          <span className={styles.city}>{t.education.cities[i]}</span>
        </div>
      ))}
      <div ref={planeRef} className={styles.plane}>
        <svg viewBox="-10 -10 20 20">
          <path d={PLANE_PATH} />
        </svg>
      </div>
    </div>
  );
}
