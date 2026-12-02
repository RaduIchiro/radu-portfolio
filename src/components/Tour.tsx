import { useEffect, useRef, type RefObject } from "react";
import type { CityIndex } from "../content";
import { usePrefs } from "../hooks/usePrefs";
import { cx, type CSSVars } from "../lib/css";
import { Landmark } from "./Landmarks";
import { PLANE_PATH } from "./Route";
import styles from "./Tour.module.css";

type Pt = { x: number; y: number };

/*
 * The loop, in ms. A Mac mouse clicks the plane parked in the widget and it takes off. It flies an
 * arc to each postcard, leaving a dotted trail like an airliner's flight map. On the way the mouse
 * right-clicks it and picks "Paris" in a menu. After landing in Nagoya the mouse clicks it to show
 * the route, then drags it back to Bucharest, and the loop starts again.
 */
const TAKEOFF = 1800;
const FLIGHT = 16000;
const LAND = TAKEOFF + FLIGHT;
const MENU_AT = TAKEOFF + FLIGHT * 0.24;
const TIP_AT = LAND + 300;
const DRAG_AT = LAND + 3400;
const TOTAL = DRAG_AT + 3600;
/* postcards: Bucharest top left, Paris top right (a little lower), Nagoya bottom left */
const SPOTS = ["tl", "tr", "bl"] as const;
const TILT = [-4, 3, 3];
const MENU_ROW = 26;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (u: number) => {
  const v = clamp(u);
  return v * v * (3 - 2 * v);
};
/* speed profile: gentle acceleration and braking (14 % each), steady speed in between */
const ACC = 0.14;
const VMAX = 1 / (1 - ACC);
const travel = (u: number) => (u < ACC ? (VMAX * u * u) / (2 * ACC) : u > 1 - ACC ? 1 - (VMAX * (1 - u) * (1 - u)) / (2 * ACC) : VMAX * (u - ACC / 2));
const lerp = (a: Pt, b: Pt, u: number): Pt => ({ x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u });

/**
 * The flight: one arc per leg, bowing upwards like a route on a flight map, joined smoothly at each
 * stop. Sampled so the plane moves at an even speed and the trail can be drawn behind it.
 */
