import { SETTINGS } from "../content";
import { LinkedInIcon, MailIcon } from "./Icons";
import styles from "./SocialLinks.module.css";
import { cx } from "../lib/css";

/** Small square LinkedIn / e-mail buttons used in the header and footer. */
export function SocialLinks({ className }: { className?: string }) {
  return (
    <div className={cx(styles.social, className)}>
      {SETTINGS.linkedin && (
        <a className={styles.icon} href={SETTINGS.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
          <LinkedInIcon />
        </a>
      )}
      {SETTINGS.email && (
        <a className={styles.icon} href={`mailto:${SETTINGS.email}`} aria-label={`Email ${SETTINGS.email}`}>
          <MailIcon />
        </a>
      )}
    </div>
  );
}
