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
    r: 0.5 + Math.random() * 1.6,
    v: 0.012 + Math.random() * 0.03,
    phase: Math.random() * Math.PI * 2,
    wobble: 0.002 + Math.random() * 0.004
  }));

/** Advances (when `move`) and draws gold sparkles. Positions are 0..1 of the canvas. */
export function drawDust(ctx: CanvasRenderingContext2D, particles: Particle[], dt: number, width: number, height: number, color: string, move: boolean): void {
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = color;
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
    ctx.globalAlpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(p.phase * 1.7));
    ctx.fillRect(p.x * width - p.r, p.y * height - p.r, p.r * 2, p.r * 2);
  }
  ctx.globalAlpha = 1;
}
