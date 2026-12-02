import { useState } from "react";
import { usePrefs } from "../hooks/usePrefs";
import { cx } from "../lib/css";
import { AppWindow } from "./AppWindow";
import side from "./Side.module.css";
import styles from "./About.module.css";

type NoteId = "story" | "facts";

/** About, drawn as the Notes app: two notes in the sidebar, the open one on the right. */
export function About() {
  const { t } = usePrefs();
  const [open, setOpen] = useState<NoteId>("story");
  const notes: { id: NoteId; title: string; preview: string }[] = [
    { id: "story", title: t.about.title, preview: t.about.short },
    { id: "facts", title: t.about.factsTitle, preview: t.about.facts.map((f) => f.text).join(" · ") }
  ];

  const sidebar = (
    <>
      <p className={side.label}>{t.about.allNotes}</p>
      <ul className={side.list}>
        {notes.map((n) => (
          <li key={n.id}>
            <button type="button" className={cx(side.item, styles.noteItem)} aria-pressed={open === n.id} onClick={() => setOpen(n.id)}>
              <span className={styles.noteTitle}>{n.title}</span>
              <span className={styles.notePreview}>{n.preview}</span>
            </button>
          </li>
        ))}
      </ul>
    </>
  );

  return (
    <AppWindow id="about" sidebar={sidebar} className={styles.notes}>
      {open === "story" ? (
        <div className={styles.page}>
          <p className={styles.short}>{t.about.short}</p>
          {t.about.long.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      ) : (
        <div className={styles.page}>
          <h3 className={styles.sub}>{t.about.factsTitle}</h3>
          <ul className={styles.checks}>
            {t.about.facts.map((f) => (
              <li key={f.text}>
                <span className={`hl hl-${f.ink}`}>{f.text}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </AppWindow>
  );
}
