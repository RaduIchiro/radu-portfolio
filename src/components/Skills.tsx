import { useState } from "react";
import { usePrefs } from "../hooks/usePrefs";
import { AppWindow } from "./AppWindow";
import side from "./Side.module.css";
import styles from "./Skills.module.css";

/** Skills, drawn as the Settings app: categories in the sidebar, grouped inset lists on the right. */
export function Skills() {
  const { t } = usePrefs();
  const groups = t.skills.groups;
  const [focus, setFocus] = useState<number | null>(null);

  const pick = (i: number) => {
    setFocus(i);
    document.getElementById(`skills-group-${i}`)?.focus({ preventScroll: true });
  };

  const sidebar = (
    <ul className={side.list}>
      {groups.map((g, i) => (
        <li key={g.title}>
          <button type="button" className={side.item} aria-pressed={focus === i} onClick={() => pick(i)}>
            <span className={side.glyph} style={{ background: `var(--hl-${g.ink})`, color: "var(--hl-ink)" }} aria-hidden="true">
              {g.title.charAt(0)}
            </span>
            {g.title}
          </button>
        </li>
      ))}
    </ul>
  );

  return (
    <AppWindow id="skills" sidebar={sidebar} intro={t.skills.intro}>
      <div className={styles.groups}>
        {groups.map((g, i) => (
          <section
            key={g.title}
            id={`skills-group-${i}`}
            tabIndex={-1}
            className={styles.group}
            data-on={focus === i ? "" : undefined}
            aria-labelledby={`skills-group-${i}-title`}
          >
            <h3 id={`skills-group-${i}-title`} className={styles.head}>
              {g.title}
            </h3>
            <ul className={styles.list}>
              {g.items.map((s) => (
                <li key={s.name}>
                  <span className={styles.name}>
                    <span className={styles.dot} style={{ background: `var(--hl-${g.ink})` }} aria-hidden="true" />
                    {s.name}
                  </span>
                  {s.note && <span className={styles.note}>{s.note}</span>}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </AppWindow>
  );
}
