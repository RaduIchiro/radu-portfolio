import { usePrefs } from "../hooks/usePrefs";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";
import styles from "./About.module.css";

export function About() {
  const { t } = usePrefs();
  return (
    <section className="band" id="about">
      <div className="wrap">
        <SectionHeading kicker={t.about.kicker} title={t.about.title} align="left" />
        <div className={styles.grid}>
          <Reveal as="p" className={styles.big}>
            {t.about.short}
          </Reveal>
          <Reveal>
            {t.about.long.map((p) => (
              <p key={p} className={styles.p}>
                {p}
              </p>
            ))}
            <ul className={styles.facts}>
              {t.about.facts.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
