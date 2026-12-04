import { useEffect, useRef, useState, type CSSProperties } from "react";
import { EDUCATION_PLACES } from "../data/experiencePlaces";
import { PLACES } from "../data/places";
import { useInView } from "../hooks/useInView";
import { usePrefs } from "../hooks/usePrefs";
import { cx } from "../lib/css";
import { globeBus } from "../lib/globeBus";
import { AppWindow } from "./AppWindow";
import styles from "./Education.module.css";

/**
 * Education: large glass panels side by side (institution, years, place). While the section is on
 * screen, the globe visits each school's city in turn, starting with Nagoya (NUCB), and the panel of
 * the city in view glows. Hovering or focusing a panel takes the globe there.
 */
export function Education() {
  const { t, lang, paused } = usePrefs();
  const items = t.education.items;
  const ref = useRef<HTMLDivElement>(null);
  const live = useInView(ref, { threshold: 0.3 });
  const [on, setOn] = useState(0);
  const [held, setHeld] = useState(false);

  useEffect(() => {
    const place = EDUCATION_PLACES[items[on]?.city ?? 2];
    if (live && place) globeBus.setItemFocus("education", place);
  }, [on, live, items]);
  useEffect(() => {
    if (!live || paused || held || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => setOn((v) => (v + 1) % items.length), 4200);
    return () => window.clearInterval(id);
  }, [live, paused, held, items.length]);

  return (
    <AppWindow id="education" align="right">
      <div ref={ref} className={styles.panels} onPointerLeave={() => setHeld(false)}>
        {items.map((item, i) => {
          const place = PLACES.find((p) => p.id === EDUCATION_PLACES[item.city]);
          return (
            <article
              key={item.city}
              className={cx("glass", styles.panel, on === i && styles.on)}
              data-reveal=""
              style={{ "--rd": `${i * 90}ms` } as CSSProperties}
              tabIndex={0}
              onPointerEnter={() => {
                setHeld(true);
                setOn(i);
              }}
              onFocus={() => {
                setHeld(true);
                setOn(i);
              }}
              onBlur={() => setHeld(false)}
            >
              <span className={styles.place}>
                <span className={styles.redDot} aria-hidden="true" />
                {place?.name[lang] ?? t.education.cities[item.city]}
              </span>
              <p className={cx("num", styles.when)}>{item.when}</p>
              <h3 className={styles.what}>{item.title}</h3>
              <p className={styles.org}>{item.org}</p>
            </article>
          );
        })}
      </div>
    </AppWindow>
  );
}
