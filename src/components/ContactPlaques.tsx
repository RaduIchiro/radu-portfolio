import { useEffect, useRef, useState } from "react";
import { SETTINGS } from "../content";
import { usePrefs } from "../hooks/usePrefs";
import { LinkedInIcon, MailIcon } from "./Icons";
import styles from "./ContactPlaques.module.css";
import { cx } from "../lib/css";

/** Brass "calling card" plaques for LinkedIn and e-mail, with a copy button. */
export function ContactPlaques({ centered = false }: { centered?: boolean }) {
  const { t } = usePrefs();
  const [copied, setCopied] = useState(false);
  const addressRef = useRef<HTMLElement>(null);
  const timer = useRef<number>();

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const selectAddress = () => {
    const el = addressRef.current;
    const selection = window.getSelection();
    if (!el || !selection) return;
    const range = document.createRange();
    range.selectNodeContents(el);
    selection.removeAllRanges();
    selection.addRange(range);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(SETTINGS.email);
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 1800);
    } catch {
      selectAddress();
    }
  };

  return (
    <div className={cx(styles.plaques, centered && styles.centered)}>
      {SETTINGS.linkedin && (
        <a className={styles.plaque} href={SETTINGS.linkedin} target="_blank" rel="noopener noreferrer">
          <span className={styles.medal}>
            <LinkedInIcon />
          </span>
          <span className={styles.text}>
            <small>{t.plaques.linkedin}</small>
            <b>
              {SETTINGS.name1} {SETTINGS.name2}
            </b>
          </span>
        </a>
      )}
      {SETTINGS.email && (
        <div className={styles.plaque}>
          <a className={styles.medal} href={`mailto:${SETTINGS.email}`} aria-label={`Email ${SETTINGS.email}`}>
            <MailIcon />
          </a>
          <a className={styles.text} href={`mailto:${SETTINGS.email}`}>
            <small>{t.plaques.email}</small>
            <b ref={addressRef}>{SETTINGS.email}</b>
          </a>
          <button className={styles.copy} type="button" onClick={copy} aria-live="polite">
            {copied ? t.plaques.copied : t.plaques.copy}
          </button>
        </div>
      )}
    </div>
  );
}
