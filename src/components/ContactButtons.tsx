import { SETTINGS } from "../content";
import { usePrefs } from "../hooks/usePrefs";
import { cx } from "../lib/css";
import { LinkedInIcon, MailIcon } from "./Icons";
import styles from "./ContactButtons.module.css";

interface Props {
  /** "buttons": outlined buttons; "links": small discreet text links. */
  variant?: "buttons" | "links";
  centered?: boolean;
}

/** LinkedIn opens the profile, Email opens the mail app. */
export function ContactButtons({ variant = "buttons", centered = false }: Props) {
  const { t } = usePrefs();
  const links = variant === "links";
  const cls = links ? styles.link : "btn";
  return (
    <div className={cx(links ? styles.links : cx("cta", styles.row), centered && styles.centered)}>
      {SETTINGS.linkedin && (
        <a className={cls} href={SETTINGS.linkedin} target="_blank" rel="noopener noreferrer">
          {links && <LinkedInIcon />}
          {t.links.linkedin}
        </a>
      )}
      {SETTINGS.email && (
        <a className={cls} href={`mailto:${SETTINGS.email}`}>
          {links && <MailIcon />}
          {t.links.email}
        </a>
      )}
    </div>
  );
}
