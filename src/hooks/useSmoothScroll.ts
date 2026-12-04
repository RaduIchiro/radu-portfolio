import Lenis from "lenis";
import { useEffect } from "react";
import { onTick } from "../lib/ticker";
import { useReducedMotion } from "./useMediaQuery";

let current: Lenis | null = null;
let lockedNow = false;

/** Stop the page from scrolling (an open menu, the loader), and let it scroll again. */
export function setScrollLocked(locked: boolean): void {
  lockedNow = locked;
  if (locked) current?.stop();
  else current?.start();
  document.documentElement.style.overflow = locked ? "hidden" : "";
}

/** Height of the menu bar plus a small gap, like scroll-padding-top in global.css. */
const headerHeight = () => (parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--menubar-h")) || 32) + 16;

/**
 * Smooth, inertial scrolling (Lenis): the wheel and trackpad glide and settle instead of jumping,
 * and in-page links glide to their section. It runs on the page's single frame clock, before the
 * globe reads the scroll position, so the two never drift apart. Touch screens keep their native
 * scrolling; with "reduce motion" scrolling stays native and links jump.
 */
export function useSmoothScroll(): void {
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) return;
    const lenis = new Lenis({
      autoRaf: false,
      /* share of the remaining distance covered each frame: lower is silkier, higher snappier */
      lerp: 0.1,
      wheelMultiplier: 1,
      smoothWheel: true,
      anchors: false,
    });
    current = lenis;
    if (lockedNow) lenis.stop();
    const off = onTick((t) => lenis.raf(t), 0);

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const link = (e.target as HTMLElement | null)?.closest<HTMLAnchorElement>('a[href^="#"]');
      const id = link?.getAttribute("href")?.slice(1);
      const target = id === "top" ? 0 : id ? document.getElementById(id) : null;
      if (!link || target === null) return;
      e.preventDefault();
      lenis.scrollTo(target, { offset: target === 0 ? 0 : -headerHeight(), duration: 1.2, easing: (k) => 1 - Math.pow(1 - k, 4) });
      history.replaceState(null, "", `#${id}`);
    };
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("click", onClick);
      off();
      lenis.destroy();
      if (current === lenis) current = null;
    };
  }, [reduced]);
}
