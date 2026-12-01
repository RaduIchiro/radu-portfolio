import { useEffect } from "react";
import { useMediaQuery, useReducedMotion } from "./useMediaQuery";

const THRESHOLD = 30;
const LOCK_MS = 900;
const QUIET_MS = 180;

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
      window.scrollTo({ top: target.offsetTop - header, behavior: "smooth" });
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    return () => window.removeEventListener("wheel", onWheel);
  }, [enabled]);
}