function buildFlight(points: Pt[]) {
  const first = points[0] ?? { x: 0, y: 0 };
  const last = points[points.length - 1] ?? first;
  const ext = [{ x: first.x + 30, y: first.y + 240 }, ...points, { x: last.x + 30, y: last.y + 200 }];
  const xs: number[] = [];
  const ys: number[] = [];
  const STEPS = 100;
  for (let i = 1; i < ext.length - 2; i++) {
    const p0 = ext[i - 1]!,
      p1 = ext[i]!,
      p2 = ext[i + 1]!,
      p3 = ext[i + 2]!;
    const dx = p2.x - p1.x,
      dy = p2.y - p1.y;
    const chord = Math.hypot(dx, dy) || 1;
    /* the arc bows towards the top of the screen */
    let nx = -dy / chord,
      ny = dx / chord;
    if (ny > 0) ((nx = -nx), (ny = -ny));
    const bow = Math.min(chord * 0.14, 80);
    const c1 = { x: p1.x + (p2.x - p0.x) / 9 + nx * bow, y: p1.y + (p2.y - p0.y) / 9 + ny * bow };
    const c2 = { x: p2.x - (p3.x - p1.x) / 9 + nx * bow, y: p2.y - (p3.y - p1.y) / 9 + ny * bow };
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
  /* distance along the flight at each postcard stop */
  const stops = points.slice(1, -1).map((_, k) => len[(k + 1) * STEPS] ?? 0);
  const index = (d: number) => {
    let lo = 0,
      hi = len.length - 1;
    while (lo < hi - 1) {
      const mid = (lo + hi) >> 1;
      if (len[mid]! < d) lo = mid;
      else hi = mid;
    }
    return { lo, hi, u: (d - len[lo]!) / (len[hi]! - len[lo]! || 1) };
  };
  const at = (d: number) => {
    const { lo, hi, u } = index(d);
    const a = Math.max(0, lo - 4),
      b = Math.min(xs.length - 1, hi + 4);
    return {
      x: xs[lo]! + (xs[hi]! - xs[lo]!) * u,
      y: ys[lo]! + (ys[hi]! - ys[lo]!) * u,
      angle: (Math.atan2(ys[b]! - ys[a]!, xs[b]! - xs[a]!) * 180) / Math.PI,
    };
  };
  /* the part already flown, as an SVG path, ending just behind the plane */
  const trail = (d: number) => {
    const end = Math.max(0, d - 22);
    const { lo } = index(end);
    let out = `M${xs[0]!.toFixed(1)} ${ys[0]!.toFixed(1)}`;
    for (let i = 2; i <= lo; i += 2) out += `L${xs[i]!.toFixed(1)} ${ys[i]!.toFixed(1)}`;
    const p = at(end);
    return `${out}L${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
  };
  return { total, stops, at, trail };
}

interface Props {
  /** The lock screen section */
  scope: RefObject<HTMLElement>;
  /** Plays only while on screen, not paused and without "reduce motion" */
  running: boolean;
}

/**
 * The plane of the "Route" widget goes on a tour of the lock screen, helped by a Mac mouse, in a
 * loop. The plane, mouse and labels move with transform and opacity; the trail is an SVG drawing.
 * Everything stops where it is when paused or off screen.
 */
export function Tour({ scope, running }: Props) {
  const { t } = usePrefs();
  const layerRef = useRef<HTMLDivElement>(null);
  const planeRef = useRef<HTMLDivElement>(null);
  const trailRef = useRef<SVGPathElement>(null);
  const mouseRef = useRef<HTMLDivElement>(null);
  const rippleRef = useRef<HTMLDivElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const elapsed = useRef(0);

  useEffect(() => {
    const layer = layerRef.current;
    const plane = planeRef.current;
    const trail = trailRef.current;
    const mouse = mouseRef.current;
    const ripple = rippleRef.current;
    const tip = tipRef.current;
    const menu = menuRef.current;
    const root = scope.current;
    if (!running || !layer || !plane || !trail || !mouse || !ripple || !tip || !menu || !root) return;
    const map = root.querySelector<SVGSVGElement>("[data-route-map]");
    let raf = 0;
    let last = performance.now();
    let flight: ReturnType<typeof buildFlight> | null = null;
    let angle = -60;
    /* where the mouse right-clicked the plane: the menu opens there */
    let menuAt: Pt | null = null;

    const box = () => layer.getBoundingClientRect();
    const center = (el: Element | null | undefined): Pt => {
      const b = box();
      const r = el?.getBoundingClientRect();
      if (!r) return { x: b.width / 2, y: b.height / 2 };
      return { x: r.left + r.width / 2 - b.left, y: r.top + r.height / 2 - b.top };
    };
    /* the plane passes beside each postcard, on the side facing the middle of the screen */
    const beside = (i: number): Pt => {
      const b = box();
      const r = cardRefs.current[i]?.getBoundingClientRect();
      if (!r) return { x: b.width / 2, y: b.height / 2 };
      const left = SPOTS[i] !== "tr";
      return { x: (left ? r.right + 46 : r.left - 46) - b.left, y: r.top + r.height * 0.4 - b.top };
    };
    const parked = (i: 0 | 2) => center(map?.querySelector(`[data-at="${i}"]`));
    const rest = (p: Pt): Pt => {
      const b = box();
      return { x: Math.min(b.width - 30, p.x + 130), y: Math.min(b.height - 40, p.y + 110) };
    };
    const park = (v: string) => map?.setAttribute("data-park", v);
    const place = (el: HTMLElement, p: Pt, opacity: number, extra = "") => {
      el.style.opacity = opacity.toFixed(3);
      el.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)${extra}`;
    };
    const click = (at: Pt, k: number) => {
      const r = clamp(k / 550);
      ripple.style.opacity = r > 0 && r < 1 ? String(1 - r) : "0";
      ripple.style.transform = `translate(${at.x.toFixed(1)}px, ${at.y.toFixed(1)}px) scale(${(0.4 + r * 1.3).toFixed(3)})`;
    };
    const fadeIO = (k: number, len: number) => Math.min(smooth(k / 300), 1 - smooth((k - len + 400) / 400));
    const pressed = (k: number, at: number) => (k > at && k < at + 160 ? " scale(0.82)" : "");

    const frame = (now: number) => {
      const dt = Math.min(50, now - last);
      last = now;
      elapsed.current = (elapsed.current + dt) % TOTAL;
      const e = elapsed.current;
      let mouseOn = false;
      let planeAt: Pt | null = null;
      ripple.style.opacity = "0";

      /* --- the plane --- */
      if (e >= TAKEOFF && e < LAND) {
        if (!flight) flight = buildFlight([parked(0), beside(0), beside(1), beside(2), parked(2)]);
        const d = travel((e - TAKEOFF) / FLIGHT) * flight.total;
        const p = flight.at(d);
        /* the nose turns smoothly instead of snapping to the curve */
        const diff = ((((p.angle - angle) % 360) + 540) % 360) - 180;
        angle += diff * Math.min(1, dt / 160);
        /* small like the widget's plane at take-off and landing, full size in the air */
        const s = 0.42 + 0.58 * smooth(Math.min(d, flight.total - d) / 260);
        place(plane, p, 1, ` rotate(${angle.toFixed(1)}deg) scale(${s.toFixed(3)})`);
        planeAt = p;
        trail.setAttribute("d", flight.trail(d));
        trail.style.opacity = "1";
        /* a postcard shows as the plane comes near it, and goes when it is half-way to the next one */
        const { stops, total } = flight;
        stops.forEach((stop, i) => {
          const prev = stops[i - 1] ?? 0;
          const next = stops[i + 1] ?? total;
          const from = stop - Math.min(420, (stop - prev) / 2);
          const to = i === stops.length - 1 ? stop + (total - stop) * 0.6 : (stop + next) / 2;
          cardRefs.current[i]?.toggleAttribute("data-show", d > from && d < to);
        });
        park("");
      } else {
        angle = -60;
        plane.style.opacity = "0";
        cardRefs.current.forEach((c) => c?.removeAttribute("data-show"));
        /* the trail stays until the mouse picks the plane up, then fades */
        const fade = e >= LAND ? 1 - smooth((e - DRAG_AT - 900) / 700) : 0;
        trail.style.opacity = fade.toFixed(3);
        if (e < TAKEOFF) flight = null;
        park(e < TAKEOFF || e >= DRAG_AT + 2400 ? "0" : e < DRAG_AT + 1000 ? "2" : "");
      }

      /* --- 1. the mouse clicks the parked plane: take-off --- */
      let k = e - 300;
      if (k >= 0 && k < 2600) {
        const target = parked(0);
        const p = lerp(lerp(rest(target), target, smooth(k / 1000)), rest(target), smooth((k - 1700) / 800));
        place(mouse, p, fadeIO(k, 2600), pressed(k, 1100));
        click(target, k - 1150);
        mouseOn = true;
      }

      /* --- 2. in flight, the mouse right-clicks the plane and picks "Paris" in the menu --- */
      k = e - MENU_AT;
      if (k >= 0 && k < 3400 && planeAt) {
        const start = { x: planeAt.x + 160, y: planeAt.y + 140 };
        if (k < 1000) menuAt = null;
        const target = menuAt ?? { x: planeAt.x + 4, y: planeAt.y + 4 };
        if (k >= 1000 && !menuAt) menuAt = target;
        const item = { x: target.x + 70, y: target.y + 6 + MENU_ROW * 1.5 };
        let p = lerp(start, target, smooth(k / 1000));
        if (k > 1250) p = lerp(target, item, smooth((k - 1250) / 550));
        if (k > 2200) p = lerp(item, { x: item.x + 120, y: item.y + 140 }, smooth((k - 2200) / 900));
        place(mouse, p, fadeIO(k, 3400), pressed(k, 1000) || pressed(k, 1900));
        mouseOn = true;
        if (menuAt) {
          const open = k > 1050 && k < 2050 ? 1 : 0;
          place(menu, menuAt, open, open ? "" : " scale(0.96)");
          menu.toggleAttribute("data-hover", k > 1700);
        }
      } else {
        menu.style.opacity = "0";
      }

      /* --- 3. after landing, a click shows the route in a tooltip --- */
      k = e - TIP_AT;
      const p2 = parked(2);
      if (k >= 0 && k < 2600) {
        const p = lerp(lerp(rest(p2), p2, smooth(k / 1000)), rest(p2), smooth((k - 1700) / 800));
        place(mouse, p, fadeIO(k, 2600), pressed(k, 1100));
        click(p2, k - 1150);
        mouseOn = true;
      }
      const tipK = k - 1200;
      const tipOn = tipK > 0 && tipK < 2300 ? Math.min(smooth(tipK / 250), 1 - smooth((tipK - 2000) / 300)) : 0;
      place(tip, { x: p2.x, y: p2.y - 18 - 6 * (1 - tipOn) }, tipOn, " translate(-50%, -100%)");

      /* --- 4. the mouse drags the plane back to Bucharest to start again --- */
      k = e - DRAG_AT;
      if (k >= 0 && k < 3600) {
        const p0 = parked(0);
        let p = lerp(rest(p2), p2, smooth(k / 900));
        if (k > 1000) p = lerp(p2, p0, smooth((k - 1000) / 1300));
        if (k > 2500) p = lerp(p0, rest(p0), smooth((k - 2500) / 800));
        place(mouse, p, fadeIO(k, 3600), k > 950 && k < 2400 ? " scale(0.9)" : "");
        mouseOn = true;
        if (k > 1000 && k < 2400) {
          /* the plane hangs under the pointer while it is carried */
          place(plane, { x: p.x - 3, y: p.y - 2 }, 1, " rotate(180deg) scale(0.5)");
        }
        click(p0, k - 2400);
      }
      if (!mouseOn) mouse.style.opacity = "0";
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
      {/* the flown part of the route, dotted, like an airliner's flight map */}
      <svg className={styles.trailLayer}>
        <path ref={trailRef} className={styles.trail} />
      </svg>
      <div ref={planeRef} className={styles.plane}>
        <svg viewBox="-10 -10 20 20">
          <path d={PLANE_PATH} />
        </svg>
      </div>
      <div ref={tipRef} className={styles.tip}>
        {t.education.cities.join(" → ")}
      </div>
      {/* right-click menu on the plane: the three cities, Paris gets picked */}
      <div ref={menuRef} className={styles.menu}>
        {t.education.cities.map((c, i) => (
          <span key={c} className={cx(styles.item, i === 1 && styles.pick)}>
            {c}
          </span>
        ))}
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
