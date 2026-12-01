import { useEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

/* Ease-out: the page answers the gesture at once and lands softly. Ease-in-out curves start slowly,
   which reads as lag ("heavy"); ease-out keeps the momentum the user just gave. */
const easeOutQuart = (t: number) => 1 - Math.pow(1 - t, 4);

/** Length of the settle onto a section, in seconds. */
const SNAP_DURATION = 0.85;
/** Pause after the last wheel event before settling (short, so it never feels delayed). */
const SNAP_DEBOUNCE_MS = 140;
/**
 * Movement a gesture needs before it counts as "go to the next section": 15 % of the screen
 * height, at least 120 px. Anything smaller is a nudge and the page glides back into place.
 */
const intentPx = () => Math.max(120, window.innerHeight * 0.15);

const headerHeight = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) || 64;

/** Every position the page can rest on: each section's top, the bottom of tall sections, and the very end. */
function restPositions(): number[] {
  const header = headerHeight();
  const view = window.innerHeight;
  const max = document.documentElement.scrollHeight - view;
  const out = new Set<number>([0, Math.max(0, Math.round(max))]);
  document.querySelectorAll<HTMLElement>("main > section").forEach((s) => {
    const top = Math.max(0, Math.round(s.offsetTop - header));
    out.add(Math.min(top, max));
    const bottom = Math.round(s.offsetTop + s.offsetHeight - view);
    /* a section much taller than the screen also gets a stop at its bottom */
    if (bottom > top + 60) out.add(Math.min(bottom, max));
  });
  return [...out].sort((a, b) => a - b);
}

/**
 * Smooth scrolling with Lenis (interpolated wheel and trackpad, so the page follows the hand
 * immediately). When a gesture ends, the page settles on exactly one section further in the
 * gesture's direction, measured from where the gesture started, so a strong swipe never skips a
 * section. Touch keeps native scrolling. Respects "reduce motion". Keyboard and in-page links
 * use the same settle.
 */
export function useSmoothScroll(): void {
  useEffect(() => {
    const lenis = new Lenis({
      autoRaf: true,
      lerp: 0.12,
      smoothWheel: true,
      syncTouch: false,
      respectReducedMotion: true,
      /* the header offset comes from CSS scroll-padding-top */
      anchors: { duration: 1, easing: easeOutQuart }
    });

    let stops = restPositions();
    const nearestStop = (y: number) => stops.reduce((best, v) => (Math.abs(v - y) < Math.abs(best - y) ? v : best), stops[0] ?? 0);

    const settle = (target: number) => lenis.scrollTo(target, { duration: SNAP_DURATION, easing: easeOutQuart, lock: true });

    /* where the current gesture started, and the settle timer */
    let gestureStart: number | null = null;
    let settleTimer = 0;
    let settling = false;

    const onVirtualScroll = ({ event }: { event: Event }) => {
      if (event.type !== "wheel" || settling) return;
      if (gestureStart === null) gestureStart = nearestStop(lenis.scroll);
      window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(() => {
        const start = gestureStart ?? nearestStop(lenis.scroll);
        gestureStart = null;
        const moved = lenis.targetScroll - start;
        const intent = intentPx();
        let target = start;
        if (moved > intent) target = stops.find((v) => v > start + 4) ?? start;
        else if (moved < -intent) target = [...stops].reverse().find((v) => v < start - 4) ?? start;
        if (Math.abs(target - lenis.targetScroll) < 1) return;
        settling = true;
        lenis.scrollTo(target, {
          duration: SNAP_DURATION,
          easing: easeOutQuart,
          lock: true,
          onComplete: () => {
            settling = false;
          }
        });
        /* safety: never stay locked if the settle is interrupted */
        window.setTimeout(() => {
          settling = false;
        }, SNAP_DURATION * 1000 + 100);
      }, SNAP_DEBOUNCE_MS);
    };
    lenis.on("virtual-scroll", onVirtualScroll);

    const refreshSnaps = () => {
      stops = restPositions();
    };

    let resizeTimer = 0;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        lenis.resize();
        refreshSnaps();
      }, 150);
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(document.body);

    /* keyboard: one section per key press, same settle as the wheel */
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      const el = e.target as HTMLElement | null;
      if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return;
      if (e.key === " " && el?.closest("button, a, [role=button]")) return;
      const down = e.key === "ArrowDown" || e.key === "PageDown" || (e.key === " " && !e.shiftKey);
      const up = e.key === "ArrowUp" || e.key === "PageUp" || (e.key === " " && e.shiftKey);
      let target: number | undefined;
      if (down) target = stops.find((v) => v > lenis.targetScroll + 4);
      else if (up) target = [...stops].reverse().find((v) => v < lenis.targetScroll - 4);
      else if (e.key === "Home") target = 0;
      else if (e.key === "End") target = stops[stops.length - 1];
      else return;
      e.preventDefault();
      if (target !== undefined) settle(target);
    };
    window.addEventListener("keydown", onKey);

    return () => {
      window.removeEventListener("keydown", onKey);
      window.clearTimeout(resizeTimer);
      window.clearTimeout(settleTimer);
      ro.disconnect();
      lenis.off("virtual-scroll", onVirtualScroll);
      lenis.destroy();
    };
  }, []);
}
