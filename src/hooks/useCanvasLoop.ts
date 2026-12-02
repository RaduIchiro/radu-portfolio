import { useEffect, useRef, type RefObject } from "react";

export interface CanvasFrame {
  ctx: CanvasRenderingContext2D;
  /** Seconds since the previous frame (0 on a static redraw). */
  dt: number;
  /** CSS pixel size of the canvas. */
  width: number;
  height: number;
  dpr: number;
}

interface Options {
  /** When false, the canvas is drawn once and the loop stops. */
  animate: boolean;
  maxDpr?: number;
  /** Change this value to redraw at once (e.g. new colours or labels while paused). */
  version?: string;
}

/**
 * Runs `draw` on every animation frame while the canvas is on screen and `animate` is true.
 * Sizing is handled with a ResizeObserver, so `draw` never reads layout.
 */
export function useCanvasLoop(canvasRef: RefObject<HTMLCanvasElement>, draw: (frame: CanvasFrame) => void, { animate, maxDpr = 2, version = "" }: Options): void {
  const drawRef = useRef(draw);
  drawRef.current = draw;

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    let width = 0;
    let height = 0;
    let raf = 0;
    let last = 0;
    let visible = true;

    const render = (dt: number) => {
      if (!width || !height) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawRef.current({ ctx, dt, width, height, dpr });
    };

    const tick = (now: number) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      render(dt);
      raf = requestAnimationFrame(tick);
    };
    const start = () => {
      if (raf || !animate || !visible) return;
      last = 0;
      raf = requestAnimationFrame(tick);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    const resize = () => {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      render(0);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    const io =
      "IntersectionObserver" in window
        ? new IntersectionObserver(([entry]) => {
            visible = entry?.isIntersecting ?? true;
            if (visible) start();
            else stop();
          })
        : null;
    io?.observe(canvas);
    start();

    return () => {
      stop();
      ro.disconnect();
      io?.disconnect();
    };
  }, [canvasRef, animate, maxDpr, version]);
}
