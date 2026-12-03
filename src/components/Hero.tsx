import { useEffect, useRef, useState, type RefObject } from "react";
import { SETTINGS } from "../content";
import { useInView } from "../hooks/useInView";
import { useMediaQuery, useReducedMotion } from "../hooks/useMediaQuery";
import { usePrefs } from "../hooks/usePrefs";
import { cx } from "../lib/css";
import { ArrowRightIcon, ChevronIcon } from "./Icons";
import { AppIcon } from "./Objects";
import { Route } from "./Route";
import { Tour } from "./Tour";
import { WorldClock } from "./WorldClock";
import styles from "./Hero.module.css";

/** Date and time in Nagoya, refreshed every 15 seconds (text only). */
function useNagoyaNow(lang: string) {
  const read = () => {
    const now = new Date();
    const locale = lang === "fr" ? "fr-FR" : "en-GB";
    return {
      date: new Intl.DateTimeFormat(locale, {
        weekday: "long",
        day: "numeric",
        month: "long",
        timeZone: "Asia/Tokyo",
      }).format(now),
      time: new Intl.DateTimeFormat(locale, {
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
        timeZone: "Asia/Tokyo",
      }).format(now),
    };
  };
  const [value, setValue] = useState(read);
  useEffect(() => {
    setValue(read());
    const id = window.setInterval(() => setValue(read()), 15000);
    return () => window.clearInterval(id);
  }, [lang]);
  return value;
}

/**
 * Unlock: while the page scrolls away from the lock screen, its content slides up and fades, like
 * a phone being unlocked. Only when the lock screen fits the window (computers), never with
 * "reduce motion". Transform and opacity only.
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
      el.style.transform = p ? `translateY(${(-p * 140).toFixed(1)}px) scale(${(1 - p * 0.05).toFixed(4)})` : "";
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

/** Home screen drawn as a lock screen: Nagoya date and time, photo, name, two widgets. */
export function Hero() {
  const { t, lang, paused } = usePrefs();
  const ref = useRef<HTMLElement>(null);
  const live = useInView(ref);
  const innerRef = useRef<HTMLDivElement>(null);
  useUnlock(ref, innerRef);
  const { date, time } = useNagoyaNow(lang);
  /* the plane leaves its widget for a tour of the screen only where there is room for the postcards */
  const roomy = useMediaQuery("(min-width: 1100px) and (min-height: 720px)");
  const reduced = useReducedMotion();
  const tour = roomy && !reduced;
  const fullName = `${SETTINGS.name1} ${SETTINGS.name2}`;
  /* the hint beside the notification: in 2.5 s after the page opens (the notification has landed), out 3 s later */
  const [hint, setHint] = useState(false);
  useEffect(() => {
    const on = window.setTimeout(() => setHint(true), 2500);
    const off = window.setTimeout(() => setHint(false), 5500);
    return () => {
      window.clearTimeout(on);
      window.clearTimeout(off);
    };
  }, []);

  return (
    <section ref={ref} id="home" className={cx(styles.lock, live && "live")} aria-labelledby="hero-title">
      {/* living wallpaper: three soft lights drifting slowly behind the lock screen */}
      <div className={styles.lights} aria-hidden="true">
        <span className={cx("loop", styles.light)} />
        <span className={cx("loop", styles.light)} />
        <span className={cx("loop", styles.light)} />
      </div>
      {tour && <Tour scope={ref} running={live && !paused} />}
      <div ref={innerRef} className={cx("wrap", styles.inner)}>
        <div className={styles.noticeWrap}>
          <a className={styles.notice} href="#contact">
            <AppIcon id="contact" className={styles.noticeIcon} />
            <span className={styles.noticeText}>
              <span className={styles.noticeHead}>
                <b>{t.hero.notice.app}</b>
                <span>{t.hero.notice.when}</span>
              </span>
              <span className={styles.noticeFrom}>{fullName}</span>
            </span>
          </a>
          {/* a hint next to the notification, shown for 3 seconds once it has landed */}
          <p className={styles.noticeHint} data-show={hint ? "" : undefined} role="status">
            {hint ? t.hero.notice.hint : ""}
          </p>
        </div>

        <div className={styles.clock}>
          <p className={styles.date}>
            <span>Nagoya</span> · {date}
          </p>
          <p className={styles.time}>
            {/* each digit is keyed by its value: when the minute changes, only the new digits slide in */}
            {time.split("").map((ch, i) => (
              <span key={`${i}-${ch}`} className={ch === ":" ? styles.colon : styles.digit}>
                {ch}
              </span>
            ))}
          </p>
        </div>

        <div className={styles.grid}>
          <WorldClock live={live && !paused} className={styles.widget} />

          <div className={styles.who}>
            {SETTINGS.photo && <img className={styles.avatar} src={SETTINGS.photo} alt={fullName} width={600} height={800} />}
            <h1 id="hero-title" className={styles.name}>
              {fullName}
            </h1>
            <p className={styles.role}>
              {t.hero.role} <span>· {t.hero.place}</span>
            </p>
            <p className={styles.lede}>{t.hero.lede}</p>
            <a className={styles.cta} href="#experience">
              {t.hero.cta}
              <ArrowRightIcon />
            </a>
          </div>

          <div className={styles.stack}>
            <div className={cx(styles.widget, styles.glance)}>
              <p className={styles.glanceTitle}>{t.hero.glanceTitle}</p>
              <ul>
                {t.about.facts.map((f) => (
                  <li key={f.text}>
                    <span className={styles.dot} style={{ background: `var(--hl-${f.ink})` }} aria-hidden="true" />
                    {f.text}
                  </li>
                ))}
              </ul>
            </div>
            <Route live={live} tour={tour} className={styles.widget} />
          </div>
        </div>

        <a className={styles.unlock} href="#about">
          <ChevronIcon className={cx("loop", styles.chev)} />
          {t.hero.unlock}
        </a>
      </div>
    </section>
  );
}
