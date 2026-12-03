import { useEffect, useState } from "react";
import { SETTINGS } from "../content";
import { usePrefs } from "../hooks/usePrefs";
import { AppWindow } from "./AppWindow";
import { ArrowRightIcon, FileIcon, LinkedInIcon, MailIcon } from "./Icons";
import { AppIcon } from "./Objects";
import styles from "./Contact.module.css";

/** Contact, drawn as a new Mail message already addressed to Radu, then a short legal line. */
export function Contact() {
  const { t, lang } = usePrefs();
  const c = t.contact;
  const mailto = `mailto:${SETTINGS.email}?subject=${encodeURIComponent(c.subjectText)}`;
  const cv = lang === "fr" ? { href: SETTINGS.cvFr, label: c.cvFr } : { href: SETTINGS.cvEn, label: c.cvEn };
  const fullName = `${SETTINGS.name1} ${SETTINGS.name2}`;
  /* a mailto link does nothing when no mail app is set up: the address is also copied, and said so */
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const id = setTimeout(() => setCopied(false), 3500);
    return () => clearTimeout(id);
  }, [copied]);
  const copy = () => {
    navigator.clipboard?.writeText(SETTINGS.email).then(() => setCopied(true), () => {});
  };

  return (
    <>
      <AppWindow id="contact" toolbar={<span className={styles.draft}>{c.newMessage}</span>}>
        <div className={styles.mail}>
          <dl className={styles.fields}>
            <div>
              <dt>{c.to}</dt>
              <dd>
                <a href={mailto} className={styles.chip} onClick={copy}>
                  <span className={styles.chipName}>{fullName} </span>&lt;{SETTINGS.email}&gt;
                </a>
              </dd>
            </div>
            <div>
              <dt>{c.subject}</dt>
              <dd>{c.subjectText}</dd>
            </div>
          </dl>
          <p className={styles.body}>{c.intro}</p>
          <div className={styles.sendRow}>
            <a className={styles.send} href={mailto} onClick={copy}>
              <MailIcon />
              {c.send}
            </a>
            <span className={styles.copied} data-show={copied || undefined} role="status">
              {copied ? `✓ ${c.copied} · ${SETTINGS.email}` : ""}
            </span>
          </div>
        </div>

        <div className={styles.elsewhere}>
          <p>{c.elsewhere}</p>
          <ul>
            <li>
              <a href={SETTINGS.linkedin} rel="noopener noreferrer" target="_blank">
                <LinkedInIcon />
                {c.linkedin}
              </a>
            </li>
            <li>
              <a href={SETTINGS.investmentsUrl}>
                <AppIcon id="investments" className={styles.mini} />
                {t.investments}
                <ArrowRightIcon />
              </a>
            </li>
            {cv.href && (
              <li>
                <a href={cv.href} download>
                  <FileIcon />
                  {cv.label}
                </a>
              </li>
            )}
          </ul>
        </div>
      </AppWindow>
      <footer className={styles.legal}>
        <p>
          © {new Date().getFullYear()} {fullName} · {c.place}
        </p>
      </footer>
    </>
  );
}
