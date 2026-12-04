import { useEffect, useRef, type RefObject } from "react";
import type { CityIndex } from "../content";
import { usePrefs } from "../hooks/usePrefs";
import { cx, type CSSVars } from "../lib/css";
import { Landmark } from "./Landmarks";
import { PLANE_PATH } from "./Route";
import styles from "./Tour.module.css";

type Pt = { x: number; y: number };

/*
 * The loop, in ms. A Mac mouse clicks the plane parked in the widget and it takes off. It flies a
 * curve to the middle of each postcard, stops there for a second, then goes on, leaving a dotted
 * trail that fades behind it like on an airliner's flight map. On the way the mouse right-clicks
 * it and picks "Paris" in a menu. After landing in Nagoya the mouse clicks it to show the route,
 * then drags it back to Bucharest, and the loop starts again.
 */
const TAKEOFF = 1800;
/* time in the air for each leg: widget → Bucharest → Paris → Nagoya → widget */
const LEGS = [3600, 3800, 4000, 3400];
/* stop over each postcard */
const DWELL = 1000;
const PLAN = (() => {
  let t = TAKEOFF;
  return LEGS.map((dur, i) => {
    const leg = { from: t, to: t + dur };
    t += dur + (i < LEGS.length - 1 ? DWELL : 0);
    return leg;
  });
})();
const LAND = PLAN[PLAN.length - 1]!.to;
/* the right-click happens in the middle of the Bucharest → Paris leg */
const MENU_AT = PLAN[1]!.from + 800;
const TIP_AT = LAND + 300;
const DRAG_AT = LAND + 3400;
const TOTAL = DRAG_AT + 3600;
/* postcards: Bucharest top left, Paris top right (a little lower), Nagoya bottom left */
const SPOTS = ["tl", "tr", "bl"] as const;
const TILT = [-4, 3, 3];
const MENU_ROW = 26;
/* the trail: pieces of what was flown in the last 2.6 s, each one fainter than the one before */
const TRAIL_PIECES = 10;
const TRAIL_STEP = 260;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (u: number) => {
  const v = clamp(u);
  return v * v * (3 - 2 * v);
};
/* each leg starts and ends at rest: gentle acceleration and braking, steady speed in between */
const ACC = 0.28;
const VMAX = 1 / (1 - ACC);
const travel = (u: number) => {
  const v = clamp(u);
  return v < ACC ? (VMAX * v * v) / (2 * ACC) : v > 1 - ACC ? 1 - (VMAX * (1 - v) * (1 - v)) / (2 * ACC) : VMAX * (v - ACC / 2);
};
const lerp = (a: Pt, b: Pt, u: number): Pt => ({ x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u });

/**
 * The flight: one strong curve per leg, bending towards the middle of the screen, kept inside the
 * screen. Sampled so the plane moves at an even speed and the trail can be drawn behind it.
 */
