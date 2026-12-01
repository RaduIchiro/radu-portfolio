import { SETTINGS } from "../content";
import { usePrefs } from "../hooks/usePrefs";
import { SocialLinks } from "./SocialLinks";
import styles from "./Footer.module.css";
import { cx } from "../lib/css";

export function Footer() {
  const { t } = usePrefs();
  return (
    <footer className={styles.footer}>
      <div className={cx("wrap", styles.row)}>
        <span>
          © {new Date().getFullYear()} {SETTINGS.name1} {SETTINGS.name2}
        </span>
        <SocialLinks />
        <span>{t.footer}</span>
      </div>
    </footer>
  );
}
