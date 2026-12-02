import { useState } from "react";
import { SETTINGS } from "../content";
import { usePrefs } from "../hooks/usePrefs";
import { cx } from "../lib/css";
import { AppWindow } from "./AppWindow";
import { AppIcon } from "./Objects";
import { clickOn, Hint } from "./Hint";
import { ArrowRightIcon, FileIcon } from "./Icons";
import side from "./Side.module.css";
import styles from "./Experience.module.css";

/** Experience, drawn as a file browser: sidebar with tags, a list of files, a preview pane. */
export function Experience() {
  const { t } = usePrefs();
  const items = t.experience.items;
  const [tag, setTag] = useState<string | null>(null);
  const [sel, setSel] = useState(0);
  const tags = [...new Set(items.flatMap((i) => i.tags))];
  const shown = items.map((item, i) => ({ item, i })).filter(({ item }) => !tag || item.tags.includes(tag));
  const current = shown.find((s) => s.i === sel) ?? shown[0];
  const next = shown[(shown.findIndex((s) => s.i === current?.i) + 1) % shown.length];

  const sidebar = (
    <>
      <p className={side.label}>{t.experience.favorites}</p>
      <ul className={side.list}>
        <li>
          <button type="button" className={side.item} aria-pressed={tag === null} onClick={() => setTag(null)}>
            <span className={side.glyph} style={{ background: "#2f6feb" }}>
              <FileIcon />
            </span>
            {t.experience.allFiles}
            <span className={side.count}>{t.experience.count(items.length)}</span>
          </button>
        </li>
        <li>
          <a className={side.item} href={SETTINGS.investmentsUrl}>
            <AppIcon id="investments" className={side.glyph} />
            {t.investmentsShort}
          </a>
        </li>
      </ul>
      <p className={side.label}>{t.experience.tags}</p>
      <ul className={side.list}>
        {tags.map((name) => (
          <li key={name}>
            <button type="button" className={side.item} aria-pressed={tag === name} onClick={() => setTag(tag === name ? null : name)}>
              <span className={cx(side.swatch, styles.tagDot)} />
              {name}
            </button>
          </li>
        ))}
      </ul>
    </>
  );

  return (
    <AppWindow id="experience" sidebar={sidebar} intro={t.experience.intro}>
      <div className={styles.browser}>
        <div className={styles.table}>
          <div className={styles.head} aria-hidden="true">
            <span>{t.experience.name}</span>
            <span>{t.experience.date}</span>
          </div>
          {shown.map(({ item, i }) => (
            <button
              key={item.file}
              type="button"
              className={styles.row}
              aria-pressed={current?.i === i}
              aria-controls="experience-preview"
              data-file={i}
              onClick={() => setSel(i)}
            >
              <FileIcon className={styles.fileIcon} />
              <span className={styles.name}>
                <span className={styles.file}>{item.file}</span>
                <span className={styles.role}>{item.title}</span>
              </span>
              <span className={cx("num", styles.date)}>{item.when}</span>
            </button>
          ))}
          {shown.length > 1 && next && (
            <Hint
              id="files"
              priority={2}
              at={{ x: "40%", y: "70%" }}
              text={t.hints.files.text}
              action={{ label: t.hints.files.action, run: clickOn(`[data-file="${next.i}"]`) }}
            />
          )}
        </div>

        {current && (
          <article id="experience-preview" className={styles.preview} aria-live="polite" key={current.i}>
            <p className={styles.previewLabel}>{t.experience.preview}</p>
            <h3>{current.item.title}</h3>
            <p className={styles.meta}>
              {current.item.org} · <span className="num">{current.item.when}</span>
            </p>
            <ul className={styles.points}>
              {current.item.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
            <ul className={styles.tags}>
              {current.item.tags.map((name) => (
                <li key={name}>{name}</li>
              ))}
            </ul>
            {current.item.link && (
              <a className={styles.link} href={current.item.link.href}>
                {current.item.link.label}
                <ArrowRightIcon />
              </a>
            )}
          </article>
        )}
      </div>
    </AppWindow>
  );
}
