import { useEffect, useState } from "react";
import { usePrefs } from "../hooks/usePrefs";
import { useReducedMotion } from "../hooks/useMediaQuery";
import styles from "./CityClocks.module.css";

/** Time zones in the same order as the education cities: Bucharest, Paris, Nagoya. */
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

function Clock({ city, time, showSeconds }: { city: string; time: Time; showSeconds: boolean }) {
  /* angles keep growing through the day, so a hand never spins backwards at :00 */
  const hourAngle = time.h * 30 + time.m * 0.5;
  const minuteAngle = (time.h * 60 + time.m) * 6 + time.s * 0.1;
  const secondAngle = (time.h * 3600 + time.m * 60 + time.s) * 6;
  return (
    <figure className={styles.clock}>
      <svg viewBox="0 0 100 100" className={styles.face} aria-hidden="true">
        <circle cx="50" cy="50" r="47" className={styles.bezel} />
        <circle cx="50" cy="50" r="41" className={styles.dial} />
        {/* Art déco sunburst behind the hands */}
        {TICKS.map((i) => (
          <line key={`r${i}`} x1="50" y1="50" x2="50" y2="22" className={styles.ray} transform={`rotate(${i * 30 + 15} 50 50)`} />
        ))}
        {TICKS.map((i) => (
          <rect
            key={`t${i}`}
            x={i % 3 === 0 ? 48.6 : 49.3}
            y="11"
            width={i % 3 === 0 ? 2.8 : 1.4}
            height={i % 3 === 0 ? 8 : 5}
            className={styles.tick}
            transform={`rotate(${i * 30} 50 50)`}
          />
        ))}
        <g className={styles.hand} style={{ transform: `rotate(${hourAngle}deg)` }}>
          <path d="M50 54 L47.6 50 L50 27 L52.4 50 Z" className={styles.hour} />
        </g>
        <g className={styles.hand} style={{ transform: `rotate(${minuteAngle}deg)` }}>
          <path d="M50 55 L48.4 50 L50 16 L51.6 50 Z" className={styles.minute} />
        </g>
        {showSeconds && (
          <g className={styles.hand} style={{ transform: `rotate(${secondAngle}deg)` }}>
            <line x1="50" y1="58" x2="50" y2="15" className={styles.second} />
          </g>
        )}
        <circle cx="50" cy="50" r="2.6" className={styles.pin} />
      </svg>
      <figcaption>
        <span className={styles.city}>{city}</span>
        <span className={styles.digits}>
          {pad(time.h)}:{pad(time.m)}
        </span>
      </figcaption>
    </figure>
  );
}

/** Three small Art déco clocks showing the live time in the three cities of the journey. */
export function CityClocks({ paused }: { paused: boolean }) {
  const { t } = usePrefs();
  const reduced = useReducedMotion();
  const [times, setTimes] = useState(() => readTimes(new Date()));

  useEffect(() => {
    setTimes(readTimes(new Date()));
    if (paused) return;
    const id = window.setInterval(() => setTimes(readTimes(new Date())), reduced ? 30_000 : 1000);
    return () => window.clearInterval(id);
  }, [paused, reduced]);

  return (
    <div className={styles.row} role="group" aria-label={t.education.cities.join(" · ")}>
      {ZONES.map((zone, i) => {
        const time = times[i];
        const city = t.education.cities[i];
        return time && city ? <Clock key={zone} city={city} time={time} showSeconds={!reduced} /> : null;
      })}
    </div>
  );
}
