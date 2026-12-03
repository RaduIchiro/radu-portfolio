import { useEffect } from "react";
import { useMediaQuery, useReducedMotion } from "./useMediaQuery";

/**
 * Stiffness of the move (1/s). The move is a critically damped spring: it covers most of the
 * distance in about 0.45 s and lands exactly on the section without overshoot. A new move started
 * during a move keeps the current speed, so redirecting it never jolts.
 */
const SPRING = 8.5;
/** Wheel distance (px) a gesture needs before it moves to the next section (a light brush is ignored). */
const THRESHOLD = 80;
/** A pause this long between wheel events marks a new gesture. */
const QUIET_MS = 200;

/** Height of the menu bar plus a small gap, like scroll-padding-top in global.css. */
const headerHeight = () => (parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--menubar-h")) || 32) + 16;
/** Top of an element in page coordinates, ignoring transforms (entrance animations move things a little). */
const pageTop = (el: HTMLElement) => {
  let y = 0;
  for (let e: HTMLElement | null = el; e; e = e.offsetParent as HTMLElement | null) y += e.offsetTop;
  return y;
};
/** Scroll without the smooth CSS behaviour of <html>, so each frame lands exactly where asked. */
const jump = (y: number) => window.scrollTo({ top: y, behavior: "instant" });

/** Every position the page can rest on: each section's top, the bottom of sections taller than the screen, and the very end. */
function restPositions(): number[] {
  const header = headerHeight();
  const view = window.innerHeight;
  const max = Math.max(0, document.documentElement.scrollHeight - view);
  const out = new Set<number>([0, Math.round(max)]);
  document.querySelectorAll<HTMLElement>("main > section").forEach((s) => {
    const y = pageTop(s);
    const top = Math.max(0, Math.round(y - header));
    out.add(Math.min(top, max));
    const bottom = Math.round(y + s.offsetHeight - view);
    if (bottom > top + 60) out.add(Math.min(bottom, max));
  });
  return [...out].sort((a, b) => a - b);
}

/**
 * On computers (mouse or trackpad), the page only ever moves from one section to the next: the
 * wheel never scrolls freely, one gesture moves exactly one section, and the page stops exactly on
 * it. Trackpad inertia is absorbed, but a fresh swipe during that inertia is still recognised.
 * Keyboard and in-page links move the same way. Touch screens keep normal scrolling; links still
 * glide there. With "reduce motion", moves are instant.
 */
export function useSmoothScroll(): void {
  const sectionMode = useMediaQuery("(pointer: fine) and (min-height: 560px)");
  const reduced = useReducedMotion();

  useEffect(() => {
    let raf = 0;
    let moving = false;
    /* where the current move is heading, and its speed right now (px/s) */
    let goal = 0;
    let vel = 0;
    /* after a move: swallow the rest of the gesture (and its inertia) until a pause or a new swipe */
    let draining = false;
    let lastWheel = 0;
    let lastAbs = 0;
    let acc = 0;

    const stopMove = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      moving = false;
      vel = 0;
    };

    const moveTo = (rawTarget: number) => {
      const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const target = Math.max(0, Math.min(max, Math.round(rawTarget)));
      /* start from where the page is now, at the speed it is moving */
      const v0 = raf ? vel : 0;
      stopMove();
      goal = target;
      const x0 = window.scrollY;
      const d0 = x0 - target;
      if (Math.abs(d0) < 1) return;
      if (reduced) {
        jump(target);
        return;
      }
      const b = v0 + SPRING * d0;
      const t0 = performance.now();
      moving = true;
      const step = (now: number) => {
        const t = (now - t0) / 1000;
        const decay = Math.exp(-SPRING * t);
        const x = target + (d0 + b * t) * decay;
        vel = (b - SPRING * (d0 + b * t)) * decay;
        const remaining = Math.abs(x - target);
        /* the last couple of pixels are imperceptible: land exactly and stop */
        if (remaining < 2.5 && Math.abs(vel) < 200) {
          jump(target);
          raf = 0;
          moving = false;
          vel = 0;
          return;
        }
        /* near the end the page already accepts the next gesture, so it never feels stuck */
        moving = remaining > 40;
        jump(x);
        raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    };

    const nearestIndex = (stops: number[]) => {
      const y = window.scrollY;
      let best = 0;
      stops.forEach((v, i) => {
        if (Math.abs(v - y) < Math.abs((stops[best] ?? 0) - y)) best = i;
      });
      return best;
    };

    /** Move one stop up or down from the stop the page is on (or heading to, during a move). */
    const step = (dir: 1 | -1) => {
      const stops = restPositions();
      const ahead = raf ? stops.indexOf(goal) : -1;
      const i = ahead >= 0 ? ahead : nearestIndex(stops);
      const target = stops[Math.max(0, Math.min(stops.length - 1, i + dir))];
      if (target !== undefined) moveTo(target);
    };

    const onWheel = (e: WheelEvent) => {
      if (!sectionMode || e.ctrlKey || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
      e.preventDefault();
      const now = performance.now();
      const abs = Math.abs(e.deltaY);
      const pause = now - lastWheel > QUIET_MS;
      /* inertia only ever decays; a clear rise in speed means the user swiped again */
      const freshSwipe = abs > 6 && abs > lastAbs * 1.6;
      lastWheel = now;
      lastAbs = abs;

      /* during a move, only a new swipe counts: it carries on to the next section */
      if (moving && !freshSwipe) return;
      if (draining) {
        if (!pause && !freshSwipe) return;
        draining = false;
        acc = 0;
      }
      if (pause) acc = 0;
      acc += e.deltaY;
      if (Math.abs(acc) < THRESHOLD) return;
      const dir = acc > 0 ? 1 : -1;
      acc = 0;
      draining = true;
      step(dir);
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      const el = e.target as HTMLElement | null;
      if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return;
      if (e.key === " " && el?.closest("button, a, [role=button]")) return;
      const down = e.key === "ArrowDown" || e.key === "PageDown" || (e.key === " " && !e.shiftKey);
      const up = e.key === "ArrowUp" || e.key === "PageUp" || (e.key === " " && e.shiftKey);
      if (down || up) {
        e.preventDefault();
        /* a held key does not race through the page: it waits for the current move */
        if (!(e.repeat && moving)) step(down ? 1 : -1);
      } else if (e.key === "Home" || e.key === "End") {
        e.preventDefault();
        const stops = restPositions();
        moveTo(e.key === "Home" ? 0 : (stops[stops.length - 1] ?? 0));
      }
    };

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const link = (e.target as HTMLElement | null)?.closest<HTMLAnchorElement>('a[href^="#"]');
      const id = link?.getAttribute("href")?.slice(1);
      const section = id ? document.getElementById(id) : null;
      if (!link || !section) return;
      e.preventDefault();
      moveTo(id === "top" ? 0 : pageTop(section) - headerHeight());
      history.replaceState(null, "", `#${id}`);
    };

    /* a touch takes over immediately */
    const onTouch = () => moving && stopMove();

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    window.addEventListener("touchstart", onTouch, { passive: true });
    return () => {
      stopMove();
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick);
      window.removeEventListener("touchstart", onTouch);
    };
  }, [sectionMode, reduced]);
}
