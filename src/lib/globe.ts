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

/* graticule of the globe, as unit-sphere polylines, computed once */
const circleAtLat = (lat: number, step = 5): Vec3[] => {
  const out: Vec3[] = [];
  for (let lon = -180; lon <= 180; lon += step) out.push(vec(lat, lon));
  return out;
};
const MERIDIANS: Vec3[][] = [];
for (let lon = -180; lon < 180; lon += 30) {
  const line: Vec3[] = [];
  for (let lat = -90; lat <= 90; lat += 6) line.push(vec(lat, lon));
  MERIDIANS.push(line);
}
const EQUATOR = circleAtLat(0);
const PARALLELS = [-60, -30, 30, 60].map((lat) => circleAtLat(lat));

/* raised flight arcs */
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
  /** Sphere fill */
  sphere: string;
  /** Outline and graticule */
  ink: string;
  line: string;
  accent: string;
  /** City labels: highlighter stroke and its text */
  label: string;
  labelInk: string;
}

/** Rounded rectangle path (the highlighter stroke behind a city name). */
function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/**
 * Fine-line globe; a dot travels Bucharest → Paris → Nagoya while the camera follows.
 * Returns a draw function for useCanvasLoop and reports the city currently reached.
 */
export function createGlobe(onCity: (city: CityIndex | null) => void) {
  let elapsed = 0;
  let rot = -0.35;
  let lastCity: CityIndex | null | undefined;
  const lineBatches = new Map<number, number[]>();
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
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    /* sphere */
    ctx.globalAlpha = 1;
    ctx.fillStyle = colors.sphere;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.fill();

    /* graticule, batched by depth into a few strokes: the far side fades */
    lineBatches.clear();
    const p0: Vec3 = [0, 0, 0];
    const p1: Vec3 = [0, 0, 0];
    const addLine = (line: Vec3[], weight: number) => {
      const first = line[0];
      if (!first) return;
      project(first, p0);
      for (let i = 1; i < line.length; i++) {
        const v = line[i];
        if (!v) continue;
        project(v, p1);
        const z = (p0[2] + p1[2]) / 2;
        const bi = z <= 0 ? 0 : Math.min(BUCKETS - 1, 1 + Math.floor(z * (BUCKETS - 1)));
        const key = bi * 100 + Math.round(weight * 10);
        let batch = lineBatches.get(key);
        if (!batch) {
          batch = [];
          lineBatches.set(key, batch);
        }
        batch.push(p0[0], p0[1], p1[0], p1[1]);
        p0[0] = p1[0];
        p0[1] = p1[1];
        p0[2] = p1[2];
      }
    };
    MERIDIANS.forEach((m) => addLine(m, 0.8));
    PARALLELS.forEach((c) => addLine(c, 0.8));
    addLine(EQUATOR, 1.2);
    ctx.strokeStyle = colors.line;
    lineBatches.forEach((b, key) => {
      const bi = Math.floor(key / 100);
      ctx.globalAlpha = bi === 0 ? 0.35 : 0.55 + 0.45 * (bi / (BUCKETS - 1));
      ctx.lineWidth = (key % 100) / 10;
      ctx.beginPath();
      for (let j = 0; j < b.length; j += 4) {
        ctx.moveTo(b[j] ?? 0, b[j + 1] ?? 0);
        ctx.lineTo(b[j + 2] ?? 0, b[j + 3] ?? 0);
      }
      ctx.stroke();
    });

    /* outline */
    ctx.globalAlpha = 0.55;
    ctx.strokeStyle = colors.ink;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.stroke();

    /* flight arcs: dotted full route, solid part already flown */
    ctx.strokeStyle = colors.accent;
    ARCS.forEach((arc, leg) => {
      const done = st.leg > leg || (st.leg === -1 && st.at > leg) ? 1 : st.leg === leg ? ease(st.progress) : 0;
      /* the part of the route behind the globe is not drawn */
      ctx.beginPath();
      let pen = false;
      arc.forEach((v) => {
        project(v, a);
        const front = a[2] > -0.08;
        if (front && pen) ctx.lineTo(a[0], a[1]);
        else if (front) ctx.moveTo(a[0], a[1]);
        pen = front;
      });
      ctx.setLineDash([1, 5]);
      ctx.lineWidth = 1.6;
      ctx.globalAlpha = 0.7;
      ctx.stroke();
      ctx.setLineDash([]);
      if (done > 0) {
        const n = Math.round(60 * done);
        ctx.beginPath();
        let on = false;
        for (let i = 0; i <= n; i++) {
          const v = arc[i];
          if (!v) continue;
          project(v, a);
          const front = a[2] > -0.08;
          if (front && on) ctx.lineTo(a[0], a[1]);
          else if (front) ctx.moveTo(a[0], a[1]);
          on = front;
        }
        ctx.lineWidth = 2.2;
        ctx.globalAlpha = 1;
        ctx.stroke();
      }
    });

    /* cities, each name on a highlighter stroke */
    ctx.font = '500 12.5px -apple-system, BlinkMacSystemFont, system-ui, sans-serif';
    ctx.textBaseline = "middle";
    POINTS.forEach((v, i) => {
      project(v, a);
      const [x, y, z] = a;
      if (z < -0.05) return;
      const active = st.leg === -1 && st.at === i;
      ctx.globalAlpha = 1;
      ctx.fillStyle = colors.accent;
      ctx.beginPath();
      ctx.arc(x, y, active ? 4.5 : 3.4, 0, Math.PI * 2);
      ctx.fill();
      if (active && animate) {
        const pr = (elapsed * 1.2) % 1;
        ctx.globalAlpha = 1 - pr;
        ctx.strokeStyle = colors.accent;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(x, y, 4 + pr * 16, 0, Math.PI * 2);
        ctx.stroke();
      }
      const label = labels[i] ?? "";
      const tw = ctx.measureText(label).width;
      const pad = 6;
      let right = x > cx;
      if (!right && x - 12 - tw - pad * 2 < 2) right = true;
      if (right && x + 12 + tw + pad * 2 > w - 2) right = false;
      const lx = right ? x + 10 : x - 10 - tw - pad * 2;
      const ly = y - 22;
      ctx.globalAlpha = Math.min(1, 0.5 + z);
      ctx.fillStyle = colors.label;
      roundRect(ctx, lx, ly, tw + pad * 2, 20, 4);
      ctx.fill();
      ctx.fillStyle = colors.labelInk;
      ctx.textAlign = "left";
      ctx.fillText(label, lx + pad, ly + 10.5);
    });

    /* traveller with a soft halo */
    if (st.leg >= 0) {
      const k = ease(st.progress);
      const hgt = 1 + 0.18 * Math.sin(Math.PI * k);
      const v = slerp(point(st.leg), point(st.leg + 1), k);
      project([v[0] * hgt, v[1] * hgt, v[2] * hgt], a);
      const behind = a[2] < -0.08;
      ctx.globalAlpha = behind ? 0.08 : 0.2;
      ctx.fillStyle = colors.accent;
      ctx.beginPath();
      ctx.arc(a[0], a[1], 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = behind ? 0.35 : 1;
      ctx.beginPath();
      ctx.arc(a[0], a[1], 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = colors.sphere;
      ctx.beginPath();
      ctx.arc(a[0], a[1], 1.8, 0, Math.PI * 2);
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
