import { useState } from "react";
import type { CityIndex } from "../content";
import { usePrefs } from "../hooks/usePrefs";
import { cx } from "../lib/css";
import { AppWindow } from "./AppWindow";
import { Globe } from "./Globe";
import side from "./Side.module.css";
import styles from "./Education.module.css";

/** Education, drawn as the Maps app: the route in the sidebar, the journey globe as the map. */
export function Education() {
  const { t } = usePrefs();
  const [city, setCity] = useState<CityIndex | null>(null);
  /* chronological order for the route: Bucharest, then Paris, then Nagoya */
  const route = [...t.education.items].sort((a, b) => a.city - b.city);

  const sidebar = (
    <>
      <p className={side.label}>{t.education.route}</p>
      <ol className={cx(side.list, styles.route)}>
        {route.map((item) => (
          <li key={item.city} className={styles.stop} data-on={city === item.city ? "" : undefined}>
            <span className={styles.pin} aria-hidden="true" />
            <span className={styles.text}>
              <span className={styles.city}>{t.education.cities[item.city]}</span>
              <span className={cx("num", styles.when)}>{item.when}</span>
              <span className={styles.what}>{item.title}</span>
              <span className={styles.org}>{item.org}</span>
            </span>
          </li>
        ))}
      </ol>
    </>
  );

  return (
    <AppWindow id="education" sidebar={sidebar}>
      <div className={styles.map}>
        <Globe onCity={setCity} />
      </div>
    </AppWindow>
  );
}
