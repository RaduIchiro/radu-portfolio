import { useState } from "react";
import { usePrefs } from "../hooks/usePrefs";
import { cx, type CSSVars } from "../lib/css";
import { clickOn, Hint } from "./Hint";
import { ArrowRightIcon, ChevronIcon, FileIcon } from "./Icons";
import { Window } from "./Window";
import styles from "./Experience.module.css";

const NOTE_INK = ["yellow", "green", "pink"] as const;

/** Experience: a list of files; opening one shows its details on a post-it note. */
export function Experience() {
  const { t } = usePrefs();
  const items = t.experience.items;
  const [open, setOpen] = useState<boolean[]>(() => items.map(() => false));
  const allOpen = open.every(Boolean);
  const toggle = (i: number) => setOpen((o) => o.map((v, j) => (j === i ? !v : v)));
  const toggleAll = () => setOpen(items.map(() => !allOpen));

  return (
    <Window id="experience" file={t.experience.file} title={t.experience.title} intro={t.experience.intro}>
      <div className={styles.toolbar}>
        <button type="button" className={styles.all} onClick={toggleAll}>
          {allOpen ? t.experience.closeAll : t.experience.openAll}
        </button>
      </div>
      <ul className={styles.list}>
        {items.map((item, i) => {
          const isOpen = open[i] ?? false;
          const noteId = `experience-note-${i}`;
          const ink = NOTE_INK[i % NOTE_INK.length] ?? "yellow";
          return (
            <li key={item.file} className={cx(styles.row, isOpen && styles.open)}>
              <button
                type="button"
                className={styles.line}
                aria-expanded={isOpen}
                aria-controls={noteId}
                data-file={i}
                onClick={() => toggle(i)}
              >
                <ChevronIcon className={styles.chev} />
                <FileIcon className={styles.icon} />
                <span className={styles.name}>
                  <span className={styles.file}>{item.file}</span>
                  <span className={styles.title}>{item.title}</span>
                  <span className={styles.org}>{item.org}</span>
                </span>
                <span className={cx("num", styles.when)}>{item.when}</span>
                <span className="sr-only">{isOpen ? t.experience.close : t.experience.open}</span>
              </button>
              {i === 0 && !isOpen && (
                <Hint
                  id="files"
                  priority={2}
                  at={{ x: "30%", y: "60%" }}
                  text={t.hints.files.text}
                  action={{ label: t.hints.files.action, run: clickOn('[data-file="0"]') }}
                />
              )}
              <div id={noteId} className={styles.slot} hidden={!isOpen}>
                <div className={cx(styles.note, `hl-${ink}`)} style={{ "--r": i % 2 ? "0.7deg" : "-0.7deg" } as CSSVars}>
                  <h3>{item.title}</h3>
                  <p className={styles.meta}>
                    {item.org} · {item.when}
                  </p>
                  <ul className={styles.points}>
                    {item.points.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                  <ul className={styles.tags}>
                    {item.tags.map((tag) => (
                      <li key={tag}>{tag}</li>
                    ))}
                  </ul>
                  {item.link && (
                    <a className={styles.link} href={item.link.href}>
                      {item.link.label}
                      <ArrowRightIcon />
                    </a>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </Window>
  );
}
