import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import land from "../data/land.json";
import faceMap from "../data/face.json";
import type { GlobePose } from "../data/globePoses";
import { GLOBE_VIEW, PLACES, ROUTE, type PlaceId } from "../data/places";
import { useGlobeTour } from "../hooks/useGlobeTour";
import { usePrefs } from "../hooks/usePrefs";
import { cx } from "../lib/css";
import { globeBus } from "../lib/globeBus";
import { onTick } from "../lib/ticker";
import type { Mode } from "../lib/globeTour";
import { latLon, norm, RAD, toVec, type V3 } from "../lib/vec";
import styles from "./GlobeBackground.module.css";

/**
 * One Earth for the whole site, drawn as text characters on a single fixed, full-window <canvas>
 * behind the page. The character grid is fixed to the window; the globe moves under it.
 *
 * Where it sits: each section declares a pose (data/globePoses.ts, useSectionPose); scrolling blends
 * from one pose to the next, so the globe never snaps. What it looks at: in the hero a guided tour
 * flies between the cities (lib/globeTour.ts); other sections hold on a place or the overview.
 * Markers are real buttons in a layer above the page, so they stay sharp, readable and clickable.
 *
 * Performance: each character is copied from a pre-drawn atlas, at most 60 frames per second, only
 * the cells inside the globe are visited, and nothing is drawn while the tab is hidden or nothing moves.
 */

const LIGHT: V3 = norm([-0.55, 0.6, 0.58]);
const RAMP = ".:-=+*#%@";
const DOT = "·";
const ALPHAS = [0.3, 0.5, 0.72, 1];
const RED = "#ff4d4d";
const ease3 = (k: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, k)), 3);
const smooth = (k: number) => {
  const x = Math.min(1, Math.max(0, k));
  return x * x * (3 - 2 * x);
};

const LAND = (() => {
  const bin = atob(land.bits);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
})();
const isLand = (lat: number, lon: number) => {
  const r = Math.min(land.h - 1, Math.max(0, Math.floor(90 - lat)));
  const c = (((Math.floor(lon + 180) % land.w) + land.w) % land.w) | 0;
  const i = r * land.w + c;
  return ((LAND[i >> 3] ?? 0) >> (i & 7)) & 1;
};

/* Radu's portrait (data/face.json, made from a photo): brightness, then a mask of the head and collar */
const FACE_N = faceMap.n;
const FACE = (() => {
  const bin = atob(faceMap.bits);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
})();
/* a fixed random number per character cell, and one that changes 16 times a second for the scramble */
/* the portrait, read between its pixels (bilinear), so the slow zoom glides instead of stepping */
const faceAt = (x: number, y: number, plane: number) => {
  const fx = Math.min(FACE_N - 1.001, Math.max(0, x));
  const fy = Math.min(FACE_N - 1.001, Math.max(0, y));
  const x0 = fx | 0;
  const y0 = fy | 0;
  const tx = fx - x0;
  const ty = fy - y0;
  const o = plane * FACE_N * FACE_N + y0 * FACE_N + x0;
  const a = FACE[o]! + (FACE[o + 1]! - FACE[o]!) * tx;
  const b = FACE[o + FACE_N]! + (FACE[o + FACE_N + 1]! - FACE[o + FACE_N]!) * tx;
  return (a + (b - a) * ty) / 255;
};
const TAU = Math.PI * 2;
const hash = (a: number, b: number, c = 0) => {
  const x = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453;
  return x - Math.floor(x);
};

