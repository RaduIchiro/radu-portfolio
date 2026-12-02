import type { ReactNode } from "react";
import type { SectionId } from "../content";
import { usePrefs } from "../hooks/usePrefs";
import { cx } from "../lib/css";
import { AppIcon } from "./Objects";
import { Reveal } from "./Reveal";
import styles from "./AppWindow.module.css";

interface Props {
  id: SectionId;
  /** Left column of the window (list, places, categories…) */
  sidebar?: ReactNode;
  /** Controls on the right of the title bar */
  toolbar?: ReactNode;
  intro?: string;
  children: ReactNode;
  className?: string;
}

/**
 * A section drawn as the window of a Mac-like app: traffic lights, app name, an optional
 * translucent sidebar, then the content with the section title.
 */
export function AppWindow({ id, sidebar, toolbar, intro, children, className }: Props) {
  const { t } = usePrefs();
  const title = t[id].title;
  return (
    <section className="band" id={id} aria-labelledby={`${id}-title`}>
      <div className="wrap">
        <Reveal className={cx(styles.window, className)}>
          <div className={styles.bar}>
            <span className={styles.dots} aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span className={styles.app}>
              <AppIcon id={id} className={styles.icon} />
              {t.apps[id]}
            </span>
            <span className={styles.tools}>{toolbar}</span>
          </div>
          <div className={cx(styles.body, sidebar ? styles.withSide : undefined)}>
            <div className={styles.head}>
              <p className={styles.kicker}>{t.sections[id]}</p>
              <h2 id={`${id}-title`} className={styles.title}>
                {title}
              </h2>
              {intro && <p className={styles.intro}>{intro}</p>}
            </div>
            {sidebar && <div className={styles.side}>{sidebar}</div>}
            <div className={styles.main}>{children}</div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
