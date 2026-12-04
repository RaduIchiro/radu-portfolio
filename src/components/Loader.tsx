import { useLayoutEffect, useRef, useState } from "react";
import { setScrollLocked } from "../hooks/useSmoothScroll";
import { globeBus } from "../lib/globeBus";
import { Logo } from "./Logo";
import styles from "./Loader.module.css";

const EASE_OUT = "cubic-bezier(0.22, 1, 0.36, 1)";
/* a long, soft landing, like a window settling into place on a Mac */
const EASE_FLIGHT = "cubic-bezier(0.32, 0.72, 0, 1)";

/**
 * Opening of the site: on a dark veil, the logo's six slats rise into place from the centre
 * outward; then the logo flies up into the top bar and lands exactly on the bar's own logo while
 * the veil lifts and the page settles forward. Transform and opacity only (compositor animations,
 * 60 fps); about two seconds. With "reduce motion" the logo simply fades in and the veil fades out.
 */
export function Loader() {
  const [gone, setGone] = useState(false);
  const veilRef = useRef<HTMLDivElement>(null);
  const markRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const root = document.documentElement;
    const veil = veilRef.current;
    const mark = markRef.current;
    if (!veil || !mark) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    root.dataset.loading = "";
    root.dataset.logoFlight = "";
    setScrollLocked(true);
    const anims: Animation[] = [];
    const timers: number[] = [];
    const play = (el: Element, k: Keyframe[], o: KeyframeAnimationOptions) => {
      const a = el.animate(k, { fill: "both", ...o });
      anims.push(a);
      return a;
    };

    const reveal = () => {
      delete root.dataset.loading;
      setScrollLocked(false);
      globeBus.setReady();
      const main = document.querySelector("main");
      if (main && !reduced) play(main, [{ transform: "scale(0.985) translateY(10px)", opacity: 0.4 }, { transform: "none", opacity: 1 }], { duration: 1000, easing: EASE_OUT, fill: "none" });
    };
    const finish = () => {
      delete root.dataset.logoFlight;
      setGone(true);
    };

    if (reduced) {
      play(mark, [{ opacity: 0 }, { opacity: 1 }], { duration: 300 });
      timers.push(
        window.setTimeout(() => {
          reveal();
          play(mark, [{ opacity: 1 }, { opacity: 0 }], { duration: 300 });
          play(veil, [{ opacity: 1 }, { opacity: 0 }], { duration: 400 }).onfinish = finish;
        }, 700),
      );
    } else {
      /* 1. the slats rise in, centre pair first */
      mark.querySelectorAll("[data-slat]").forEach((g) => {
        const i = Number((g as SVGGElement).dataset.slat);
        play(g, [{ opacity: 0, transform: "translateY(22px) scaleY(0.4)" }, { opacity: 1, transform: "none" }], { duration: 820, delay: 120 + i * 120, easing: EASE_OUT });
      });
      play(mark, [{ filter: "blur(10px)" }, { filter: "blur(0px)" }], { duration: 900, delay: 120, easing: EASE_OUT });
      /* 2. the logo flies into the top bar */
      timers.push(
        window.setTimeout(() => {
          const target = document.querySelector("[data-logo-target]")?.getBoundingClientRect();
          const src = mark.getBoundingClientRect();
          reveal();
          play(veil, [{ opacity: 1 }, { opacity: 0 }], { duration: 750, delay: 120, easing: "ease-out" });
          if (!target || !target.height) {
            play(mark, [{ opacity: 1 }, { opacity: 0 }], { duration: 400 }).onfinish = finish;
            return;
          }
          const dx = target.left + target.width / 2 - (src.left + src.width / 2);
          const dy = target.top + target.height / 2 - (src.top + src.height / 2);
          const s = target.height / src.height;
          play(mark, [{ transform: "translate(0, 0) scale(1)" }, { transform: `translate(${dx}px, ${dy}px) scale(${s})` }], { duration: 950, easing: EASE_FLIGHT }).onfinish = finish;
        }, 1450),
      );
    }

    return () => {
      timers.forEach((t) => window.clearTimeout(t));
      anims.forEach((a) => a.cancel());
      delete root.dataset.loading;
      delete root.dataset.logoFlight;
      setScrollLocked(false);
      globeBus.setReady();
    };
  }, []);

  if (gone) return null;
  return (
    <div className={styles.loader} aria-hidden="true">
      <div ref={veilRef} className={styles.veil} />
      <div ref={markRef} className={styles.mark}>
        <Logo className={styles.logo} />
      </div>
    </div>
  );
}
