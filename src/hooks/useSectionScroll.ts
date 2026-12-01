import { useEffect } from "react";
import { useMediaQuery, useReducedMotion } from "./useMediaQuery";

/** Wheel distance (px) a gesture needs before the page moves to the next section. */
const THRESHOLD = 40;
/** A pause this long between wheel events marks the start of a new gesture. */
const QUIET_MS = 200;

const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/* longer trips take a little longer, within a calm range */
const durationFor = (distance: number) => Math.min(1500, Math.max(1000, 700 + Math.abs(distance) * 0.35));

const headerHeight = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) || 64;
const sectionTops = () => Array.from(document.querySelectorAll<HTMLElement>("main > section"));
const maxScroll = () => document.documentElement.scrollHeight - window.innerHeight;

/**
 * Section-by-section scrolling with one eased glide for the wheel (mouse and trackpad on large
 * screens), the keyboard and in-page links. Touch screens keep free native scrolling; links still
 * glide there. With "reduce motion", links and keys jump instantly and the wheel stays native.
 */
export function useSectionScroll(): void {
  const wheelMode = useMediaQuery("(min-width: 821px) and (min-height: 620px) and (pointer: fine)");
  const reduced = useReducedMotion();

  useEffect(() => {
    let raf = 0;
    let gliding = false;
    let glideEnd = 0;
    let lastWheel = 0;
    let acc = 0;
    /* true after a glide until the gesture that caused it (and its trackpad inertia) has ended */
    let draining = false;

    const stopGlide = () => {
      cancelAnimationFrame(raf);
      gliding = false;
    };

    const glideTo = (rawTop: number) => {
      const top = Math.max(0, Math.min(maxScroll(), Math.round(rawTop)));
      stopGlide();
      if (reduced) {
        window.scrollTo(0, top);
        return;
      }
      const start = window.scrollY;
      const distance = top - start;
      if (Math.abs(distance) < 1) return;
      const duration = durationFor(distance);
      const t0 = performance.now();
      gliding = true;
      glideEnd = t0 + duration;
      const step = (now: number) => {
        const t = Math.min(1, (now - t0) / duration);
        window.scrollTo(0, start + distance * easeInOutCubic(t));
        if (t < 1) raf = requestAnimationFrame(step);
        else gliding = false;
      };
      raf = requestAnimationFrame(step);
    };

    /** Index of the section whose top is at or just above the top of the screen. */
    const currentIndex = (list: HTMLElement[], header: number) => {
      const y = window.scrollY;
      let index = 0;
      list.forEach((s, i) => {
        if (s.offsetTop - header <= y + 8) index = i;
      });
      return index;
    };

    const go = (dir: 1 | -1): boolean => {
      const list = sectionTops();
      const header = headerHeight();
      const index = currentIndex(list, header);
      const current = list[index];
      if (!current) return false;
      const y = window.scrollY;
      const top = current.offsetTop - header;
      /* going up from inside a section first returns to its top */
      if (dir < 0 && y - top > 8) {
        glideTo(top);
        return true;
      }
      const target = list[index + dir];
      if (target) {
        glideTo(target.offsetTop - header);
        return true;
      }
      if (dir > 0 && y < maxScroll() - 1) {
        glideTo(maxScroll());
        return true;
      }
      return false;
    };

    const onWheel = (e: WheelEvent) => {
      if (!wheelMode || reduced || e.ctrlKey || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
      const now = performance.now();
      const quiet = now - lastWheel > QUIET_MS;
      lastWheel = now;

      /* while gliding, and while the gesture that started it is still sending events, hold the page */
      if (gliding || now < glideEnd) {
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

      /* only a section taller than the screen is scrolled natively, until its edge */
      const list = sectionTops();
      const header = headerHeight();
      const current = list[currentIndex(list, header)];
      if (current && current.offsetHeight > window.innerHeight - header + 4) {
        const y = window.scrollY;
        const top = current.offsetTop - header;
        const bottom = current.offsetTop + current.offsetHeight;
        const dir = e.deltaY > 0 ? 1 : -1;
        if ((dir > 0 && bottom - (y + window.innerHeight) > 2) || (dir < 0 && y - top > 2)) {
          acc = 0;
          return;
        }
      }

      e.preventDefault();
      if (quiet) acc = 0;
      acc += e.deltaY;
      if (Math.abs(acc) < THRESHOLD) return;
      const dir = acc > 0 ? 1 : -1;
      acc = 0;
      if (go(dir)) draining = true;
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      const el = e.target as HTMLElement | null;
      if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return;
      const down = e.key === "ArrowDown" || e.key === "PageDown" || (e.key === " " && !e.shiftKey);
      const up = e.key === "ArrowUp" || e.key === "PageUp" || (e.key === " " && e.shiftKey);
      if (e.key === " " && el && el.closest("button, a, [role=button]")) return;
      if (down || up) {
        if (gliding) {
          e.preventDefault();
          return;
        }
        if (go(down ? 1 : -1)) e.preventDefault();
      } else if (e.key === "Home") {
        e.preventDefault();
        glideTo(0);
      } else if (e.key === "End") {
        e.preventDefault();
        glideTo(maxScroll());
      }
    };

    /* in-page links (#about, #table…) use the same glide */
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const link = (e.target as HTMLElement | null)?.closest<HTMLAnchorElement>('a[href^="#"]');
      if (!link) return;
      const id = link.getAttribute("href")?.slice(1);
      const target = id ? document.getElementById(id) : null;
      if (!target) return;
      e.preventDefault();
      glideTo(id === "top" ? 0 : target.offsetTop - headerHeight());
      history.replaceState(null, "", `#${id}`);
    };

    /* a touch or scrollbar drag takes over immediately */
    const onUserTakeover = () => {
      if (gliding) stopGlide();
      glideEnd = 0;
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    window.addEventListener("touchstart", onUserTakeover, { passive: true });
    window.addEventListener("mousedown", onUserTakeover, { passive: true });
    return () => {
      stopGlide();
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick);
      window.removeEventListener("touchstart", onUserTakeover);
      window.removeEventListener("mousedown", onUserTakeover);
    };
  }, [wheelMode, reduced]);
}
