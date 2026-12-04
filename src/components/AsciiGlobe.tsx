import { useEffect, useMemo, useRef, useState } from "react";
import land from "../data/land.json";
import type { Place } from "../data/places";
import { cx } from "../lib/css";
import styles from "./AsciiGlobe.module.css";

/**
 * A rotating Earth drawn as text characters on a <canvas>, like a dot-matrix globe: land in
 * brighter characters (chosen by a Lambert light from the upper left), ocean as dim latitude
 * dot-lines. Orthographic projection, slow west-to-east spin, drag to turn it (with inertia; it
 * eases back into its spin after 2 s). Red markers and labels are real DOM elements placed from
 * the projected positions, so they stay sharp and readable; the route is drawn as lifted dashed
 * great-circle arcs.
 *
 * Performance: each character is copied from a small pre-drawn atlas (no text layout per frame),
 * at most 60 frames per second, and nothing is drawn while the globe is off screen, the tab is
 * hidden, or nothing moves.
 */

export interface AsciiGlobeProps {
  places: readonly Place[];
  /** Place ids, in travel order */
  route: readonly string[];
  /** Resting view on load (centre of the visible face) */
  view: { lat: number; lon: number };
  /** Degrees per second of the automatic spin */
  speed?: number;
  paused?: boolean;
  theme: "light" | "dark";
  lang: "en" | "fr";
  /** Accessible description of the picture */
  label: string;
  /** Word shown after the current place's time ("NOW") */
  nowWord: string;
  className?: string;
}

type V3 = [number, number, number];

const RAD = Math.PI / 180;
/* light from the upper left, slightly in front */
const LIGHT: V3 = (() => {
  const v: V3 = [-0.55, 0.6, 0.58];
  const n = Math.hypot(...v);
  return [v[0] / n, v[1] / n, v[2] / n];
})();
/* land characters from dim to bright */
const RAMP = ".:-=+*#%@";
const OCEAN = "·";
/* depth tiers: each character is pre-drawn at these opacities */
const ALPHAS = [0.32, 0.5, 0.72, 1];
const RED = "#ff4d4d";

const EASE = (k: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, k)), 3);

/* the land bitmap: 1° cells, row 0 at 89.5°N, column 0 at 179.5°W */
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

const toVec = (lat: number, lon: number): V3 => [Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD), Math.cos(lat * RAD) * Math.cos(lon * RAD)];

/** Points of a great-circle arc from a to b, lifted off the surface (higher for longer legs) */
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

/** World → view: turn the globe so (lat, lon) faces the viewer */
function toView(w: V3, lat: number, lon: number): V3 {
  const cl = Math.cos(lon * RAD);
  const sl = Math.sin(lon * RAD);
  const cp = Math.cos(lat * RAD);
  const sp = Math.sin(lat * RAD);
  const x = w[0] * cl - w[2] * sl;
  const z1 = w[0] * sl + w[2] * cl;
  return [x, w[1] * cp - z1 * sp, w[1] * sp + z1 * cp];
}

