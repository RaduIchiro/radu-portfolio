import { CITIES, type CityIndex } from "../content";

type Vec3 = [number, number, number];

const rad = (d: number) => (d * Math.PI) / 180;
const vec = (lat: number, lon: number): Vec3 => [Math.cos(rad(lat)) * Math.sin(rad(lon)), Math.sin(rad(lat)), Math.cos(rad(lat)) * Math.cos(rad(lon))];

function slerp(a: Vec3, b: Vec3, t: number): Vec3 {
  const d = Math.acos(Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
  const s = Math.sin(d) || 1;
  const wa = Math.sin((1 - t) * d) / s;
  const wb = Math.sin(t * d) / s;
  return [wa * a[0] + wb * b[0], wa * a[1] + wb * b[1], wa * a[2] + wb * b[2]];
}

const ease = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);

const TILT = rad(26);
const COS_T = Math.cos(TILT);
const SIN_T = Math.sin(TILT);
const LEG = 3.2;
const HOLD = 1.6;
const CYCLE = 2 * (LEG + HOLD) + 2.4;
const BUCKETS = 6;

const POINTS: Vec3[] = CITIES.map(([lat, lon]) => vec(lat, lon));
const point = (i: number): Vec3 => POINTS[i] ?? [0, 0, 1];

/* graticule polylines and raised flight arcs, computed once */
const GRATICULE: Vec3[][] = [];
for (let lon = -180; lon < 180; lon += 20) {
  const line: Vec3[] = [];
  for (let lat = -90; lat <= 90; lat += 6) line.push(vec(lat, lon));
  GRATICULE.push(line);
}
for (let lat = -60; lat <= 60; lat += 20) {
  const line: Vec3[] = [];
  for (let lon = -180; lon <= 180; lon += 6) line.push(vec(lat, lon));
  GRATICULE.push(line);
}
const ARCS: Vec3[][] = [0, 1].map((leg) =>
  Array.from({ length: 61 }, (_, i) => {
    const t = i / 60;
    const h = 1 + 0.18 * Math.sin(Math.PI * t);
    const v = slerp(point(leg), point(leg + 1), t);
    return [v[0] * h, v[1] * h, v[2] * h] as Vec3;
  })
);

interface TripState {
  /** Leg being flown (0 = Bucharest→Paris, 1 = Paris→Nagoya), or -1 when resting at a city. */
  leg: number;
  at: CityIndex;
  progress: number;
  returning: boolean;
}

function tripState(t: number): TripState {
  const u = t % CYCLE;
  if (u < HOLD) return { leg: -1, at: 0, progress: 0, returning: false };
  if (u < HOLD + LEG) return { leg: 0, at: 0, progress: (u - HOLD) / LEG, returning: false };
  if (u < 2 * HOLD + LEG) return { leg: -1, at: 1, progress: 1, returning: false };
  if (u < 2 * HOLD + 2 * LEG) return { leg: 1, at: 1, progress: (u - 2 * HOLD - LEG) / LEG, returning: false };
  return { leg: -1, at: 2, progress: 1, returning: true };
}

export interface GlobeColors {
  gold: string;
  ink: string;
}

/**
 * Golden wireframe globe; a light travels Bucharest → Paris → Nagoya while the camera follows.
 * Returns a draw function for useCanvasLoop and reports the city currently "lit".
 */
