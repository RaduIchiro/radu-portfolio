import { useRef } from "react";
import { SETTINGS } from "../content";
import { useInView } from "../hooks/useInView";
import { usePrefs } from "../hooks/usePrefs";
import { CityClocks } from "./CityClocks";
import { ContactButtons } from "./ContactButtons";
import { Monogram } from "./Monogram";
import { Reveal } from "./Reveal";
import { SunRays } from "./SunRays";
import styles from "./Hero.module.css";
import { cx } from "../lib/css";

export function Hero() {
  const { t, paused, togglePaused } = usePrefs();
  const ref = useRef<HTMLElement>(null);
  const onScreen = useInView(ref);
  /* animations also stop while the hero is scrolled out of view */
  const still = paused || !onScreen;
  const fullName = `${SETTINGS.name1} ${SETTINGS.name2}`;

  return (
    <section ref={ref} className={styles.hero}>
      <SunRays />
      <div className={cx("wrap", styles.grid)}>
        <Reveal>
          <div className="eyebrow">{t.eyebrow}</div>
          <h1 className={styles.title}>
            {SETTINGS.name1}
            <span className={cx(styles.shine, still && styles.paused)}>
              {SETTINGS.name2}
              <span className={styles.band} aria-hidden="true">
                <span className={styles.bandInner}>{SETTINGS.name2}</span>
              </span>
            </span>
          </h1>
          <p className={styles.status}>
            {t.statusTitle}
            <span>{t.statusPlace}</span>
          </p>
          <p className={styles.lede}>{t.lede}</p>
          <div className="cta">
            <a className="btn btn-primary" href="#table">
              {t.ctaWork}
            </a>
          </div>
          <ContactButtons variant="links" />
        </Reveal>

        <div className={styles.stage}>
          <div className={styles.photo}>
            <div className={styles.arch}>
              <div className={styles.archInner}>
                {SETTINGS.photo ? <img src={SETTINGS.photo} alt={fullName} /> : <Monogram initials={SETTINGS.initials} paused={still} />}
              </div>
            </div>
            <button className={styles.pause} type="button" aria-pressed={paused} aria-label={paused ? t.play : t.pause} title={paused ? t.play : t.pause} onClick={togglePaused}>
              {paused ? (
                <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true">
                  <path d="M4 2.5v11l9-5.5z" fill="currentColor" />
                </svg>
              ) : (
                <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true">
                  <rect x="3.5" y="2.5" width="3" height="11" rx="0.6" fill="currentColor" />
                  <rect x="9.5" y="2.5" width="3" height="11" rx="0.6" fill="currentColor" />
                </svg>
              )}
            </button>
          </div>
          <CityClocks paused={still} />
        </div>
      </div>
    </section>
  );
}
