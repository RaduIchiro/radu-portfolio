import { useEffect, useRef, useState } from "react";
import { SETTINGS } from "../content";
import { useInView } from "../hooks/useInView";
import { usePrefs } from "../hooks/usePrefs";
import { cx } from "../lib/css";
import { ArrowRightIcon, ChevronIcon } from "./Icons";
import { WorldClock } from "./WorldClock";
import styles from "./Hero.module.css";

/** Date and time in Nagoya, refreshed every 15 seconds (text only). */
function useNagoyaNow(lang: string) {
  const read = () => {
    const now = new Date();
    const locale = lang === "fr" ? "fr-FR" : "en-GB";
    return {
      date: new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "long", timeZone: "Asia/Tokyo" }).format(now),
      time: new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: "Asia/Tokyo" }).format(now)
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

/** Home screen drawn as a lock screen: Nagoya date and time, photo, name, two widgets. */
export function Hero() {
  const { t, lang, paused } = usePrefs();
  const ref = useRef<HTMLElement>(null);
  const live = useInView(ref);
  const { date, time } = useNagoyaNow(lang);
  const fullName = `${SETTINGS.name1} ${SETTINGS.name2}`;

  return (
    <section ref={ref} className={cx(styles.lock, live && "live")} aria-labelledby="hero-title">
      <div className={cx("wrap", styles.inner)}>
        <div className={styles.clock}>
          <p className={styles.date}>
            <span>Nagoya</span> · {date}
          </p>
          <p className={styles.time}>{time}</p>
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
        </div>

        <a className={styles.unlock} href="#about">
          <ChevronIcon className={cx("loop", styles.chev)} />
          {t.hero.unlock}
        </a>
      </div>
    </section>
  );
}
