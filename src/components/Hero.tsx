import { useRef } from "react";
import { SECTION_ORDER, SETTINGS } from "../content";
import { useInView } from "../hooks/useInView";
import { usePrefs } from "../hooks/usePrefs";
import { cx, type CSSVars } from "../lib/css";
import { DeskDemo } from "./DeskDemo";
import { ArrowRightIcon } from "./Icons";
import { FolderIcon } from "./Objects";
import { Selection } from "./Selection";
import { WorldClock } from "./WorldClock";
import styles from "./Hero.module.css";

/** Home screen drawn as a desktop: folders, the name as selected text, photo window, clock widget, right-click menu. */
export function Hero() {
  const { t, paused } = usePrefs();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { threshold: 0.3, once: true });
  const sectionRef = useRef<HTMLElement>(null);
  const live = useInView(sectionRef);
  const deskRef = useRef<HTMLDivElement>(null);
  const fullName = `${SETTINGS.name1} ${SETTINGS.name2}`;

  return (
    <section ref={sectionRef} className={cx(styles.hero, live && "live")} aria-labelledby="hero-title">
      <div ref={deskRef} className={cx("wrap", styles.desk)}>
        {/* desktop folders, one per section */}
        <ul className={styles.folders}>
          {SECTION_ORDER.map(({ id }, i) => (
            <li key={id} className={styles[`f${i}`]} style={{ "--i": i } as CSSVars}>
              <a href={`#${id}`} className={styles.folder} data-folder={id}>
                <FolderIcon className={cx("loop", styles.folderIcon)} />
                <span>{t.sections[id]}</span>
              </a>
            </li>
          ))}
        </ul>

        <div className={styles.center}>
          <p className={styles.role}>
            <span className="hl hl-yellow">{t.hero.role}</span> <span className={styles.place}>{t.hero.place}</span>
          </p>
          <h1 id="hero-title" className={styles.title}>
            {SETTINGS.name1} <Selection>{SETTINGS.name2}</Selection>
          </h1>
          <p className={styles.lede}>{t.hero.lede}</p>
          <a className={styles.cta} href="#experience">
            {t.hero.cta}
            <ArrowRightIcon />
          </a>

          <div ref={ref} className={styles.stage}>
            {/* the photo, opened in a small window */}
            {SETTINGS.photo && (
              <figure className={cx(styles.photo, inView && styles.in)} data-demo="photo">
                <div className={styles.photoBar} aria-hidden="true">
                  <span className={styles.dots}>
                    <i />
                    <i />
                    <i />
                  </span>
                  <span>{t.hero.photoFile}</span>
                </div>
                <img src={SETTINGS.photo} alt={fullName} width={600} height={800} />
              </figure>
            )}

            <div className={styles.widgetWrap}>
              <WorldClock live={live && !paused} className={cx(styles.widget, inView && styles.in)} />
              {/* a right-click menu, opened on the widget: real shortcuts */}
              <nav className={cx(styles.menu, inView && styles.in)} aria-label={t.hero.menuLabel} data-demo="menu">
                <ul>
                  {t.hero.menu.map((m) => (
                    <li key={m.target}>
                      <a href={`#${m.target}`}>{m.label}</a>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>
          </div>
        </div>
        <DeskDemo deskRef={deskRef} active={live && !paused} />
      </div>
    </section>
  );
}