export function createGlobe(onCity: (city: CityIndex | null) => void) {
  let elapsed = 0;
  let rot = -0.35;
  let lastCity: CityIndex | null | undefined;
  const buckets: number[][] = Array.from({ length: BUCKETS }, () => []);
  const a: Vec3 = [0, 0, 0];

  return function draw(ctx: CanvasRenderingContext2D, dt: number, w: number, h: number, colors: GlobeColors, labels: readonly string[], animate: boolean): void {
    if (animate) elapsed += dt;
    const st: TripState = animate ? tripState(elapsed) : { leg: -1, at: 2, progress: 1, returning: false };

    /* camera follows the traveller */
    const pos = st.leg >= 0 ? slerp(point(st.leg), point(st.leg + 1), ease(st.progress)) : point(st.at);
    let d = -Math.atan2(pos[0], pos[2]) + rad(8) - rot;
    while (d > Math.PI) d -= 2 * Math.PI;
    while (d < -Math.PI) d += 2 * Math.PI;
    rot += animate ? d * Math.min(1, dt * (st.returning ? 1.2 : 2.2)) : d;
    const cR = Math.cos(rot);
    const sR = Math.sin(rot);

    const R = Math.min(w, h) * 0.4;
    const cx = w / 2;
    const cy = h / 2;
    const project = (v: Vec3, out: Vec3): Vec3 => {
      const x = v[0] * cR + v[2] * sR;
      const z0 = -v[0] * sR + v[2] * cR;
      out[0] = cx + x * R;
      out[1] = cy - (v[1] * COS_T - z0 * SIN_T) * R;
      out[2] = v[1] * SIN_T + z0 * COS_T;
      return out;
    };

    ctx.clearRect(0, 0, w, h);

    /* body */
    ctx.globalAlpha = 1;
    ctx.fillStyle = "rgba(201,162,74,.07)";
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = colors.gold;
    ctx.lineWidth = 1.2;
    ctx.globalAlpha = 0.9;
    ctx.stroke();

    /* graticule, batched by depth into a few strokes */
    for (const b of buckets) b.length = 0;
    const p0: Vec3 = [0, 0, 0];
    const p1: Vec3 = [0, 0, 0];
    for (const line of GRATICULE) {
      const first = line[0];
      if (!first) continue;
      project(first, p0);
      for (let i = 1; i < line.length; i++) {
        const v = line[i];
        if (!v) continue;
        project(v, p1);
        const z = (p0[2] + p1[2]) / 2;
        const bi = z <= 0 ? 0 : Math.min(BUCKETS - 1, 1 + Math.floor(z * (BUCKETS - 1)));
        buckets[bi]?.push(p0[0], p0[1], p1[0], p1[1]);
        p0[0] = p1[0];
        p0[1] = p1[1];
        p0[2] = p1[2];
      }
    }
    ctx.lineWidth = 0.8;
    buckets.forEach((b, i) => {
      if (!b.length) return;
      ctx.globalAlpha = i === 0 ? 0.06 : 0.1 + 0.38 * (i / (BUCKETS - 1));
      ctx.beginPath();
      for (let j = 0; j < b.length; j += 4) {
        ctx.moveTo(b[j] ?? 0, b[j + 1] ?? 0);
        ctx.lineTo(b[j + 2] ?? 0, b[j + 3] ?? 0);
      }
      ctx.stroke();
    });

    /* flight arcs: dashed full route, solid part already flown */
    ARCS.forEach((arc, leg) => {
      const done = st.leg > leg || (st.leg === -1 && st.at > leg) ? 1 : st.leg === leg ? ease(st.progress) : 0;
      ctx.beginPath();
      arc.forEach((v, i) => {
        project(v, a);
        if (i) ctx.lineTo(a[0], a[1]);
        else ctx.moveTo(a[0], a[1]);
      });
      ctx.setLineDash([3, 5]);
      ctx.lineWidth = 1;
      ctx.globalAlpha = 0.3;
      ctx.stroke();
      ctx.setLineDash([]);
      if (done > 0) {
        const n = Math.round(60 * done);
        ctx.beginPath();
        for (let i = 0; i <= n; i++) {
          const v = arc[i];
          if (!v) continue;
          project(v, a);
          if (i) ctx.lineTo(a[0], a[1]);
          else ctx.moveTo(a[0], a[1]);
        }
        ctx.lineWidth = 2.2;
        ctx.globalAlpha = 0.95;
        ctx.stroke();
      }
    });

    /* cities and labels */
    ctx.font = '400 13px "Josefin Sans", sans-serif';
    POINTS.forEach((v, i) => {
      project(v, a);
      const [x, y, z] = a;
      if (z < -0.05) return;
      const active = st.leg === -1 && st.at === i;
      ctx.globalAlpha = 1;
      ctx.fillStyle = colors.gold;
      ctx.beginPath();
      ctx.arc(x, y, active ? 4.5 : 3.2, 0, Math.PI * 2);
      ctx.fill();
      if (active && animate) {
        const pr = (elapsed * 1.2) % 1;
        ctx.globalAlpha = 1 - pr;
        ctx.strokeStyle = colors.gold;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(x, y, 4 + pr * 16, 0, Math.PI * 2);
        ctx.stroke();
      }
      const label = (labels[i] ?? "").toUpperCase();
      const tw = ctx.measureText(label).width;
      let right = x > cx;
      if (!right && x - 10 - tw < 2) right = true;
      if (right && x + 10 + tw > w - 2) right = false;
      ctx.globalAlpha = Math.min(1, 0.4 + z);
      ctx.fillStyle = colors.ink;
      ctx.textAlign = right ? "left" : "right";
      ctx.fillText(label, x + (right ? 10 : -10), y - 8);
    });

    /* traveller with a soft glow */
    if (st.leg >= 0) {
      const k = ease(st.progress);
      const hgt = 1 + 0.18 * Math.sin(Math.PI * k);
      const v = slerp(point(st.leg), point(st.leg + 1), k);
      project([v[0] * hgt, v[1] * hgt, v[2] * hgt], a);
      ctx.globalAlpha = 0.25;
      ctx.fillStyle = colors.gold;
      ctx.beginPath();
      ctx.arc(a[0], a[1], 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = "#FFF1C2";
      ctx.beginPath();
      ctx.arc(a[0], a[1], 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    const city: CityIndex | null = st.leg === -1 ? st.at : null;
    if (city !== lastCity) {
      lastCity = city;
      onCity(city);
    }
  };
}
