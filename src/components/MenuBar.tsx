import { SETTINGS } from "../content";
import { useActiveSection } from "../hooks/useActiveSection";
import { usePrefs } from "../hooks/usePrefs";
import { clickOn, Hint } from "./Hint";
import { MoonIcon, PauseIcon, PlayIcon, SunIcon } from "./Icons";
import styles from "./MenuBar.module.css";

const SECTION_IDS = ["about", "experience", "skills", "education", "contact"] as const;

/** The thin top bar: monogram and name, then the sections, pause, language and theme. */
export function MenuBar() {
  const { t, lang, theme, paused, toggleLang, toggleTheme, togglePaused } = usePrefs();
  const active = useActiveSection(SECTION_IDS);
  return (
    <header className={styles.bar}>
      <div className={styles.left}>
        <a className={styles.mono} href="#top" aria-label={t.appName}>
          {SETTINGS.initials}
        </a>
        <span className={styles.app}>{t.appName}</span>
      </div>
      <div className={styles.right}>
        <nav className={styles.nav} aria-label={t.hero.navLabel}>
          {t.hero.nav.map((n) => (
            <a
              key={n.href}
              href={n.href}
              aria-current={active && n.href === `#${active}` ? "location" : undefined}
              {...(n.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            >
              {n.label}
              {n.external && <span aria-hidden="true"> ↗</span>}
            </a>
          ))}
        </nav>
        <span className={styles.slot}>
          <button
            className={styles.tool}
            type="button"
            data-control="pause"
            onClick={togglePaused}
            aria-pressed={paused}
            aria-label={paused ? t.play : t.pause}
            title={paused ? t.play : t.pause}
          >
            {paused ? <PlayIcon /> : <PauseIcon />}
          </button>
          {!paused && (
            <Hint
              id="pause"
              priority={1}
              whenSection="about"
              align="end"
              text={t.hints.pause.text}
              action={{ label: t.hints.pause.action, run: clickOn('[data-control="pause"]') }}
            />
          )}
        </span>
        <span className={styles.slot}>
          <button className={styles.tool} type="button" onClick={toggleLang} aria-label={t.langLabel} lang={lang === "en" ? "fr" : "en"} data-control="lang">
            {t.langButton}
          </button>
          <Hint
            id="lang"
            priority={0}
            delay={2500}
            align="end"
            text={t.hints.lang.text}
            action={{ label: t.hints.lang.action, run: clickOn('[data-control="lang"]') }}
          />
        </span>
        <span className={styles.slot}>
          <button
            data-control="theme"
            className={styles.tool}
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? t.themeToLight : t.themeToDark}
            title={theme === "dark" ? t.themeToLight : t.themeToDark}
          >
            {theme === "dark" ? <SunIcon /> : <MoonIcon />}
          </button>
        </span>
      </div>
    </header>
  );
}
