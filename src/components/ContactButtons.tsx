import { SETTINGS } from "../content";
import { usePrefs } from "../hooks/usePrefs";
import { cx } from "../lib/css";
import styles from "./ContactButtons.module.css";

/** Two plain buttons: LinkedIn opens the profile, Email opens the mail app. */
export function ContactButtons({ centered = false }: { centered?: boolean }) {
  const { t } = usePrefs();
  return (
    <div className={cx("cta", styles.row, centered && styles.centered)}>
      {SETTINGS.linkedin && (
        <a className="btn" href={SETTINGS.linkedin} target="_blank" rel="noopener noreferrer">
          {t.links.linkedin}
        </a>
      )}
      {SETTINGS.email && (
        <a className="btn" href={`mailto:${SETTINGS.email}`}>
          {t.links.email}
        </a>
      )}
    </div>
  );
}
