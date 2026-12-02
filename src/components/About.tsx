import { usePrefs } from "../hooks/usePrefs";
import { Window } from "./Window";
import styles from "./About.module.css";

/** About: a text document, the long version on a sheet of paper, key facts highlighted. */
export function About() {
  const { t } = usePrefs();
  return (
    <Window id="about" file={t.about.file} title={t.about.title}>
      <div className={styles.grid}>
        <div>
          <p className={styles.short}>{t.about.short}</p>
          <ul className={styles.facts}>
            {t.about.facts.map((f) => (
              <li key={f.text} className={`hl hl-${f.ink}`}>
                {f.text}
              </li>
            ))}
          </ul>
        </div>
        <div className={styles.paper}>
          {t.about.long.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      </div>
    </Window>
  );
}
