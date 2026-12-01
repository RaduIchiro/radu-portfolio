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

/* engraved lines of the armillary sphere, as unit-sphere polylines, computed once */
const OBLIQUITY = rad(23.4);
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
const MINOR_CIRCLES = [circleAtLat(23.4), circleAtLat(-23.4), circleAtLat(66.6, 8), circleAtLat(-66.6, 8)];
/* ecliptic band: the equator tilted by the Earth's obliquity, drawn as two close rings with ticks */
const eclipticPoint = (t: number, r: number): Vec3 => [Math.sin(t) * r, -Math.cos(t) * Math.sin(OBLIQUITY) * r, Math.cos(t) * Math.cos(OBLIQUITY) * r];
const ECLIPTIC_OUTER: Vec3[] = [];
const ECLIPTIC_INNER: Vec3[] = [];
const ECLIPTIC_TICKS: [Vec3, Vec3][] = [];
for (let i = 0; i <= 72; i++) {
  const t = (i / 72) * Math.PI * 2;
  ECLIPTIC_OUTER.push(eclipticPoint(t, 1.06));
  ECLIPTIC_INNER.push(eclipticPoint(t, 1.0));
  if (i % 2 === 0 && i < 72) ECLIPTIC_TICKS.push([eclipticPoint(t, 1.0), eclipticPoint(t, i % 6 === 0 ? 1.06 : 1.03)]);
}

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

    /* sphere sits a little high to leave room for its stand */
    const R = Math.min(w, h) * 0.3;
    const cx = w / 2;
    const cy = h * 0.43;
    const project = (v: Vec3, out: Vec3): Vec3 => {
      const x = v[0] * cR + v[2] * sR;
      const z0 = -v[0] * sR + v[2] * cR;
      out[0] = cx + x * R;
      out[1] = cy - (v[1] * COS_T - z0 * SIN_T) * R;
      out[2] = v[1] * SIN_T + z0 * COS_T;
      return out;
    };
    const gold = colors.gold;

    ctx.clearRect(0, 0, w, h);
    ctx.lineCap = "round";
    ctx.strokeStyle = gold;
    ctx.fillStyle = gold;

    /* ----- stand (fixed): cradle, stem and stepped Art déco base ----- */
    const ringR = R * 1.2;
    ctx.globalAlpha = 0.9;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(cx, cy + ringR);
    ctx.lineTo(cx, cy + ringR + R * 0.32);
    ctx.stroke();
    const baseY = cy + ringR + R * 0.32;
    const steps = [0.22, 0.38, 0.56];
    steps.forEach((s, i) => {
      const y = baseY + i * R * 0.08;
      ctx.beginPath();
      ctx.moveTo(cx - R * s, y);
      ctx.lineTo(cx + R * s, y);
      ctx.stroke();
    });
    ctx.globalAlpha = 0.5;
    ctx.lineWidth = 1;
    for (let i = 1; i <= 3; i++) {
      ctx.beginPath();
      ctx.arc(cx, baseY, R * 0.06 * i + R * 0.04, Math.PI, 0);
      ctx.stroke();
    }

    /* ----- horizon ring (fixed), back half: drawn before the sphere ----- */
    const hrx = ringR;
    const hry = ringR * SIN_T * 0.9;
    const band = R * 0.06;
    const horizon = (from: number, to: number, alpha: number) => {
      ctx.globalAlpha = alpha;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(cx, cy, hrx, hry, 0, from, to);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx, cy, hrx - band, hry - band * SIN_T, 0, from, to);
      ctx.stroke();
    };
    horizon(Math.PI, Math.PI * 2, 0.35);

    /* ----- meridian ring (fixed, upright): double ring with degree ticks ----- */
    ctx.globalAlpha = 0.85;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.arc(cx, cy, ringR - band, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 0.6;
    ctx.beginPath();
    for (let i = 0; i < 72; i++) {
      const t = (i / 72) * Math.PI * 2;
      const inner = ringR - (i % 6 === 0 ? band : band * 0.5);
      ctx.moveTo(cx + Math.cos(t) * inner, cy + Math.sin(t) * inner);
      ctx.lineTo(cx + Math.cos(t) * ringR, cy + Math.sin(t) * ringR);
    }
    ctx.stroke();

    /* ----- polar axis (fixed): rod with knobs ----- */
    const north = project([0, 1.32, 0], [0, 0, 0]);
    const south = project([0, -1.32, 0], [0, 0, 0]);
    ctx.globalAlpha = 0.8;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(north[0], north[1]);
    ctx.lineTo(south[0], south[1]);
    ctx.stroke();
    [north, south].forEach(([x, y]) => {
      ctx.beginPath();
      ctx.arc(x, y, 3, 0, Math.PI * 2);
      ctx.fill();
    });

    /* ----- small brass earth at the centre ----- */
    const earthR = R * 0.16;
    const eg = ctx.createRadialGradient(cx - earthR * 0.35, cy - earthR * 0.4, earthR * 0.1, cx, cy, earthR);
    eg.addColorStop(0, "#F3DC9A");
    eg.addColorStop(1, gold);
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = eg;
    ctx.beginPath();
    ctx.arc(cx, cy, earthR, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = gold;

    /* ----- rotating engraved rings, batched by depth into a few strokes ----- */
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
    MERIDIANS.forEach((m) => addLine(m, 0.5));
    MINOR_CIRCLES.forEach((c) => addLine(c, 0.6));
    addLine(EQUATOR, 1.4);
    addLine(ECLIPTIC_OUTER, 1.4);
    addLine(ECLIPTIC_INNER, 1.1);
    ECLIPTIC_TICKS.forEach(([a1, a2]) => addLine([a1, a2], 0.8));
    /* one stroke per (depth, line weight) pair */
    lineBatches.forEach((b, key) => {
      const bi = Math.floor(key / 100);
      ctx.globalAlpha = bi === 0 ? 0.12 : 0.25 + 0.6 * (bi / (BUCKETS - 1));
      ctx.lineWidth = (key % 100) / 10;
      ctx.beginPath();
      for (let j = 0; j < b.length; j += 4) {
        ctx.moveTo(b[j] ?? 0, b[j + 1] ?? 0);
        ctx.lineTo(b[j + 2] ?? 0, b[j + 3] ?? 0);
      }
      ctx.stroke();
    });

    /* ----- horizon ring, front half: over the sphere ----- */
    horizon(0, Math.PI, 0.85);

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
