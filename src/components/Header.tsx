import { useEffect, useState } from "react";
import { usePrefs } from "../hooks/usePrefs";
import { MoonIcon, SunIcon } from "./Icons";
import { SocialLinks } from "./SocialLinks";
import styles from "./Header.module.css";
import { cx } from "../lib/css";

export function Header() {
  const { t, theme, toggleLang, toggleTheme } = usePrefs();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className={styles.header}>
      <div className={cx("wrap", styles.bar)}>
        <a className={styles.mono} href="#top" aria-label="Top">
          R·N
        </a>
        <nav id="site-nav" className={cx(styles.nav, open && styles.open)} onClick={() => setOpen(false)}>
          {t.nav.map((item) => (
            <a key={item.id} href={`#${item.id}`}>
              {item.label}
            </a>
          ))}
        </nav>
        <SocialLinks className={styles.social} />
        <div className={styles.tools}>
          <div className={styles.group}>
            <button className={styles.seg} type="button" onClick={toggleLang} aria-label={t.langButton === "FR" ? "Français" : "English"}>
              {t.langButton}
            </button>
            <button
              className={styles.seg}
              type="button"
              onClick={toggleTheme}
              aria-label={theme === "dark" ? t.themeToLight : t.themeToDark}
              title={theme === "dark" ? t.themeToLight : t.themeToDark}
            >
              {theme === "dark" ? <SunIcon /> : <MoonIcon />}
            </button>
          </div>
          <button
            className={cx(styles.small, styles.menu)}
            type="button"
            aria-label={t.menu}
            aria-expanded={open}
            aria-controls="site-nav"
            onClick={() => setOpen((o) => !o)}
          >
            ☰
          </button>
        </div>
      </div>
    </header>
  );
}
