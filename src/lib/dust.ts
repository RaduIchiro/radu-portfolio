export interface Particle {
  x: number;
  y: number;
  r: number;
  v: number;
  phase: number;
  wobble: number;
}

export const createParticles = (count: number): Particle[] =>
  Array.from({ length: count }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 0.6 + Math.random() * 1.5,
    v: 0.012 + Math.random() * 0.03,
    phase: Math.random() * Math.PI * 2,
    wobble: 0.002 + Math.random() * 0.004
  }));

const SPRITE_SIZE = 32;
const sprites = new Map<string, HTMLCanvasElement>();

/** A round gold point with a soft halo, rendered once per colour. */
function sprite(color: string): HTMLCanvasElement {
  const cached = sprites.get(color);
  if (cached) return cached;
  const c = document.createElement("canvas");
  c.width = c.height = SPRITE_SIZE;
  const ctx = c.getContext("2d");
  if (ctx) {
    const h = SPRITE_SIZE / 2;
    const g = ctx.createRadialGradient(h, h, 0, h, h, h);
    g.addColorStop(0, color);
    g.addColorStop(0.18, color);
    g.addColorStop(0.35, `${color}66`);
    g.addColorStop(1, `${color}00`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(h, h, h, 0, Math.PI * 2);
    ctx.fill();
  }
  sprites.set(color, c);
  return c;
}

/** Advances (when `move`) and draws gold sparkles. Positions are 0..1 of the canvas. */
export function drawDust(ctx: CanvasRenderingContext2D, particles: Particle[], dt: number, width: number, height: number, color: string, move: boolean): void {
  ctx.clearRect(0, 0, width, height);
  const img = sprite(color);
  for (const p of particles) {
    if (move) {
      p.y -= p.v * dt;
      p.phase += 1.8 * dt;
      p.x += Math.sin(p.phase) * p.wobble * dt * 6;
      if (p.y < -0.02) {
        p.y = 1.02;
        p.x = Math.random();
      }
    }
    const size = p.r * 7;
    ctx.globalAlpha = 0.3 + 0.6 * (0.5 + 0.5 * Math.sin(p.phase * 1.7));
    ctx.drawImage(img, p.x * width - size / 2, p.y * height - size / 2, size, size);
  }
  ctx.globalAlpha = 1;
}
