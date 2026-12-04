import { useRef, type ReactNode } from "react";
import type { SectionId } from "../content";
import { usePrefs } from "../hooks/usePrefs";
import { useSectionPose } from "../hooks/useSectionPose";
import { cx } from "../lib/css";
import { RevealHeading } from "./RevealHeading";
import styles from "./AppWindow.module.css";

interface Props {
  id: SectionId;
  /** Left column of a glass window (only About's notes use it now) */
  sidebar?: ReactNode;
  intro?: string;
  children: ReactNode;
  className?: string;
  /** Where the text sits; the globe and a soft scrim go on the other side */
  align?: "left" | "right" | "center";
}

/**
 * A section of the page over the background globe: small label, silver heading revealed character
 * by character, an optional intro, then the section's own layout. It also tells the globe where to
 * sit while it is on screen (data/globePoses.ts).
 */
export function AppWindow({ id, sidebar, intro, children, className, align = "left" }: Props) {
  const { t } = usePrefs();
  const ref = useRef<HTMLElement>(null);
  useSectionPose(id, ref);
  return (
    <section ref={ref} className={cx("band", styles.section, styles[align], className)} id={id} aria-labelledby={`${id}-title`}>
      <div className={cx("wrap", styles.inner)}>
        <header className={styles.head}>
          <p className={styles.kicker} data-reveal="">
            <span className={styles.tick} aria-hidden="true" />
            {t.sections[id]}
          </p>
          <RevealHeading id={`${id}-title`} text={t[id].title} className={styles.title} />
          {intro && (
            <p className={styles.intro} data-reveal="">
              {intro}
            </p>
          )}
        </header>
        {sidebar ? (
          <div className={cx("glass", styles.window)} data-reveal="">
            <div className={styles.side}>{sidebar}</div>
            <div className={styles.main}>{children}</div>
          </div>
        ) : (
          children
        )}
      </div>
    </section>
  );
}
