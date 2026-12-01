import { useState } from "react";
import type { SkillGroup } from "../content";
import { useMediaQuery } from "../hooks/useMediaQuery";
import { usePrefs } from "../hooks/usePrefs";
import { cx, type CSSVars } from "../lib/css";
import { DecoDivider } from "./DecoDivider";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";
import styles from "./ChipPiles.module.css";

interface PileProps {
  group: SkillGroup;
  open: boolean;
  compact: boolean;
  tip: string;
  onToggle: () => void;
}

/** One stack of chips; it opens into a ring on hover, focus or tap. */
function ChipPile({ group, open, compact, tip, onToggle }: PileProps) {
  const n = group.items.length;
  const radius = compact ? (n > 3 ? 60 : 54) : n > 3 ? 92 : 84;
  const label = `${group.title}: ${group.items.map((s) => s.name).join(", ")}`;

  return (
    <div
      className={cx(styles.pile, open && styles.open)}
      role="button"
      tabIndex={0}
      aria-expanded={open}
      aria-label={label}
      onClick={onToggle}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onToggle();
        }
      }}
    >
      <h3>{group.title}</h3>
      <div className={styles.centre}>
        {group.items.map((skill, i) => {
          const angle = ((-90 + (i * 360) / n) * Math.PI) / 180;
          const style: CSSVars = {
            "--c": group.color,
            "--i": i,
            "--n": n,
            "--rz": `${((i * 37) % 30) - 15}deg`,
            "--x": `${(Math.cos(angle) * radius).toFixed(1)}px`,
            "--y": `${(Math.sin(angle) * radius).toFixed(1)}px`
          };
          return (
            <div key={skill.name} className={styles.chip} style={style}>
              <div>
                <span>
                  <b>{skill.name}</b>
                  {skill.note && <small>{skill.note}</small>}
                </span>
              </div>
            </div>
          );
        })}
        <div className={cx(styles.chip, styles.lid)} style={{ "--c": group.color, "--n": n } as CSSVars}>
          <div>
            <span>
              <b>{group.title}</b>
              <small>× {n}</small>
            </span>
          </div>
        </div>
      </div>
      <div className={styles.tip}>{tip}</div>
    </div>
  );
}

export function ChipPiles() {
  const { t } = usePrefs();
  const compact = useMediaQuery("(max-width: 900px)");
  const touch = useMediaQuery("(hover: none)");
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section className="band" id="skills">
      <DecoDivider />
      <div className="wrap">
        <SectionHeading kicker={t.skills.kicker} title={t.skills.title} />
        <div className={styles.grid}>
          {t.skills.groups.map((group, i) => (
            <Reveal key={group.color}>
              <ChipPile
                group={group}
                open={openIndex === i}
                compact={compact}
                tip={touch ? t.skills.tipTouch : t.skills.tipHover}
                onToggle={() => setOpenIndex((o) => (o === i ? null : i))}
              />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
