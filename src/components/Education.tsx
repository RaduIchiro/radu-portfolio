import { useRef, useState } from "react";
import type { CityIndex } from "../content";
import { useInView } from "../hooks/useInView";
import { usePrefs } from "../hooks/usePrefs";
import { cx, type CSSVars } from "../lib/css";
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
  /* the pins drop one after the other the first time the route is on screen */
  const routeRef = useRef<HTMLOListElement>(null);
  const dropped = useInView(routeRef, { threshold: 0.3, once: true });

  const sidebar = (
    <>
      <p className={side.label}>{t.education.route}</p>
      <ol ref={routeRef} className={cx(side.list, styles.route, dropped && styles.drop)}>
        {route.map((item, n) => (
          <li key={item.city} className={styles.stop} data-on={city === item.city ? "" : undefined} style={{ "--n": n } as CSSVars}>
            {/* outer span drops once; the inner head hops each time the globe reaches this city */}
            <span className={styles.pin} aria-hidden="true">
              <i />
            </span>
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
