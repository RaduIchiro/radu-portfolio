import { useEffect, useRef, type CSSProperties, type RefObject } from "react";
import { SETTINGS } from "../content";
import { GLOBE_VIEW, PLACES, ROUTE } from "../data/places";
import { useInView } from "../hooks/useInView";
import { usePrefs } from "../hooks/usePrefs";
import { cx } from "../lib/css";
import { AsciiGlobe } from "./AsciiGlobe";
import { ArrowRightIcon } from "./Icons";
import styles from "./Hero.module.css";

/**
 * Unlock: while the page scrolls away from the hero, its content slides up and fades. Only when the
 * hero fits the window, never with "reduce motion". Transform and opacity only.
 */
function useUnlock(section: RefObject<HTMLElement>, target: RefObject<HTMLElement>) {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const sec = section.current;
      const el = target.current;
      if (!sec || !el) return;
      const h = sec.offsetHeight;
      if (h > window.innerHeight + 2) {
        el.style.transform = "";
        el.style.opacity = "";
        return;
      }
      const p = Math.min(1, Math.max(0, window.scrollY / (h * 0.75)));
      el.style.transform = p ? `translateY(${(-p * 120).toFixed(1)}px)` : "";
      el.style.opacity = p ? String(1 - p) : "";
    };
    const ask = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", ask);
    };
  }, [section, target]);
}

/** Coordinates of the route, as written under the globe */
const COORDS = ROUTE.map((id) => PLACES.find((p) => p.id === id))
  .filter((p) => !!p)
  .map((p) => `${Math.abs(p.lat).toFixed(2)}°${p.lat >= 0 ? "N" : "S"} ${Math.abs(p.lon).toFixed(2)}°${p.lon >= 0 ? "E" : "W"}`)
  .join(" → ");

/** Home: name, one line, two buttons and key facts on the left; a rotating text-character globe on the right. */
export function Hero() {
  const { t, lang, theme, paused } = usePrefs();
  const ref = useRef<HTMLElement>(null);
  const live = useInView(ref);
  const innerRef = useRef<HTMLDivElement>(null);
  useUnlock(ref, innerRef);
  const h = t.hero;

  return (
    <section ref={ref} id="home" className={cx(styles.hero, live && "live")} aria-labelledby="hero-title">
      <div ref={innerRef} className={cx("wrap", styles.inner)}>
        <div className={styles.copy}>
          <p className={cx(styles.eyebrow, styles.rise)} style={{ "--i": 0 } as CSSProperties}>
            <span className={styles.redDot} aria-hidden="true" />
            {h.eyebrow}
          </p>
          <h1 id="hero-title" className={cx(styles.name, styles.rise)} style={{ "--i": 1 } as CSSProperties}>
            <span>{SETTINGS.name1}</span> <span className={styles.second}>{SETTINGS.name2}</span>
          </h1>
          <p className={cx(styles.lede, styles.rise)} style={{ "--i": 2 } as CSSProperties}>
            {h.lede}
          </p>
          <div className={cx(styles.buttons, styles.rise)} style={{ "--i": 3 } as CSSProperties}>
            <a className={styles.primary} href="#experience">
              {h.cta}
              <ArrowRightIcon />
            </a>
            <a className={styles.secondary} href="#contact">
              {h.contact}
            </a>
          </div>
          <dl className={cx(styles.specs, styles.rise)} style={{ "--i": 4 } as CSSProperties}>
            {h.specs.map((s) => (
              <div key={s.label}>
                <dt>{s.label}</dt>
                <dd>{s.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className={styles.stage}>
          <AsciiGlobe
            className={styles.globe}
            places={PLACES}
            route={ROUTE}
            view={GLOBE_VIEW}
            paused={paused || !live}
            theme={theme}
            lang={lang}
            label={h.globeLabel}
            nowWord={h.now.toUpperCase()}
          />
        </div>

        <a className={styles.unlock} href="#about">
          <span className={styles.mouse} aria-hidden="true">
            <span className={cx("loop", styles.wheel)} />
          </span>
          {h.unlock}
        </a>
        <p className={styles.coords} aria-hidden="true">
          {COORDS}
        </p>
      </div>
    </section>
  );
}
