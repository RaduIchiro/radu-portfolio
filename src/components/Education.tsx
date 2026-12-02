import { useState } from "react";
import type { CityIndex } from "../content";
import { usePrefs } from "../hooks/usePrefs";
import { cx } from "../lib/css";
import { Globe } from "./Globe";
import { Window } from "./Window";
import styles from "./Education.module.css";

/** Education: a map window, the journey globe on the left and the three steps on the right. */
export function Education() {
  const { t } = usePrefs();
  const [city, setCity] = useState<CityIndex | null>(null);
  return (
    <Window id="education" file={t.education.file} title={t.education.title}>
      <div className={styles.layout}>
        <Globe onCity={setCity} />
        <ol className={styles.steps}>
          {t.education.items.map((item) => (
            <li key={item.city} className={cx(styles.step, city === item.city && styles.on)}>
              <span className={cx("hl hl-blue", styles.city)}>{t.education.cities[item.city]}</span>
              <span className={cx("num", styles.when)}>{item.when}</span>
              <h3>{item.title}</h3>
              <p>{item.org}</p>
            </li>
          ))}
        </ol>
      </div>
    </Window>
  );
}