function buildFlight(points: Pt[], size: { w: number; h: number }) {
  const xs: number[] = [];
  const ys: number[] = [];
  const STEPS = 120;
  const keep = (p: Pt): Pt => ({ x: clamp(p.x, 40, size.w - 40), y: clamp(p.y, 70, size.h - 110) });
  for (let i = 0; i < points.length - 1; i++) {
    const p1 = points[i]!;
    const p2 = points[i + 1]!;
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const chord = Math.hypot(dx, dy) || 1;
    let nx = -dy / chord;
    let ny = dx / chord;
    /* bend towards the middle of the screen, or upwards when the leg already crosses it */
    const mid = { x: (p1.x + p2.x) / 2 - size.w / 2, y: (p1.y + p2.y) / 2 - size.h / 2 };
    const side = mid.x * nx + mid.y * ny;
    if (Math.abs(side) < chord * 0.08 ? ny > 0 : side > 0) ((nx = -nx), (ny = -ny));
    const bow = chord * 0.38;
    const c1 = keep({ x: p1.x + dx / 3 + nx * bow, y: p1.y + dy / 3 + ny * bow });
    const c2 = keep({ x: p1.x + (dx * 2) / 3 + nx * bow, y: p1.y + (dy * 2) / 3 + ny * bow });
    for (let s = i === 0 ? 0 : 1; s <= STEPS; s++) {
      const u = s / STEPS;
      const v = 1 - u;
      xs.push(v * v * v * p1.x + 3 * v * v * u * c1.x + 3 * v * u * u * c2.x + u * u * u * p2.x);
      ys.push(v * v * v * p1.y + 3 * v * v * u * c1.y + 3 * v * u * u * c2.y + u * u * u * p2.y);
    }
  }
  const len = [0];
  for (let i = 1; i < xs.length; i++) len.push(len[i - 1]! + Math.hypot(xs[i]! - xs[i - 1]!, ys[i]! - ys[i - 1]!));
  const total = len[len.length - 1] ?? 1;
  /* distance along the flight at the start of each leg, and at the end */
  const bounds = points.map((_, k) => len[k * STEPS] ?? total);
  const index = (d: number) => {
    let lo = 0;
    let hi = len.length - 1;
    while (lo < hi - 1) {
      const mid = (lo + hi) >> 1;
      if (len[mid]! < d) lo = mid;
      else hi = mid;
    }
    return { lo, hi, u: clamp((d - len[lo]!) / (len[hi]! - len[lo]! || 1)) };
  };
  const at = (d: number) => {
    const { lo, hi, u } = index(d);
    const a = Math.max(0, lo - 3);
    const b = Math.min(xs.length - 1, hi + 3);
    return {
      x: xs[lo]! + (xs[hi]! - xs[lo]!) * u,
      y: ys[lo]! + (ys[hi]! - ys[lo]!) * u,
      angle: (Math.atan2(ys[b]! - ys[a]!, xs[b]! - xs[a]!) * 180) / Math.PI,
    };
  };
  /* the flown part between two distances, as an SVG path */
  const piece = (d0: number, d1: number) => {
    const a = at(d0);
    const b = at(d1);
    let out = `M${a.x.toFixed(1)} ${a.y.toFixed(1)}`;
    for (let i = index(d0).hi; i <= index(d1).lo; i++) out += `L${xs[i]!.toFixed(1)} ${ys[i]!.toFixed(1)}`;
    return `${out}L${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
  };
  /* where the plane is at a time of the loop; "stay" is the time spent so far at a postcard */
  const when = (e: number) => {
    for (let i = 0; i < PLAN.length; i++) {
      const leg = PLAN[i]!;
      if (e < leg.from) return { d: bounds[i]!, stay: i > 0 ? e - PLAN[i - 1]!.to : -1 };
      if (e <= leg.to) return { d: bounds[i]! + travel((e - leg.from) / (leg.to - leg.from)) * (bounds[i + 1]! - bounds[i]!), stay: -1 };
    }
    return { d: total, stay: -1 };
  };
  return { total, at, piece, when };
}

interface Props {
  /** The lock screen section */
  scope: RefObject<HTMLElement>;
  /** Plays only while on screen, not paused and without "reduce motion" */
  running: boolean;
}

/** How much of a frame's travel becomes blur, and the most blur allowed (px) */
const BLUR_K = 0.32;
const BLUR_MAX = 7;

/**
 * The plane of the "Route" widget goes on a tour of the lock screen, helped by a Mac mouse, in a
 * loop. The plane, mouse and labels move with transform and opacity; the trail is an SVG drawing.
 * Everything stops where it is when paused or off screen.
 */
export function Tour({ scope, running }: Props) {
  const { t } = usePrefs();
  const layerRef = useRef<HTMLDivElement>(null);
  const planeRef = useRef<HTMLDivElement>(null);
  const trailRef = useRef<SVGGElement>(null);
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
    const pieces = Array.from(trail.children) as SVGPathElement[];
    let raf = 0;
    let last = performance.now();
    let flight: ReturnType<typeof buildFlight> | null = null;
    let angle = -60;
    /* where the mouse right-clicked the plane: the menu opens there */
    let menuAt: Pt | null = null;
    /* motion blur: where the plane and the mouse were on the previous frame */
    const planeBlur = plane.querySelector("feGaussianBlur");
    const mouseBlur = mouse.querySelector("feGaussianBlur");
    let planeNow: { p: Pt; angle: number; scale: number } | null = null;
    let mouseNow: Pt | null = null;
    let planeLast: Pt | null = null;
    let mouseLast: Pt | null = null;
    /**
     * Smears an arrow or the plane along its direction of travel, in proportion to its speed this
     * frame (an SVG blur, set every frame). The blur is drawn inside the element, which is rotated
     * and scaled, so the speed is turned into the element's own axes and units first.
     */
    const blur = (fe: SVGFEGaussianBlurElement | null, now: Pt | null, before: Pt | null, frames: number, rot: number, unitPx: number) => {
      if (!fe) return;
      if (!now || !before) return fe.setAttribute("stdDeviation", "0 0");
      const vx = (now.x - before.x) / frames;
      const vy = (now.y - before.y) / frames;
      /* a jump between two scenes is not a movement */
      if (Math.hypot(vx, vy) > 90) return fe.setAttribute("stdDeviation", "0 0");
      const a = (-rot * Math.PI) / 180;
      const lx = vx * Math.cos(a) - vy * Math.sin(a);
      const ly = vx * Math.sin(a) + vy * Math.cos(a);
      const sd = (v: number) => (Math.min(BLUR_MAX, Math.abs(v) * BLUR_K) / unitPx).toFixed(2);
      fe.setAttribute("stdDeviation", `${sd(lx)} ${sd(ly)}`);
    };

    const box = () => layer.getBoundingClientRect();
    const center = (el: Element | null | undefined): Pt => {
      const b = box();
      const r = el?.getBoundingClientRect();
      if (!r) return { x: b.width / 2, y: b.height / 2 };
      return { x: r.left + r.width / 2 - b.left, y: r.top + r.height / 2 - b.top };
    };
    const parked = (i: 0 | 2) => center(map?.querySelector(`[data-at="${i}"]`));
    const rest = (p: Pt): Pt => {
      const b = box();
      return { x: Math.min(b.width - 30, p.x + 130), y: Math.min(b.height - 40, p.y + 110) };
    };
    const park = (v: string) => map?.setAttribute("data-park", v);
    const place = (el: HTMLElement, p: Pt, opacity: number, extra = "") => {
      if (el === mouse) mouseNow = p;
      if (el === plane) {
        const rot = /rotate\((-?[\d.]+)deg\)/.exec(extra);
        const sc = /scale\(([\d.]+)\)/.exec(extra);
        planeNow = { p, angle: rot ? Number(rot[1]) : 0, scale: sc ? Number(sc[1]) : 1 };
      }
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
      planeNow = null;
      mouseNow = null;
      ripple.style.opacity = "0";

      /* --- the plane --- */
      if (e >= TAKEOFF && !flight) {
        const b = box();
        /* from the widget to the middle of each postcard, and back to the widget */
        const cards = [0, 1, 2].map((i) => center(cardRefs.current[i]));
        flight = buildFlight([parked(0), ...cards, parked(2)], { w: b.width, h: b.height });
      }
      if (e < TAKEOFF) flight = null;
      if (flight && e < LAND) {
        const { d, stay } = flight.when(e);
        const p = flight.at(d);
        /* the nose turns smoothly; during a stop it turns towards the next postcard */
        const target = stay > DWELL * 0.4 ? flight.at(d + 40).angle : p.angle;
        const diff = ((((target - angle) % 360) + 540) % 360) - 180;
        angle += diff * Math.min(1, dt / 200);
        /* small like the widget's plane at take-off and landing, full size in the air */
        const s = 0.42 + 0.58 * smooth(Math.min(d, flight.total - d) / 260);
        place(plane, p, 1, ` rotate(${angle.toFixed(1)}deg) scale(${s.toFixed(3)})`);
        planeAt = p;
        park("");
      } else {
        angle = -60;
        plane.style.opacity = "0";
        park(e < TAKEOFF || e >= DRAG_AT + 2400 ? "0" : e < DRAG_AT + 1000 ? "2" : "");
      }
      /* a postcard shows a little before the plane arrives and goes a little after it leaves */
      PLAN.slice(0, 3).forEach((leg, i) => {
        const leave = PLAN[i + 1]!.from;
        cardRefs.current[i]?.toggleAttribute("data-show", e > leg.to - 1300 && e < leave + 1100);
      });
      /* the trail: what was flown in the last moments, fading out piece by piece */
      pieces.forEach((path, j) => {
        if (!flight) return path.setAttribute("d", "");
        const d1 = Math.max(0, flight.when(e - j * TRAIL_STEP).d - 22);
        const d0 = Math.max(0, flight.when(e - (j + 1) * TRAIL_STEP).d - 22);
        if (d1 - d0 < 0.5) return path.setAttribute("d", "");
        path.setAttribute("d", flight.piece(d0, d1));
        /* keeps the dots evenly spaced from one piece to the next */
        path.style.strokeDashoffset = (d0 % 8).toFixed(2);
        path.style.opacity = (1 - j / TRAIL_PIECES).toFixed(3);
      });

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
      /* motion blur for this frame (the plane's drawing is 20 units for 44 px, the arrow's 24 for 26 px) */
      const frames = Math.max(1, dt) / (1000 / 60);
      const pn = planeNow as { p: Pt; angle: number; scale: number } | null;
      blur(planeBlur, pn?.p ?? null, planeLast, frames, pn?.angle ?? 0, (44 / 20) * (pn?.scale ?? 1));
      blur(mouseBlur, mouseOn ? mouseNow : null, mouseLast, frames, 0, 26 / 24);
      planeLast = pn?.p ?? null;
      mouseLast = mouseOn ? mouseNow : null;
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
      {/* the flown part of the route, dotted and fading, like an airliner's flight map */}
      <svg className={styles.trailLayer}>
        <g ref={trailRef}>
          {Array.from({ length: TRAIL_PIECES }, (_, j) => (
            <path key={j} className={styles.trail} />
          ))}
        </g>
      </svg>
      <div ref={planeRef} className={styles.plane}>
        <svg viewBox="-10 -10 20 20">
          {/* motion blur, set every frame from the plane's speed */}
          <filter id="tour-plane-blur" x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur stdDeviation="0 0" />
          </filter>
          <path d={PLANE_PATH} filter="url(#tour-plane-blur)" />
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
          <filter id="tour-mouse-blur" x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur stdDeviation="0 0" />
          </filter>
          <path filter="url(#tour-mouse-blur)" d="M5 2.5 V19.5 L9.3 15.4 L12.2 21.8 L15.1 20.5 L12.3 14.3 H18.2 Z" fill="#111" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  );
}
