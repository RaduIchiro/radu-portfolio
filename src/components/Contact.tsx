import { useEffect, useState } from "react";
import { SETTINGS } from "../content";
import { usePrefs } from "../hooks/usePrefs";
import { AppWindow } from "./AppWindow";
import { ArrowRightIcon, FileIcon, LinkedInIcon, MailIcon } from "./Icons";
import styles from "./Contact.module.css";

function useNagoyaTime(lang: string) {
  const read = () => new Intl.DateTimeFormat(lang === "fr" ? "fr-FR" : "en-GB", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: "Asia/Tokyo" }).format(new Date());
  const [time, setTime] = useState(read);
  useEffect(() => {
    setTime(read());
    const id = window.setInterval(() => setTime(read()), 15000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);
  return time;
}

/** Contact: one big centred glass panel. The address copies to the clipboard (with a toast). */
export function Contact() {
  const { t, lang } = usePrefs();
  const c = t.contact;
  const mailto = `mailto:${SETTINGS.email}?subject=${encodeURIComponent(c.subjectText)}`;
  const cv = lang === "fr" ? { href: SETTINGS.cvFr, label: c.cvFr } : { href: SETTINGS.cvEn, label: c.cvEn };
  const fullName = `${SETTINGS.name1} ${SETTINGS.name2}`;
  const time = useNagoyaTime(lang);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const id = setTimeout(() => setCopied(false), 3200);
    return () => clearTimeout(id);
  }, [copied]);
  const copy = () => {
    navigator.clipboard?.writeText(SETTINGS.email).then(() => setCopied(true), () => {});
  };

  return (
    <>
      <AppWindow id="contact" align="center">
        <div className={`glass ${styles.panel}`} data-reveal="">
          <p className={styles.intro}>{c.intro}</p>
          <button type="button" className={styles.email} onClick={copy} aria-label={`${c.copy}: ${SETTINGS.email}`}>
            <span className="num">{SETTINGS.email}</span>
            <span className={styles.copyTag}>{c.copy}</span>
          </button>
          <ul className={styles.pills}>
            <li>
              <a className={styles.pillStrong} href={mailto} onClick={copy}>
                <MailIcon />
                {c.send}
              </a>
            </li>
            <li>
              <a href={SETTINGS.linkedin} rel="noopener noreferrer" target="_blank">
                <LinkedInIcon />
                {c.linkedin}
              </a>
            </li>
            <li>
              <a href={SETTINGS.investmentsUrl}>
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
          <p className={styles.now}>
            <span className={styles.pulse} aria-hidden="true" />
            {c.nowIn} · <span className="num">{time}</span>
          </p>
        </div>
      </AppWindow>
      <div className={styles.toast} data-show={copied || undefined} role="status">
        {copied ? `✓ ${c.copied} · ${SETTINGS.email}` : ""}
      </div>
      <footer className={styles.legal}>
        <p>
          <span>
            © {new Date().getFullYear()} {fullName}
          </span>
          <span className={styles.legalSep}> · </span>
          <span className={styles.legalPlace}>{c.place}</span>
        </p>
      </footer>
    </>
  );
}
