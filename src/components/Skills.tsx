import { usePrefs } from "../hooks/usePrefs";
import { Reveal } from "./Reveal";
import { Window } from "./Window";
import styles from "./Skills.module.css";

/** Skills by category, each one a highlighter label with its source. No invented levels. */
export function Skills() {
  const { t } = usePrefs();
  return (
    <Window id="skills" file={t.skills.file} title={t.skills.title} intro={t.skills.intro}>
      <div className={styles.grid}>
        {t.skills.groups.map((group, i) => (
          <Reveal key={group.title} className={styles.group}>
            <h3 className={styles.head}>
              <span className={styles.n}>{String(i + 1).padStart(2, "0")}</span>
              {group.title}
            </h3>
            <ul className={styles.list}>
              {group.items.map((skill) => (
                <li key={skill.name}>
                  <span className={`hl hl-${group.ink}`}>{skill.name}</span>
                  {skill.note && <span className={styles.note}>{skill.note}</span>}
                </li>
              ))}
            </ul>
          </Reveal>
        ))}
      </div>
    </Window>
  );
}
