import { useLayoutEffect, useRef, useState } from "react";
import { setScrollLocked } from "../hooks/useSmoothScroll";
import { globeBus } from "../lib/globeBus";
import { LOGO_SLATS } from "./Logo";
import styles from "./Loader.module.css";

const EASE_OUT = "cubic-bezier(0.22, 1, 0.36, 1)";
/* the camera accelerates into the logo, like a push-in */
const EASE_PUSH = "cubic-bezier(0.7, 0, 0.84, 0)";
/* logo drawing: centre of its box, and the centre of the left middle slat (the window we fly through) */
const LOGO_CX = 215.5;
const LOGO_CY = 208.5;
const LOGO_H = 270;
const DOOR_X = 186;

/**
 * Opening of the site. The logo's slats rise into place on a dark veil; then the white fades out of
 * the slats, which become windows onto the page behind, and the camera pushes into the logo until a
 * window fills the screen: the site is entered through the logo. The veil is one SVG with the logo
 * cut out of it (a mask), scaled as a single layer: transform and opacity only, at 60 fps.
 * With "reduce motion" the logo fades in, then the veil fades out.
 */
export function Loader() {
  const [gone, setGone] = useState(false);
  const [size] = useState(() => ({ w: window.innerWidth, h: window.innerHeight }));
  const svgRef = useRef<SVGSVGElement>(null);

  const k = Math.min(size.h * 0.15, size.w * 0.3, 130) / LOGO_H;
  const T = `translate(${size.w / 2} ${size.h / 2}) scale(${k}) translate(${-LOGO_CX} ${-LOGO_CY})`;

  useLayoutEffect(() => {
    const root = document.documentElement;
    const svg = svgRef.current;
    if (!svg) return;
    const veil = svg.querySelector<SVGElement>("[data-veil]")!;
    const mark = svg.querySelector<SVGElement>("[data-mark]")!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    root.dataset.loading = "";
    setScrollLocked(true);
    const anims: Animation[] = [];
    const timers: number[] = [];
    const play = (el: Element, kf: Keyframe[], o: KeyframeAnimationOptions) => {
      const a = el.animate(kf, { fill: "both", ...o });
      anims.push(a);
      return a;
    };
    const reveal = () => {
      delete root.dataset.loading;
      setScrollLocked(false);
      globeBus.setReady();
    };

    if (reduced) {
      play(mark, [{ opacity: 0 }, { opacity: 1 }], { duration: 300 });
      timers.push(
        window.setTimeout(() => {
          reveal();
          play(svg, [{ opacity: 1 }, { opacity: 0 }], { duration: 400 }).onfinish = () => setGone(true);
        }, 800),
      );
    } else {
      /* 1. the slats rise in, centre pair first */
      mark.querySelectorAll("[data-slat]").forEach((g) => {
        const i = Number((g as SVGGElement).dataset.slat);
        play(g, [{ opacity: 0, transform: "translateY(22px) scaleY(0.4)" }, { opacity: 1, transform: "none" }], { duration: 820, delay: 120 + i * 120, easing: EASE_OUT });
      });
      /* 2. push in through the logo */
      timers.push(
        window.setTimeout(() => {
          reveal();
          const D = 1250;
          /* how far: until the slat (about 30 units wide) is wider than the screen many times over */
          const scale = Math.max(size.w, size.h) / (28 * k) * 2.2;
          svg.style.transformOrigin = `${size.w / 2 + (DOOR_X - LOGO_CX) * k}px ${size.h / 2}px`;
          play(svg, [{ transform: "scale(1)" }, { transform: `scale(${scale.toFixed(1)})` }], { duration: D, easing: EASE_PUSH });
          /* the white leaves the slats first: they turn into windows onto the page */
          play(mark, [{ opacity: 1 }, { opacity: 0 }], { duration: 380, easing: "ease-out" });
          /* the veil itself thins out at the end, so nothing is left at the edges */
          play(veil, [{ opacity: 1 }, { opacity: 1, offset: 0.6 }, { opacity: 0 }], { duration: D, easing: "linear" }).onfinish = () => setGone(true);
          /* the page behind comes forward to meet the camera */
          const main = document.querySelector("main");
          if (main) play(main, [{ transform: "scale(1.12)", opacity: 0.55 }, { transform: "none", opacity: 1 }], { duration: D + 250, easing: EASE_OUT, fill: "none" });
        }, 1550),
      );
    }

    return () => {
      timers.forEach((t) => window.clearTimeout(t));
      anims.forEach((a) => a.cancel());
      delete root.dataset.loading;
      setScrollLocked(false);
      globeBus.setReady();
    };
  }, [k, size]);

  if (gone) return null;
  return (
    <svg ref={svgRef} className={styles.loader} width={size.w} height={size.h} viewBox={`0 0 ${size.w} ${size.h}`} aria-hidden="true">
      <defs>
        <mask id="loader-cut" maskUnits="userSpaceOnUse" x="0" y="0" width={size.w} height={size.h}>
          <rect width={size.w} height={size.h} fill="#fff" />
          <g transform={T} fill="#000">
            {LOGO_SLATS.map((d) => (
              <g key={d}>
                <path d={d} />
                <path d={d} transform="matrix(-1 0 0 1 431 0)" />
              </g>
            ))}
          </g>
        </mask>
      </defs>
      {/* the veil, with the logo cut out of it */}
      <rect data-veil="" className={styles.veil} width={size.w} height={size.h} mask="url(#loader-cut)" />
      {/* the white logo, filling the cut-outs until the push-in */}
      <g data-mark="" className={styles.mark}>
        <g transform={T}>
          {LOGO_SLATS.map((d, i) => (
            <g key={d} data-slat={i}>
              <path d={d} />
              <path d={d} transform="matrix(-1 0 0 1 431 0)" />
            </g>
          ))}
        </g>
      </g>
    </svg>
  );
}
