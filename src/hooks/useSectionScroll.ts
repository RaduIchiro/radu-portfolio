import { useEffect } from "react";
import { useMediaQuery, useReducedMotion } from "./useMediaQuery";

const THRESHOLD = 40;
/** Length of one section-to-section glide. */
const DURATION_MS = 1150;
const LOCK_MS = DURATION_MS + 150;
const QUIET_MS = 180;

/* gentle start, gentle landing */
const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/**
 * Glides the page to `top` with an eased curve. Native smooth scrolling is too abrupt, and CSS
 * snapping would fight a frame-by-frame scroll, so snapping is paused for the glide.
 */
function glideTo(top: number, onDone: () => void): () => void {
  const root = document.documentElement;
  const start = window.scrollY;
  const distance = top - start;
  const t0 = performance.now();
  let raf = 0;
  root.style.scrollSnapType = "none";
  root.style.scrollBehavior = "auto";

  const finish = () => {
    root.style.scrollSnapType = "";
    root.style.scrollBehavior = "";
    onDone();
  };
  const step = (now: number) => {
    const t = Math.min(1, (now - t0) / DURATION_MS);
    window.scrollTo(0, start + distance * easeInOutCubic(t));
    if (t < 1) raf = requestAnimationFrame(step);
    else finish();
  };
  raf = requestAnimationFrame(step);
  return () => {
    cancelAnimationFrame(raf);
    finish();
  };
}

/**
 * On large screens with a mouse or trackpad, one wheel or swipe gesture moves exactly one section.
 * A section taller than the screen is scrolled normally until its edge is reached.
 * Keyboard and touch scrolling keep the native CSS scroll snapping.
 */
export function useSectionScroll(): void {
  const large = useMediaQuery("(min-width: 821px) and (min-height: 620px) and (pointer: fine)");
  const reduced = useReducedMotion();
  const enabled = large && !reduced;

  useEffect(() => {
    if (!enabled) return;

    let lockedUntil = 0;
    let lastWheel = 0;
    let acc = 0;
    /* true from a jump until the gesture's trackpad inertia has died out */
    let draining = false;
    let cancelGlide: (() => void) | null = null;

    const headerHeight = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) || 64;
    const sections = () => Array.from(document.querySelectorAll<HTMLElement>("main > section"));

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
      const now = performance.now();
      const quiet = now - lastWheel > QUIET_MS;
      lastWheel = now;

      /* during a jump, and until the gesture's inertia dies out, swallow the wheel */
      if (now < lockedUntil) {
        e.preventDefault();
        return;
      }
      if (draining) {
        if (!quiet) {
          e.preventDefault();
          return;
        }
        draining = false;
      }

      const list = sections();
      if (!list.length) return;
      const header = headerHeight();
      const y = window.scrollY;
      const view = window.innerHeight;
      const dir = e.deltaY > 0 ? 1 : -1;

      /* the section currently under the top of the screen */
      let index = 0;
      list.forEach((s, i) => {
        if (s.offsetTop - header <= y + 4) index = i;
      });
      const current = list[index];
      if (!current) return;
      const top = current.offsetTop - header;
      const bottom = current.offsetTop + current.offsetHeight;

      /* inside a tall section: scroll normally until its edge */
      const roomBelow = bottom - (y + view) > 2;
      const roomAbove = y - top > 2;
      if ((dir > 0 && roomBelow) || (dir < 0 && roomAbove)) return;

      const target = list[index + dir];
      if (!target) {
        /* past the last section the footer is reached normally */
        if (dir > 0) return;
        e.preventDefault();
        return;
      }

      e.preventDefault();
      if (quiet) acc = 0;

      acc += e.deltaY;
      if (Math.abs(acc) < THRESHOLD) return;
      acc = 0;
      draining = true;
      lockedUntil = now + LOCK_MS;
      cancelGlide = glideTo(target.offsetTop - header, () => {
        cancelGlide = null;
      });
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      window.removeEventListener("wheel", onWheel);
      cancelGlide?.();
    };
  }, [enabled]);
}
