import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useActiveSection } from "../hooks/useActiveSection";
import { usePrefs } from "../hooks/usePrefs";
import { setScrollLocked } from "../hooks/useSmoothScroll";
import { cx } from "../lib/css";
import { clickOn, Hint } from "./Hint";
import { MoonIcon, PauseIcon, PlayIcon, SunIcon } from "./Icons";
import { Logo } from "./Logo";
import styles from "./MenuBar.module.css";

const SECTION_IDS = ["about", "experience", "skills", "education", "contact"] as const;

/**
 * The top bar, in the manner of Apple's global navigation: a thin translucent strip, monogram on the
 * left, the sections centred in small type, controls on the right. On phones the sections fold into
 * a menu button (two lines that turn into a cross) opening a full-screen frosted sheet, its links
 * arriving one after another.
 */
export function MenuBar() {
  const { t, lang, theme, paused, toggleLang, toggleTheme, togglePaused } = usePrefs();
  const active = useActiveSection(SECTION_IDS);
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setScrollLocked(open);
    document.documentElement.toggleAttribute("data-menu-open", open);
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    const onResize = () => window.innerWidth > 833 && setOpen(false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
      setScrollLocked(false);
      document.documentElement.removeAttribute("data-menu-open");
    };
  }, [open]);

  const links = (big: boolean) =>
    t.hero.nav.map((n, i) => (
      <li key={n.href} style={{ "--i": i } as CSSProperties}>
        <a
          href={n.href}
          aria-current={active && n.href === `#${active}` ? "location" : undefined}
          onClick={() => big && setOpen(false)}
          {...(n.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        >
          {n.label}
          {n.external && <span aria-hidden="true"> ↗</span>}
        </a>
      </li>
    ));

  return (
    <header className={cx(styles.bar, open && styles.open)}>
      <div className={styles.inner}>
        <a className={styles.mono} href="#top" aria-label={t.appName} onClick={() => setOpen(false)}>
          <Logo className={styles.logo} data-logo-target="" />
        </a>

        <nav className={styles.nav} aria-label={t.hero.navLabel}>
          <ul>{links(false)}</ul>
        </nav>

        <div className={styles.tools}>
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
            <button className={cx(styles.tool, styles.lang)} type="button" onClick={toggleLang} aria-label={t.langLabel} lang={lang === "en" ? "fr" : "en"} data-control="lang">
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
          <button
            ref={buttonRef}
            type="button"
            className={cx(styles.tool, styles.menuButton)}
            aria-expanded={open}
            aria-controls="site-menu"
            aria-label={t.hero.navLabel}
            onClick={() => setOpen((v) => !v)}
          >
            <span className={styles.lines} aria-hidden="true">
              <i />
              <i />
            </span>
          </button>
        </div>
      </div>

      {/* phones: the full-screen menu */}
      <div
        id="site-menu"
        ref={(el) => {
          if (el) el.inert = !open;
        }}
        className={styles.sheet}
        aria-hidden={!open}
      >
        <nav aria-label={t.hero.navLabel}>
          <ul>{links(true)}</ul>
        </nav>
      </div>
    </header>
  );
}
