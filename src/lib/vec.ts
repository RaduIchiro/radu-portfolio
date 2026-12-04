export type V3 = [number, number, number];
export const RAD = Math.PI / 180;

export const toVec = (lat: number, lon: number): V3 => [Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD), Math.cos(lat * RAD) * Math.cos(lon * RAD)];
export const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const norm = (a: V3): V3 => {
  const n = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / n, a[1] / n, a[2] / n];
};
export const angle = (a: V3, b: V3) => Math.acos(Math.max(-1, Math.min(1, dot(a, b))));
/** Lat/lon (degrees) of a unit vector */
export const latLon = (v: V3) => ({ lat: Math.asin(Math.max(-1, Math.min(1, v[1]))) / RAD, lon: Math.atan2(v[0], v[2]) / RAD });

/**
 * Spherical interpolation between two directions: the rotation follows the great circle, at constant
 * speed, with no flips (the same path a quaternion slerp of the globe's orientation takes, without roll).
 */
export function slerp(a: V3, b: V3, t: number): V3 {
  const d = angle(a, b);
  if (d < 1e-5) return b;
  const s = Math.sin(d);
  const wa = Math.sin((1 - t) * d) / s;
  const wb = Math.sin(t * d) / s;
  return norm([wa * a[0] + wb * b[0], wa * a[1] + wb * b[1], wa * a[2] + wb * b[2]]);
}

/** CSS-style cubic-bezier(x1, y1, x2, y2) easing */
export function bezier(x1: number, y1: number, x2: number, y2: number) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const sx = (t: number) => ((ax * t + bx) * t + cx) * t;
  const sy = (t: number) => ((ay * t + by) * t + cy) * t;
  const dx = (t: number) => (3 * ax * t + 2 * bx) * t + cx;
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 6; i++) {
      const e = sx(t) - x;
      const d = dx(t);
      if (Math.abs(e) < 1e-5 || !d) break;
      t -= e / d;
    }
    return sy(Math.max(0, Math.min(1, t)));
  };
}
