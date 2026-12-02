import { useEffect, useRef, type RefObject } from "react";
import type { CityIndex } from "../content";
import { usePrefs } from "../hooks/usePrefs";
import type { CSSVars } from "../lib/css";
import { Landmark } from "./Landmarks";
import { PLANE_PATH } from "./Route";
import styles from "./Tour.module.css";

type Pt = { x: number; y: number };

/* the loop, in ms. A Mac mouse clicks the plane parked in the widget, it takes off, flies one smooth
   curve past the three postcards, lands in Nagoya, and the mouse clicks it again to show the route. */
const TAKEOFF = 1800;
const FLIGHT = 15000;
const LAND = TAKEOFF + FLIGHT;
const TOTAL = LAND + 4800;
/* postcards: Bucharest top left, Paris top right (a little lower), Nagoya bottom right */
const SPOTS = ["tl", "tr", "br"] as const;
const TILT = [-4, 3, -3];

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (u: number) => {
  const v = clamp(u);
  return v * v * (3 - 2 * v);
};
/* speed profile: gentle acceleration and braking (15 % each), steady speed in between */
const ACC = 0.15;
const VMAX = 1 / (1 - ACC);
const travel = (u: number) => (u < ACC ? (VMAX * u * u) / (2 * ACC) : u > 1 - ACC ? 1 - (VMAX * (1 - u) * (1 - u)) / (2 * ACC) : VMAX * (u - ACC / 2));
const lerp = (a: Pt, b: Pt, u: number): Pt => ({ x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u });

/**
 * One smooth curve through all the stops (Catmull-Rom), sampled so the plane can move at an even
 * speed. It leaves the widget climbing and lands in it descending.
 */
function buildFlight(points: Pt[]) {
  const first = points[0] ?? { x: 0, y: 0 };
  const last = points[points.length - 1] ?? first;
  const ext = [{ x: first.x + 40, y: first.y + 260 }, ...points, { x: last.x + 40, y: last.y + 200 }];
  const xs: number[] = [];
  const ys: number[] = [];
  const STEPS = 90;
  for (let i = 1; i < ext.length - 2; i++) {
    const p0 = ext[i - 1]!,
      p1 = ext[i]!,
      p2 = ext[i + 1]!,
      p3 = ext[i + 2]!;
    const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 };
    const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
    for (let s = i === 1 ? 0 : 1; s <= STEPS; s++) {
      const u = s / STEPS,
        v = 1 - u;
      xs.push(v * v * v * p1.x + 3 * v * v * u * c1.x + 3 * v * u * u * c2.x + u * u * u * p2.x);
      ys.push(v * v * v * p1.y + 3 * v * v * u * c1.y + 3 * v * u * u * c2.y + u * u * u * p2.y);
    }
  }
  const len = [0];
  for (let i = 1; i < xs.length; i++) len.push(len[i - 1]! + Math.hypot(xs[i]! - xs[i - 1]!, ys[i]! - ys[i - 1]!));
  const total = len[len.length - 1] ?? 1;
  /* distance along the curve at each postcard stop */
  const stops = points.slice(1, -1).map((_, k) => len[(k + 1) * STEPS] ?? 0);
  const at = (d: number) => {
    let lo = 0,
      hi = len.length - 1;
    while (lo < hi - 1) {
      const mid = (lo + hi) >> 1;
      if (len[mid]! < d) lo = mid;
      else hi = mid;
    }
    const seg = len[hi]! - len[lo]! || 1;
    const u = (d - len[lo]!) / seg;
    const a = Math.max(0, lo - 4),
      b = Math.min(xs.length - 1, hi + 4);
    return {
      x: xs[lo]! + (xs[hi]! - xs[lo]!) * u,
      y: ys[lo]! + (ys[hi]! - ys[lo]!) * u,
      angle: (Math.atan2(ys[b]! - ys[a]!, xs[b]! - xs[a]!) * 180) / Math.PI,
    };
  };
  return { total, stops, at };
}

interface Props {
  /** The lock screen section */
  scope: RefObject<HTMLElement>;
  /** Plays only while on screen, not paused and without "reduce motion" */
  running: boolean;
}

/**
 * The plane of the "Route" widget goes on a tour of the lock screen, helped by a Mac mouse, in a
 * loop. Everything is moved frame by frame with transform and opacity, and stops where it is when
 * paused or off screen.
 */