function useClock(places: readonly Place[], lang: string) {
  const read = () =>
    places.map((p) =>
      new Intl.DateTimeFormat(lang === "fr" ? "fr-FR" : "en-GB", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: p.timeZone }).format(new Date()),
    );
  const [times, setTimes] = useState(read);
  useEffect(() => {
    setTimes(read());
    const id = window.setInterval(() => setTimes(read()), 15000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [places, lang]);
  return times;
}

export function AsciiGlobe({ places, route, view, speed = 360 / 70, paused = false, theme, lang, label, nowWord, className }: AsciiGlobeProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const markerRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const hotRef = useRef(-1);
  const [hot, setHot] = useState(-1);
  hotRef.current = hot;
  const [tapped, setTapped] = useState(-1);
  const [popped, setPopped] = useState(0);
  const [compact, setCompact] = useState(false);
  const times = useClock(places, lang);

  /* route legs, as indexes into places */
  const legs = useMemo(() => {
    const idx = route.map((id) => places.findIndex((p) => p.id === id)).filter((i) => i >= 0);
    return idx.slice(1).map((b, k) => ({ a: idx[k]!, b, pts: arcPoints(toVec(places[idx[k]!]!.lat, places[idx[k]!]!.lon), toVec(places[b]!.lat, places[b]!.lon)) }));
  }, [places, route]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!wrap || !canvas || !ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cities = places.map((p) => toVec(p.lat, p.lon));

    /* ---------- sizing, character grid and glyph atlas ---------- */
    let S = 0;
    let dpr = 1;
    let cw = 7;
    let chh = 10;
    let R = 0;
    /* per cell: screen position and its point on the sphere (view space), with its Lambert light */
    let cells = new Float32Array(0);
    let count = 0;
    const atlas = document.createElement("canvas");
    const actx = atlas.getContext("2d")!;
    const GLYPHS = RAMP + OCEAN;

    const layout = () => {
      const w = wrap.clientWidth;
      if (!w) return;
      S = w;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      const small = w < 420;
      setCompact(small);
      /* fewer, larger characters on small screens */
      cw = small ? 8 : 7;
      chh = small ? 11 : 10;
      R = S * 0.47;
      canvas.width = Math.round(S * dpr);
      canvas.height = Math.round(S * dpr);
      const cols = Math.floor(S / cw);
      const rows = Math.floor(S / chh);
      const list: number[] = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const px = (c + 0.5) * cw;
          const py = (r + 0.5) * chh;
          const nx = (px - S / 2) / R;
          const ny = -(py - S / 2) / R;
          const d = nx * nx + ny * ny;
          if (d >= 1) continue;
          const nz = Math.sqrt(1 - d);
          const lam = Math.max(0, nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2]);
          list.push(px, py, nx, ny, nz, lam);
        }
      }
      cells = Float32Array.from(list);
      count = list.length / 6;
      /* atlas: one row per opacity tier, land glyphs then the ocean dot */
      const css = getComputedStyle(wrap);
      const ink = css.getPropertyValue("--globe-land").trim() || (theme === "dark" ? "#f1f2f5" : "#111318");
      const sea = css.getPropertyValue("--globe-sea").trim() || (theme === "dark" ? "#8d909a" : "#6b6e78");
      atlas.width = Math.ceil(GLYPHS.length * cw * dpr);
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
      });
      actx.globalAlpha = 1;
      dirty = true;
    };

    /* ---------- state of the view ---------- */
    let lat = view.lat;
    let lon = view.lon;
    let spin = reduced ? 0 : 1; /* 0..1: share of the automatic spin in force */
    let vLon = 0;
    let vLat = 0;
    let dragging = false;
    let idleSince = -Infinity;
    let dirty = true;
    const t0 = performance.now();
    let last = t0;
    let lastDraw = 0;
    let raf = 0;
    let onScreen = true;

    /* arcs draw in sequence after the globe has come in, then the dashes travel */
    const ARC_START = 700;
    const ARC_LEG = 1000;
    const arcsDone = ARC_START + legs.length * ARC_LEG;
    if (!reduced) {
      places.forEach((_, i) => window.setTimeout(() => setPopped((n) => Math.max(n, i + 1)), arcsDone + 120 + i * 160));
    } else setPopped(places.length);

    const project = (w: V3) => {
      const v = toView(w, lat, lon);
      return { x: S / 2 + v[0] * R, y: S / 2 - v[1] * R, z: v[2], out: v[0] * v[0] + v[1] * v[1] > 1 };
    };

    const draw = (now: number) => {
      const el = now - t0;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      /* the globe, one character per cell */
      const cl = Math.cos(lon * RAD);
      const sl = Math.sin(lon * RAD);
      const cp = Math.cos(lat * RAD);
      const sp = Math.sin(lat * RAD);
      const gw = cw * dpr;
      const gh = chh * dpr;
      for (let i = 0; i < count; i++) {
        const o = i * 6;
        const x = cells[o + 2]!;
        const y = cells[o + 3]!;
        const z = cells[o + 4]!;
        const lam = cells[o + 5]!;
        /* view → world (inverse of toView) */
        const wy = y * cp + z * sp;
        const z1 = -y * sp + z * cp;
        const wx = x * cl + z1 * sl;
        const wz = -x * sl + z1 * cl;
        const la = Math.asin(Math.max(-1, Math.min(1, wy))) / RAD;
        const lo = Math.atan2(wx, wz) / RAD;
        let g: number;
        let ai: number;
        if (isLand(la, lo)) {
          const b = 0.14 + 0.86 * lam;
          g = Math.min(RAMP.length - 1, Math.round(b * (RAMP.length - 1)));
          ai = Math.min(ALPHAS.length - 1, Math.floor((0.25 + 0.75 * lam) * ALPHAS.length));
        } else {
          /* ocean: dotted latitude lines every 4°, dimmer towards the edge */
          const band = Math.abs(la - Math.round(la / 4) * 4);
          if (band > 0.75) continue;
          g = RAMP.length;
          ai = lam > 0.55 ? 1 : 0;
        }
        ctx.drawImage(atlas, g * gw, ai * gh, gw, gh, Math.round((cells[o]! - cw / 2) * dpr), Math.round((cells[o + 1]! - chh / 2) * dpr), gw, gh);
      }

      /* the route: lifted dashed arcs, drawn one after the other, then travelling */
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineCap = "round";
      ctx.setLineDash([4, 5]);
      ctx.lineDashOffset = reduced ? 0 : -(((el / 1000) * 14) % 9);
      legs.forEach((leg, k) => {
        const p = reduced ? 1 : EASE((el - ARC_START - k * ARC_LEG) / ARC_LEG);
        if (p <= 0) return;
        const n = Math.max(1, Math.round(p * (leg.pts.length - 1)));
        const h = hotRef.current;
        const lit = h >= 0 && (leg.b === h || (leg.a === h && !legs.some((l) => l.b === h)));
        ctx.strokeStyle = RED;
        ctx.lineWidth = lit ? 2.2 : 1.4;
        ctx.globalAlpha = h >= 0 && !lit ? 0.45 : lit ? 1 : 0.85;
        ctx.shadowColor = RED;
        ctx.shadowBlur = lit ? 10 : 4;
        ctx.beginPath();
        let pen = false;
        for (let i = 0; i <= n; i++) {
          const q = project(leg.pts[i]!);
          /* hidden behind the globe: lift the pen */
          if (q.z < 0 && !q.out) {
            pen = false;
            continue;
          }
          if (pen) ctx.lineTo(q.x, q.y);
          else ctx.moveTo(q.x, q.y);
          pen = true;
        }
        ctx.stroke();
      });
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;
      ctx.setLineDash([]);

      /* markers and labels: placed from the projection, faded out round the back */
      cities.forEach((w, i) => {
        const m = markerRefs.current[i];
        if (!m) return;
        const q = project(w);
        const a = Math.max(0, Math.min(1, q.z / 0.18));
        m.style.transform = `translate(${q.x.toFixed(1)}px, ${q.y.toFixed(1)}px)`;
        m.style.opacity = a.toFixed(3);
        m.style.visibility = a < 0.02 ? "hidden" : "";
        /* near the right edge the label goes on the left of the dot, so it is never cut off */
        const flip = q.x > S * 0.66;
        if ((m.dataset.flip === "1") !== flip) m.dataset.flip = flip ? "1" : "";
      });
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(64, now - last);
      last = now;
      const el = now - t0;
      /* spin: off while dragging or paused, eases back 2 s after a drag */
      const target = reduced || pausedRef.current || dragging || now - idleSince < 2000 ? 0 : 1;
      spin += (target - spin) * Math.min(1, dt / 600);
      if (spin > 0.001) {
        lon -= ((speed * dt) / 1000) * spin;
        dirty = true;
      }
      /* inertia after a drag */
      if (!dragging && (Math.abs(vLon) > 1e-4 || Math.abs(vLat) > 1e-4)) {
        lon += vLon * dt;
        lat = Math.max(-60, Math.min(75, lat + vLat * dt));
        const k = Math.exp(-dt / 380);
        vLon *= k;
        vLat *= k;
        dirty = true;
      }
      const animating = !reduced && !pausedRef.current && el < arcsDone + 200;
      const dashes = !reduced && !pausedRef.current;
      if (!dirty && !animating && !dashes) return;
      /* at most 60 frames per second */
      if (now - lastDraw < 15.5) return;
      lastDraw = now;
      dirty = false;
      draw(now);
    };

    const start = () => {
      if (!raf && onScreen && !document.hidden) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    /* ---------- drag to turn ---------- */
    let px = 0;
    let py = 0;
    let pt = 0;
    const down = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest("button")) return;
      dragging = true;
      wrap.setPointerCapture(e.pointerId);
      px = e.clientX;
      py = e.clientY;
      pt = e.timeStamp;
      vLon = vLat = 0;
      wrap.dataset.dragging = "";
    };
    const move = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - px;
      const dy = e.clientY - py;
      const dt = Math.max(1, e.timeStamp - pt);
      /* one pixel at the centre turns the globe by 1/R radians */
      const dLon = -(dx / R) / RAD;
      const dLat = (dy / R) / RAD;
      lon += dLon;
      lat = Math.max(-60, Math.min(75, lat + dLat));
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
      idleSince = performance.now();
      if (e.timeStamp - pt > 80) vLon = vLat = 0;
      delete wrap.dataset.dragging;
    };
    wrap.addEventListener("pointerdown", down);
    wrap.addEventListener("pointermove", move);
    wrap.addEventListener("pointerup", up);
    wrap.addEventListener("pointercancel", up);

    const ro = new ResizeObserver(() => {
      layout();
      draw(performance.now());
    });
    ro.observe(wrap);
    const io = new IntersectionObserver(([en]) => {
      onScreen = !!en?.isIntersecting;
      if (onScreen) start();
      else stop();
    });
    io.observe(wrap);
    const vis = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", vis);
    layout();
    draw(performance.now());
    start();

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", vis);
      wrap.removeEventListener("pointerdown", down);
      wrap.removeEventListener("pointermove", move);
      wrap.removeEventListener("pointerup", up);
      wrap.removeEventListener("pointercancel", up);
    };
  }, [places, legs, view.lat, view.lon, speed, theme]);

  return (
    <div ref={wrapRef} className={cx(styles.globe, className)}>
      <canvas ref={canvasRef} className={styles.canvas} role="img" aria-label={label} />
      {places.map((p, i) => {
        const name = p.name[lang].toUpperCase();
        const showTime = !compact || tapped === i;
        return (
          <button
            key={p.id}
            ref={(el) => {
              markerRefs.current[i] = el;
            }}
            type="button"
            className={cx(styles.marker, p.current && styles.current, i < popped && styles.in, hot === i && styles.hot)}
            onPointerEnter={() => setHot(i)}
            onPointerLeave={() => setHot(-1)}
            onFocus={() => setHot(i)}
            onBlur={() => setHot(-1)}
            onClick={() => compact && setTapped((v) => (v === i ? -1 : i))}
            aria-label={`${p.name[lang]}, ${times[i]}${p.current ? ` (${nowWord.toLowerCase()})` : ""}`}
          >
            <span className={styles.dot} aria-hidden="true" />
            <span className={styles.label} aria-hidden="true">
              {name}
              {showTime && <span className={styles.time}> {times[i]}</span>}
              {showTime && p.current && <span className={styles.now}> · {nowWord}</span>}
            </span>
          </button>
        );
      })}
    </div>
  );
}
