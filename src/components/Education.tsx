import { useState } from "react";
import type { CityIndex } from "../content";
import { usePrefs } from "../hooks/usePrefs";
import { cx } from "../lib/css";
import { Globe } from "./Globe";
import { DecoDivider } from "./DecoDivider";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";
import styles from "./Education.module.css";

export function Education() {
  const { t } = usePrefs();
  const [city, setCity] = useState<CityIndex | null>(null);

  return (
    <section className="band" id="education">
      <DecoDivider />
      <div className="wrap">
        <SectionHeading kicker={t.education.kicker} title={t.education.title} align="left" />
        <div className={styles.layout}>
          <Reveal>
            <Globe onCity={setCity} />
          </Reveal>
          <div className={styles.tickets}>
            {t.education.items.map((item) => (
              <Reveal key={item.city} className={cx(styles.ticket, city === item.city && styles.on)}>
                <span className={styles.glow} aria-hidden="true" />
                <div className={styles.when}>{item.when}</div>
                <h3>{item.title}</h3>
                <p>{item.org}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