function arcPoints(a: V3, b: V3, n = 72): V3[] {
  const d = Math.acos(Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
  const s = Math.sin(d) || 1;
  const lift = 0.04 + 0.16 * (d / Math.PI);
  const out: V3[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const wa = Math.sin((1 - t) * d) / s;
    const wb = Math.sin(t * d) / s;
    const r = 1 + lift * Math.sin(Math.PI * t);
    out.push([(wa * a[0] + wb * b[0]) * r, (wa * a[1] + wb * b[1]) * r, (wa * a[2] + wb * b[2]) * r]);
  }
  return out;
}

function toView(w: V3, lat: number, lon: number): V3 {
  const cl = Math.cos(lon * RAD);
  const sl = Math.sin(lon * RAD);
  const cp = Math.cos(lat * RAD);
  const sp = Math.sin(lat * RAD);
  const x = w[0] * cl - w[2] * sl;
  const z1 = w[0] * sl + w[2] * cl;
  return [x, w[1] * cp - z1 * sp, w[1] * sp + z1 * cp];
}

function useClock(lang: string) {
  const read = () =>
    PLACES.map((p) => new Intl.DateTimeFormat(lang === "fr" ? "fr-FR" : "en-GB", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: p.timeZone }).format(new Date()));
  const [times, setTimes] = useState(read);
  useEffect(() => {
    setTimes(read());
    const id = window.setInterval(() => setTimes(read()), 15000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);
  return times;
}

const placeIndex = (id: PlaceId) => PLACES.findIndex((p) => p.id === id);
const ROUTE_IDX = ROUTE.map(placeIndex).filter((i) => i >= 0);
const CITY_VECS = PLACES.map((p) => toVec(p.lat, p.lon));
const OVERVIEW = toVec(GLOBE_VIEW.lat, GLOBE_VIEW.lon);
const LEGS = ROUTE_IDX.slice(1).map((b, k) => ({ a: ROUTE_IDX[k]!, b, pts: arcPoints(CITY_VECS[ROUTE_IDX[k]!]!, CITY_VECS[b]!) }));

type Labels = "all" | "active";

export function GlobeBackground() {
  const { t, lang, theme, paused } = usePrefs();
  const layerRef = useRef<HTMLDivElement>(null);
  const markLayerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const markerRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const [hot, setHot] = useState(-1);
  const hotRef = useRef(-1);
  hotRef.current = hot;
  const [active, setActive] = useState<number>(-1);
  const [focusExtra, setFocusExtra] = useState<number>(-1);
  const [popped, setPopped] = useState(false);
  const [compact, setCompact] = useState(false);
  const [tapped, setTapped] = useState(-1);
  const times = useClock(lang);
  const phone = useMemo(() => typeof window !== "undefined" && window.innerWidth < 600, []);
  const tour = useGlobeTour(CITY_VECS, ROUTE_IDX, OVERVIEW, phone);
  /* the theme only recolours the glyphs: the globe keeps turning, nothing restarts */
  const themeRef = useRef(theme);
  themeRef.current = theme;
  const recolourRef = useRef<() => void>(() => {});
  useLayoutEffect(() => recolourRef.current(), [theme]);

  useEffect(() => {
    const layer = layerRef.current;
    const marks = markLayerRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!layer || !marks || !canvas || !ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* ---------- sizing and glyph atlas ---------- */
    let W = 0;
    let H = 0;
    let dpr = 1;
    let cw = 7;
    let chh = 10;
    const atlas = document.createElement("canvas");
    const actx = atlas.getContext("2d")!;
    const GLYPHS = RAMP + DOT;
    const layout = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      const small = W < 600;
      setCompact(small);
      cw = small ? 8 : 7;
      chh = small ? 11 : 10;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      /* from the theme prop: the page's data-theme may not be set yet when this runs */
      const dark = themeRef.current === "dark";
      const ink = dark ? "#e9f2ee" : "#0f1714";
      const sea = dark ? "#7f8c87" : "#66736e";
      const net = dark ? "#34d399" : "#059669";
      atlas.width = Math.ceil((GLYPHS.length + 1) * cw * dpr);
      atlas.height = Math.ceil(ALPHAS.length * chh * dpr);
      actx.setTransform(dpr, 0, 0, dpr, 0, 0);
      actx.clearRect(0, 0, atlas.width, atlas.height);
      actx.textAlign = "center";
      actx.textBaseline = "middle";
      actx.font = `500 ${small ? 10 : 9}px -apple-system, BlinkMacSystemFont, system-ui, sans-serif`;
      ALPHAS.forEach((a, ai) => {
        actx.globalAlpha = a;
        [...GLYPHS].forEach((g, gi) => {
          actx.fillStyle = gi === GLYPHS.length - 1 ? sea : ink;
          actx.fillText(g, gi * cw + cw / 2, ai * chh + chh / 2 + 0.5);
        });
        /* the "network" dot, in the accent colour */
        actx.fillStyle = net;
        actx.fillText(DOT, GLYPHS.length * cw + cw / 2, ai * chh + chh / 2 + 0.5);
      });
      actx.globalAlpha = 1;
      dirty = true;
    };

    /* ---------- pose from scroll ---------- */
    const heroPose = (): GlobePose => {
      if (!slotBox) return { x: 0.68, y: 0.52, size: 0.8, opacity: 1, grid: 0.12, focus: "tour" };
      const m = Math.min(W, H);
      return { x: slotBox.x / W, y: slotBox.y / H, size: slotBox.w / m, opacity: 1, grid: 0.12, focus: "tour" };
    };
    /* page positions are measured when the layout changes, never during a frame */
    const tops = new Map<HTMLElement, { top: number; h: number }>();
    let slotBox: { x: number; y: number; w: number } | null = null;
    const measure = () => {
      tops.clear();
      globeBus.sections().forEach((e) => {
        const r = e.el.getBoundingClientRect();
        tops.set(e.el, { top: r.top + window.scrollY, h: r.height });
      });
      const slot = globeBus.heroSlot();
      if (slot) {
        const r = slot.getBoundingClientRect();
        slotBox = { x: r.left + r.width / 2, y: r.top + window.scrollY + r.height / 2, w: r.width };
      }
      dirty = true;
    };
    const docTop = (el: HTMLElement) => {
      let m = tops.get(el);
      if (!m) {
        measure();
        m = tops.get(el) ?? { top: 0, h: 0 };
      }
      return m;
    };
    let labels: Labels = "all";
    const poseNow = () => {
      const narrow = W < 1024;
      const list = globeBus.sections();
      const s = window.scrollY;
      const spans = list.map((e) => {
        if (e.id === "home") return { e, a: 0, b: 0, pose: heroPose() };
        const { top, h } = docTop(e.el);
        const a = top - H * 0.3;
        const b = Math.max(a, top + h - H * 0.7);
        const base = (narrow ? e.pose!.narrow : e.pose!.desktop) as GlobePose;
        const f = globeBus.itemFocus(e.id);
        return { e, a, b, pose: f ? { ...base, focus: f } : base };
      });
      if (!spans.length) return { pose: heroPose(), id: "home" as const, hero: 1 };
      let i = 0;
      while (i < spans.length - 1 && s > spans[i]!.b) i++;
      const cur = spans[i]!;
      const prev = spans[i - 1];
      /* inside [a, b]: held; between the previous b and this a: blend */
      let pose = cur.pose;
      let near = cur;
      if (prev && s < cur.a) {
        const k = smooth((s - prev.b) / Math.max(1, cur.a - prev.b));
        const p = prev.pose;
        const q = cur.pose;
        pose = {
          x: p.x + (q.x - p.x) * k,
          y: p.y + (q.y - p.y) * k,
          size: p.size + (q.size - p.size) * k,
          opacity: p.opacity + (q.opacity - p.opacity) * k,
          grid: p.grid + (q.grid - p.grid) * k,
          focus: k < 0.5 ? p.focus : q.focus,
          face: (p.face ?? 0) + ((q.face ?? 0) - (p.face ?? 0)) * k,
        };
        near = k < 0.5 ? prev : cur;
      }
      /* the hero pose is in page coordinates: it scrolls away with the hero until the next pose takes over */
      const heroK = spans[0]!.e.id === "home" ? 1 - smooth(s / Math.max(1, (spans[1]?.a ?? H) * 0.9)) : 0;
      if (spans[0]!.e.id === "home" && i <= 1) pose = { ...pose, y: pose.y - (s / H) * heroK };
      return { pose, id: near.e.id, hero: heroK };
    };

    /* ---------- state ---------- */
    /* the entrance starts when the loader reveals the page */
    let t0 = globeBus.isReady() ? performance.now() : Infinity;
    let last = performance.now();
    let dirty = true;
    /* the portrait's own clock (stops with "pause"), and the pointer, smoothed, for a slight parallax */
    let faceT = 0;
    let ptrX = 0;
    let ptrY = 0;
    let ptrSX = 0;
    let ptrSY = 0;
    const onPointer = (e: PointerEvent) => {
      ptrX = (e.clientX / W) * 2 - 1;
      ptrY = (e.clientY / H) * 2 - 1;
    };
    let lastActive = -2;
    let lastExtra = -2;
    let vLat = 0;
    let vLon = 0;
    let dragging = false;
    let R = 0;
    let gx = 0;
    let gy = 0;
    let frame = tour.step(0);
    const ARC_START = 700;
    const ARC_LEG = 900;
    const arcsDone = ARC_START + LEGS.length * ARC_LEG;
    let popTimer = 0;
    const begin = () => {
      t0 = performance.now();
      if (reduced) setPopped(true);
      else popTimer = window.setTimeout(() => setPopped(true), arcsDone + 100);
      dirty = true;
      start();
    };
    const offReady = globeBus.isReady() ? (begin(), () => {}) : globeBus.onReady(begin);
    globeBus.onJump((id) => {
      const i = placeIndex(id);
      if (i >= 0) {
        tour.jump(i);
        start();
      }
    });

    const project = (w: V3, lat: number, lon: number) => {
      const v = toView(w, lat, lon);
      return { x: gx + v[0] * R, y: gy - v[1] * R, z: v[2], out: v[0] * v[0] + v[1] * v[1] > 1 };
    };

    const draw = (now: number) => {
      const el = now - t0;
      const { pose, id, hero } = poseNow();
      const intro = reduced ? 1 : ease3((el - 100) / 1100);
      const m = Math.min(W, H);
      const z = frame.cam.z;
      /* the camera distance changes the size, damped so close-ups never crowd the text */
      R = (((pose.size * m) / 2) * 0.86 * (0.96 + 0.04 * intro)) / Math.pow(z, 0.4);
      gx = pose.x * W;
      gy = pose.y * H + (1 - intro) * H * 0.08 * hero;
      const alpha = pose.opacity * intro;
      const { lat, lon } = latLon(frame.cam.c);

      /* the focus for this section */
      const mode: Mode = reduced ? "overview" : pose.focus === "tour" ? "tour" : pose.focus === "overview" ? "overview" : placeIndex(pose.focus);
      tour.setMode(reduced && pose.focus !== "tour" && pose.focus !== "overview" ? placeIndex(pose.focus) : mode);
      const newLabels: Labels = id === "home" ? "all" : "active";
      if (newLabels !== labels) {
        labels = newLabels;
        marks.dataset.labels = labels;
      }
      const interactive = id === "home" && hero > 0.6;
      if ((marks.dataset.live === "1") !== interactive) marks.dataset.live = interactive ? "1" : "";

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (alpha < 0.01) return;
      ctx.globalAlpha = alpha;

      const cl = Math.cos(lon * RAD);
      const sl = Math.sin(lon * RAD);
      const cp = Math.cos(lat * RAD);
      const sp = Math.sin(lat * RAD);
      const gw = cw * dpr;
      const gh = chh * dpr;
      const net = pose.grid;
      const F = pose.face ?? 0;
      const lightTheme = themeRef.current === "light";
      const tick = Math.floor(now / 60);
      /* Ken Burns: a slow push-in on the eyes and a drift, 18 s there and back; the pointer leans it a little */
      const kb = 0.5 - 0.5 * Math.cos((faceT / 18000) * TAU);
      const fZoom = 1 / (1 + 0.16 * kb);
      const fPanX = 0.045 * Math.sin((faceT / 26000) * TAU) + ptrSX * 0.05;
      const fPanY = 0.05 * kb - ptrSY * 0.035;
      /* a soft band of light sweeping across the face every 7 s */
      const sweep = ((faceT / 7000) % 1) * 3.2 - 1.6;
      const twinkle = Math.floor(faceT / 110);
      /* the character grid is anchored to the globe's centre, so the whole globe glides with sub-pixel
         precision when it moves between sections (a grid fixed to the window made it step cell by cell) */
      const rN = Math.ceil(R / chh) + 1;
      for (let r = -rN; r < rN; r++) {
        const py = gy + (r + 0.5) * chh;
        if (py < -chh || py > H + chh) continue;
        const ny = -(py - gy) / R;
        const half = 1 - ny * ny;
        if (half <= 0) continue;
        const span = Math.sqrt(half) * R;
        const c0 = Math.max(Math.floor(-span / cw) - 1, Math.floor(-gx / cw) - 1);
        const c1 = Math.min(Math.ceil(span / cw) + 1, Math.ceil((W - gx) / cw) + 1);
        for (let c = c0; c < c1; c++) {
          const px = gx + (c + 0.5) * cw;
          const nx = (px - gx) / R;
          const d = nx * nx + ny * ny;
          if (d >= 1) continue;
          const nz = Math.sqrt(1 - d);
          const lam = Math.max(0, nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2]);
          const wy = ny * cp + nz * sp;
          const z1 = -ny * sp + nz * cp;
          const wx = nx * cl + z1 * sl;
          const wz = -nx * sl + z1 * cl;
          const la = Math.asin(Math.max(-1, Math.min(1, wy))) / RAD;
          const lo = Math.atan2(wx, wz) / RAD;
          let g = -1;
          let ai = 0;
          if (F >= 0.999) {
            /* fully morphed: no Earth to compute */
          } else if (isLand(la, lo)) {
            const b = 0.14 + 0.86 * lam;
            g = Math.min(RAMP.length - 1, Math.round(b * (RAMP.length - 1)));
            ai = Math.min(ALPHAS.length - 1, Math.floor((0.25 + 0.75 * lam) * ALPHAS.length));
          } else {
            const band = Math.abs(la - Math.round(la / 4) * 4);
            /* meridians every 15°: the "network", brighter in the Skills pose */
            const mer = net > 0.05 ? Math.abs(lo - Math.round(lo / 15) * 15) * Math.cos(la * RAD) : 9;
            if (mer < 0.55 && net > 0.05) {
              g = GLYPHS.length;
              ai = Math.min(ALPHAS.length - 1, Math.round(net * 2 + (lam > 0.5 ? 1 : 0)));
            } else if (band <= 0.75) {
              g = RAMP.length;
              ai = lam > 0.55 ? 1 : 0;
            }
          }
          if (F > 0.001) {
            /* the morph: each cell switches from Earth to face at its own moment, scrambling on the way */
            const h = hash(r, c);
            const k = reduced ? (F >= 0.5 ? 1 : 0) : Math.min(1, Math.max(0, (F - h * 0.55) / 0.45));
            if (k > 0) {
              const sx = (nx * fZoom + fPanX + 1) * 0.5 * (FACE_N - 1);
              const sy = (1 - (ny * fZoom + fPanY)) * 0.5 * (FACE_N - 1);
              const v = faceAt(sx, sy, 0);
              const fm = 0.3 + 0.7 * faceAt(sx, sy, 1);
              const lightBand = reduced ? 0 : Math.exp(-((nx * 0.8 - ny * 0.6 - sweep) ** 2) / 0.03) * 0.28 * fm;
              let b = Math.min(1, (lightTheme ? 1 - v : v) * fm + lightBand);
              /* now and then a character flickers one step, so the portrait never sits frozen */
              if (!reduced && b > 0.15 && hash(r, c, twinkle) < 0.02) b += hash(c, r, twinkle) < 0.5 ? -0.12 : 0.12;
              const sc = k < 1 ? hash(r, c, tick) : 1;
              if (sc < Math.sin(Math.PI * k) * 0.3) {
                g = Math.floor(hash(c, r, tick) * RAMP.length);
                ai = 1;
              } else if (k >= 0.5) {
                if (b < 0.1) g = -1;
                else {
                  g = Math.min(RAMP.length - 1, Math.floor(b * RAMP.length));
                  ai = Math.min(ALPHAS.length - 1, Math.floor(b * ALPHAS.length + 0.35));
                }
              }
            }
          }
          if (g < 0) continue;
          ctx.drawImage(atlas, g * gw, ai * gh, gw, gh, Math.round((px - cw / 2) * dpr), Math.round((py - chh / 2) * dpr), gw, gh);
        }
      }

      /* the route */
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineCap = "round";
      const earth = 1 - smooth(F * 1.6);
      const moving = !reduced && !pausedRef.current;
      LEGS.forEach((leg, k) => {
        const p = reduced ? 1 : ease3((el - ARC_START - k * ARC_LEG) / ARC_LEG);
        if (p <= 0 || earth < 0.01) return;
        const n = Math.max(1, Math.round(p * (leg.pts.length - 1)));
        const h = hotRef.current;
        const lit = frame.routeLit || frame.leg?.k === k || (h >= 0 && (leg.b === h || (leg.a === h && !LEGS.some((l) => l.b === h))));
        ctx.setLineDash([4, 5]);
        ctx.lineDashOffset = moving ? -(((el / 1000) * 14) % 9) : 0;
        ctx.strokeStyle = RED;
        ctx.lineWidth = lit ? 2 : 1.3;
        ctx.globalAlpha = alpha * earth * (lit ? 1 : 0.6);
        ctx.shadowColor = RED;
        ctx.shadowBlur = lit ? 10 : 3;
        ctx.beginPath();
        let pen = false;
        for (let i = 0; i <= n; i++) {
          const q = project(leg.pts[i]!, lat, lon);
          if (q.z < 0 && !q.out) {
            pen = false;
            continue;
          }
          if (pen) ctx.lineTo(q.x, q.y);
          else ctx.moveTo(q.x, q.y);
          pen = true;
        }
        ctx.stroke();
        /* the light pulse travelling along the leg, in step with the camera */
        if (frame.leg?.k === k && !reduced) {
          const q = project(leg.pts[Math.round(frame.leg.t * (leg.pts.length - 1))]!, lat, lon);
          if (q.z > -0.05 || q.out) {
            ctx.setLineDash([]);
            ctx.globalAlpha = alpha * earth;
            ctx.shadowBlur = 18;
            ctx.fillStyle = "#ffd5d5";
            ctx.beginPath();
            ctx.arc(q.x, q.y, 3.2, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      });
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;
      ctx.setLineDash([]);

      /* markers */
      const mAlpha = Math.min(1, alpha * 1.7) * earth;
      const focusIdx = typeof pose.focus === "string" && pose.focus !== "tour" && pose.focus !== "overview" ? placeIndex(pose.focus) : -1;
      CITY_VECS.forEach((w, i) => {
        const mk = markerRefs.current[i];
        if (!mk) return;
        const q = project(w, lat, lon);
        const shown = PLACES[i]!.onRoute || i === focusIdx || i === frame.holding;
        const a = shown ? Math.max(0, Math.min(1, q.z / 0.18)) * mAlpha : 0;
        mk.style.transform = `translate(${q.x.toFixed(1)}px, ${q.y.toFixed(1)}px)`;
        mk.style.opacity = a.toFixed(3);
        mk.style.visibility = a < 0.02 ? "hidden" : "visible";
        const flip = q.x > gx + R * 0.32 && q.x > W * 0.6;
        if ((mk.dataset.flip === "1") !== flip) mk.dataset.flip = flip ? "1" : "";
      });
      const act = typeof frame.holding === "number" ? frame.holding : -1;
      if (act !== lastActive) {
        lastActive = act;
        setActive(act);
      }
      if (focusIdx !== lastExtra) {
        lastExtra = focusIdx;
        setFocusExtra(focusIdx);
      }
    };

    const loop = (now: number) => {
      const dt = Math.min(64, now - last);
      last = now;
      if (t0 === Infinity) return;
      if (!pausedRef.current && !reduced) {
        /* inertia after a drag */
        if (!dragging && (Math.abs(vLon) > 1e-4 || Math.abs(vLat) > 1e-4)) {
          const { lat, lon } = latLon(tour.cam.c);
          tour.setCam(toVec(Math.max(-60, Math.min(75, lat + vLat * dt)), lon + vLon * dt));
          const k = Math.exp(-dt / 380);
          vLon *= k;
          vLat *= k;
        }
        frame = tour.step(dt);
        faceT += dt;
        const ps = Math.min(1, dt / 300);
        ptrSX += (ptrX - ptrSX) * ps;
        ptrSY += (ptrY - ptrSY) * ps;
        dirty = true;
      } else if (reduced) {
        tour.snap();
        frame = tour.step(0);
      }
      if (!dirty) return;
      /* every display frame while something moves: 60 fps, or 120 on ProMotion screens, in step with the scroll */
      dirty = false;
      draw(now);
    };
    let off: (() => void) | null = null;
    const start = () => {
      if (!off && !document.hidden) {
        last = performance.now();
        off = onTick(loop, 1);
      }
    };
    const stop = () => {
      off?.();
      off = null;
    };

    /* ---------- drag, on the globe's slot in the hero ---------- */
    let px = 0;
    let py = 0;
    let pt = 0;
    let slot: HTMLElement | null = null;
    const down = (e: PointerEvent) => {
      if (reduced) return;
      dragging = true;
      slot?.setPointerCapture(e.pointerId);
      px = e.clientX;
      py = e.clientY;
      pt = e.timeStamp;
      vLon = vLat = 0;
      tour.grab();
      if (slot) slot.dataset.dragging = "";
    };
    const move = (e: PointerEvent) => {
      if (!dragging || !R) return;
      const dx = e.clientX - px;
      const dy = e.clientY - py;
      const dt = Math.max(1, e.timeStamp - pt);
      const dLon = -(dx / R) / RAD;
      const dLat = (dy / R) / RAD;
      const { lat, lon } = latLon(tour.cam.c);
      tour.setCam(toVec(Math.max(-60, Math.min(75, lat + dLat)), lon + dLon));
      vLon = vLon * 0.6 + (dLon / dt) * 0.4;
      vLat = vLat * 0.6 + (dLat / dt) * 0.4;
      px = e.clientX;
      py = e.clientY;
      pt = e.timeStamp;
      dirty = true;
    };
    const up = (e: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      tour.release();
      if (e.timeStamp - pt > 80) vLon = vLat = 0;
      if (slot) delete slot.dataset.dragging;
    };
    const bindSlot = () => {
      const s = globeBus.heroSlot();
      if (s === slot) return;
      slot?.removeEventListener("pointerdown", down);
      slot?.removeEventListener("pointermove", move);
      slot?.removeEventListener("pointerup", up);
      slot?.removeEventListener("pointercancel", up);
      slot = s;
      slot?.addEventListener("pointerdown", down);
      slot?.addEventListener("pointermove", move);
      slot?.addEventListener("pointerup", up);
      slot?.addEventListener("pointercancel", up);
    };
    bindSlot();
    const slotTimer = window.setTimeout(() => {
      bindSlot();
      measure();
    }, 0);

    const onScroll = () => {
      dirty = true;
      start();
    };
    const onResize = () => {
      layout();
      measure();
    };
    /* sections change height (language, opened skill pages, fonts): measure again */
    const ro = new ResizeObserver(() => measure());
    ro.observe(document.body);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    window.addEventListener("pointermove", onPointer, { passive: true });
    const vis = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", vis);
    layout();
    recolourRef.current = layout;
    start();

    return () => {
      stop();
      ro.disconnect();
      offReady();
      window.clearTimeout(popTimer);
      window.clearTimeout(slotTimer);
      globeBus.onJump(null);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", vis);
      slot?.removeEventListener("pointerdown", down);
      slot?.removeEventListener("pointermove", move);
      slot?.removeEventListener("pointerup", up);
      slot?.removeEventListener("pointercancel", up);
    };
  }, [tour]);

  return (
    <>
      <div ref={layerRef} className={styles.layer} aria-hidden="true">
        <canvas ref={canvasRef} className={styles.canvas} />
      </div>
      <div ref={markLayerRef} className={styles.marks} data-labels="all">
        <span className={styles.srOnly} role="img" aria-label={t.hero.globeLabel} />
        {PLACES.map((p, i) => {
          const open = active === i;
          const showTime = !compact || tapped === i || open;
          const name = (compact && !open ? p.name[lang].slice(0, 3) : p.name[lang]).toUpperCase();
          return (
            <button
              key={p.id}
              ref={(el) => {
                markerRefs.current[i] = el;
              }}
              type="button"
              tabIndex={p.onRoute ? 0 : -1}
              className={cx(styles.marker, p.current && styles.current, popped && styles.in, hot === i && styles.hot, open && styles.active, (open || focusExtra === i) && styles.focus)}
              onPointerEnter={() => setHot(i)}
              onPointerLeave={() => setHot(-1)}
              onFocus={() => setHot(i)}
              onBlur={() => setHot(-1)}
              onClick={() => {
                if (compact) setTapped((v) => (v === i ? -1 : i));
                globeBus.jump(p.id);
              }}
              aria-label={`${p.name[lang]}, ${p.country[lang]}, ${times[i]}`}
            >
              <span className={styles.dot} aria-hidden="true" />
              <span className={styles.label} aria-hidden="true">
                <span className={styles.line}>
                  {name}
                  {showTime && <span className={styles.time}> {times[i]}</span>}
                  {p.current && !compact && <span className={styles.now}> · {t.hero.now.toUpperCase()}</span>}
                </span>
                <span className={styles.more}>
                  <span>
                    <span className={styles.country}>{p.country[lang]}</span>
                    <span className={styles.note}>{p.note[lang]}</span>
                  </span>
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </>
  );
}
