import type { SkillGroup } from "../content";
import { usePrefs } from "../hooks/usePrefs";
import type { CSSVars } from "../lib/css";
import { DecoDivider } from "./DecoDivider";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";
import styles from "./SkillsMenu.module.css";

/** One Art déco panel, written like a speakeasy menu: name, dotted leader, note. */
function SkillPanel({ group, index }: { group: SkillGroup; index: number }) {
  return (
    <article className={styles.panel} style={{ "--c": group.color } as CSSVars}>
      <header className={styles.head}>
        <span className={styles.num}>{String(index + 1).padStart(2, "0")}</span>
        <h3>{group.title}</h3>
      </header>
      <ul className={styles.list}>
        {group.items.map((skill, i) => (
          <li key={skill.name} style={{ "--i": i } as CSSVars}>
            <span className={styles.name}>{skill.name}</span>
            <span className={styles.leader} aria-hidden="true" />
            {skill.note && <span className={styles.note}>{skill.note}</span>}
          </li>
        ))}
      </ul>
    </article>
  );
}

export function SkillsMenu() {
  const { t } = usePrefs();
  return (
    <section className="band" id="skills">
      <DecoDivider />
      <div className="wrap">
        <SectionHeading kicker={t.skills.kicker} title={t.skills.title} />
        <div className={styles.grid}>
          {t.skills.groups.map((group, i) => (
            <Reveal key={group.color} className={styles.cell}>
              <SkillPanel group={group} index={i} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
