import { useEffect, useState } from "react";
import { useReducedMotion } from "../hooks/useMediaQuery";
import { usePrefs } from "../hooks/usePrefs";
import { cx } from "../lib/css";
import styles from "./WorldClock.module.css";

/** Time zones in the order of the journey: Bucharest, Paris, Nagoya (same order as CITIES). */
const ZONES = ["Europe/Bucharest", "Europe/Paris", "Asia/Tokyo"] as const;

interface Time {
  h: number;
  m: number;
  s: number;
}

const formatters = ZONES.map(
  (timeZone) => new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" })
);

function readTimes(now: Date): Time[] {
  return formatters.map((f) => {
    const parts = Object.fromEntries(f.formatToParts(now).map((p) => [p.type, p.value]));
    return { h: Number(parts.hour), m: Number(parts.minute), s: Number(parts.second) };
  });
}

const pad = (n: number) => String(n).padStart(2, "0");
const TICKS = Array.from({ length: 12 }, (_, i) => i);

function Dial({ time, seconds }: { time: Time; seconds: boolean }) {
  const hour = time.h * 30 + time.m * 0.5;
  const minute = time.m * 6 + time.s * 0.1;
  const second = time.s * 6;
  return (
    <svg viewBox="0 0 60 60" className={styles.dial} aria-hidden="true">
      <circle cx="30" cy="30" r="27" className={styles.face} />
      {TICKS.map((i) => (
        <line key={i} x1="30" y1="5.5" x2="30" y2={i % 3 === 0 ? 10 : 8} className={styles.tick} transform={`rotate(${i * 30} 30 30)`} />
      ))}
      <line x1="30" y1="32" x2="30" y2="16" className={styles.hour} transform={`rotate(${hour} 30 30)`} />
      <line x1="30" y1="33" x2="30" y2="9.5" className={styles.minute} transform={`rotate(${minute} 30 30)`} />
      {seconds && <line x1="30" y1="35" x2="30" y2="8" className={styles.second} transform={`rotate(${second} 30 30)`} />}
      <circle cx="30" cy="30" r="1.8" className={styles.pin} />
    </svg>
  );
}

/**
 * Desktop widget with the live time in the three cities of the journey. The second hand only ticks
 * while the widget is on screen and animations are on; otherwise the time refreshes every 30 s.
 */
export function WorldClock({ live, className }: { live: boolean; className?: string }) {
  const { t } = usePrefs();
  const reduced = useReducedMotion();
  const [times, setTimes] = useState(() => readTimes(new Date()));
  const ticking = live && !reduced;

  useEffect(() => {
    setTimes(readTimes(new Date()));
    const id = window.setInterval(() => setTimes(readTimes(new Date())), ticking ? 1000 : 30_000);
    return () => window.clearInterval(id);
  }, [ticking]);

  return (
    <div className={cx(styles.widget, className)} data-demo="widget">
      <div className={styles.top}>
        <span>{t.hero.widgetTitle}</span>
        <span className={styles.sub}>{t.hero.widgetSub}</span>
      </div>
      <ul className={styles.row}>
        {ZONES.map((zone, i) => {
          const time = times[i];
          const city = t.education.cities[i];
          if (!time || !city) return null;
          return (
            <li key={zone} className={styles.city} data-demo={i === 2 ? "clock" : undefined}>
              <Dial time={time} seconds={!reduced} />
              <span className={styles.name}>{city}</span>
              <span className={cx("num", styles.digits)}>
                {pad(time.h)}:{pad(time.m)}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