export function Tour({ scope, running }: Props) {
  const { t } = usePrefs();
  const layerRef = useRef<HTMLDivElement>(null);
  const planeRef = useRef<HTMLDivElement>(null);
  const mouseRef = useRef<HTMLDivElement>(null);
  const rippleRef = useRef<HTMLDivElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const elapsed = useRef(0);

  useEffect(() => {
    const layer = layerRef.current;
    const plane = planeRef.current;
    const mouse = mouseRef.current;
    const ripple = rippleRef.current;
    const tip = tipRef.current;
    const root = scope.current;
    if (!running || !layer || !plane || !mouse || !ripple || !tip || !root) return;
    const map = root.querySelector<SVGSVGElement>("[data-route-map]");
    let raf = 0;
    let last = performance.now();
    let flight: ReturnType<typeof buildFlight> | null = null;
    let angle = -60;

    const center = (el: Element | null | undefined): Pt => {
      const box = layer.getBoundingClientRect();
      const r = el?.getBoundingClientRect();
      if (!r) return { x: box.width / 2, y: box.height / 2 };
      return { x: r.left + r.width / 2 - box.left, y: r.top + r.height / 2 - box.top };
    };
    /* the plane passes beside each postcard, on the side facing the middle of the screen */
    const beside = (i: number): Pt => {
      const box = layer.getBoundingClientRect();
      const r = cardRefs.current[i]?.getBoundingClientRect();
      if (!r) return { x: box.width / 2, y: box.height / 2 };
      const left = SPOTS[i] === "tl";
      return { x: (left ? r.right + 46 : r.left - 46) - box.left, y: r.top + r.height * (SPOTS[i] === "br" ? 0.2 : 0.45) - box.top };
    };
    const parked = (i: 0 | 2) => center(map?.querySelector(`[data-at="${i}"]`));
    const rest = (p: Pt): Pt => {
      const box = layer.getBoundingClientRect();
      return { x: Math.min(box.width - 30, p.x + 130), y: Math.min(box.height - 40, p.y + 110) };
    };
    const park = (v: string) => map?.setAttribute("data-park", v);
    const show = (el: HTMLElement, p: Pt, opacity: number, extra = "") => {
      el.style.opacity = opacity.toFixed(3);
      el.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)${extra}`;
    };

    /* the mouse: from its resting spot to the plane, a click, then away; `t0` is when it starts */
    const mouseAct = (e: number, t0: number, target: Pt) => {
      const from = rest(target);
      const k = e - t0;
      if (k < 0 || k > 2600) return false;
      const go = smooth(k / 1000);
      const back = smooth((k - 1700) / 800);
      const p = lerp(lerp(from, target, go), from, back);
      const fade = Math.min(smooth(k / 300), 1 - smooth((k - 2200) / 400));
      const press = k > 1100 && k < 1260 ? " scale(0.82)" : "";
      show(mouse, p, fade, press);
      const r = clamp((k - 1150) / 550);
      ripple.style.opacity = r > 0 && r < 1 ? String(1 - r) : "0";
      ripple.style.transform = `translate(${target.x}px, ${target.y}px) scale(${(0.4 + r * 1.3).toFixed(3)})`;
      return true;
    };

    const frame = (now: number) => {
      const dt = Math.min(50, now - last);
      last = now;
      elapsed.current = (elapsed.current + dt) % TOTAL;
      const e = elapsed.current;

      /* the mouse clicks the parked plane before take-off, and again after landing */
      const active = mouseAct(e, 300, parked(0)) || mouseAct(e, LAND + 300, parked(2));
      if (!active) {
        mouse.style.opacity = "0";
        ripple.style.opacity = "0";
      }
      /* after the second click, a tooltip shows the route above the plane */
      const tipK = e - (LAND + 1500);
      const tipOn = tipK > 0 && tipK < 2400 ? Math.min(smooth(tipK / 250), 1 - smooth((tipK - 2100) / 300)) : 0;
      const p2 = parked(2);
      tip.style.opacity = tipOn.toFixed(3);
      tip.style.transform = `translate(${p2.x.toFixed(1)}px, ${(p2.y - 18 - 6 * (1 - tipOn)).toFixed(1)}px) translate(-50%, -100%)`;

      if (e >= TAKEOFF && e < LAND) {
        if (!flight) flight = buildFlight([parked(0), beside(0), beside(1), beside(2), parked(2)]);
        const u = (e - TAKEOFF) / FLIGHT;
        const d = travel(u) * flight.total;
        const p = flight.at(d);
        /* the nose turns smoothly instead of snapping to the curve */
        const diff = ((((p.angle - angle) % 360) + 540) % 360) - 180;
        angle += diff * Math.min(1, dt / 160);
        /* small like the widget's plane at take-off and landing, full size in the air */
        const s = 0.42 + 0.58 * smooth(Math.min(d, flight.total - d) / 260);
        show(plane, p, 1, ` rotate(${angle.toFixed(1)}deg) scale(${s.toFixed(3)})`);
        park("");
        /* a postcard shows as the plane comes near it, and goes when the plane is half-way to the next one */
        const { stops, total } = flight;
        stops.forEach((stop, i) => {
          const prev = stops[i - 1] ?? 0;
          const next = stops[i + 1] ?? total;
          const from = stop - Math.min(420, (stop - prev) / 2);
          const to = i === stops.length - 1 ? total - 60 : (stop + next) / 2;
          cardRefs.current[i]?.toggleAttribute("data-show", d > from && d < to);
        });
      } else {
        flight = null;
        angle = -60;
        plane.style.opacity = "0";
        park(e >= LAND && e < TOTAL - 800 ? "2" : "0");
        cardRefs.current.forEach((c) => c?.removeAttribute("data-show"));
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    const onResize = () => (flight = null);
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
          data-spot={SPOTS[i]}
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
      <div ref={tipRef} className={styles.tip}>
        {t.education.cities.join(" → ")}
      </div>
      <div ref={rippleRef} className={styles.ripple} />
      {/* the Mac mouse pointer: black arrow with a white outline */}
      <div ref={mouseRef} className={styles.mouse}>
        <svg viewBox="0 0 24 24">
          <path d="M5 2.5 V19.5 L9.3 15.4 L12.2 21.8 L15.1 20.5 L12.3 14.3 H18.2 Z" fill="#111" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  );
}
