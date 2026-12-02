import { SETTINGS } from "../content";
import { usePrefs } from "../hooks/usePrefs";
import { ArrowRightIcon, LinkedInIcon, MailIcon } from "./Icons";
import { Reveal } from "./Reveal";
import { Selection } from "./Selection";
import styles from "./Footer.module.css";

/** Contact: a big call to action with one word selected, then pill buttons. */
export function Footer() {
  const { t } = usePrefs();
  return (
    <footer className={styles.footer} id="contact" aria-labelledby="contact-title">
      <div className="wrap">
        <Reveal className={styles.cta}>
          <h2 id="contact-title" className={styles.big}>
            {t.footer.ctaBefore}
            <Selection loop>{t.footer.ctaSelected}</Selection>
            {t.footer.ctaAfter}
          </h2>
          <p className={styles.text}>{t.footer.ctaText}</p>
          {SETTINGS.email && (
            <p className={styles.address}>
              <a className="num" href={`mailto:${SETTINGS.email}`}>
                {SETTINGS.email}
              </a>
            </p>
          )}
          <div className={styles.pills}>
            {SETTINGS.email && (
              <a href={`mailto:${SETTINGS.email}`}>
                <MailIcon />
                {t.footer.email}
              </a>
            )}
            {SETTINGS.linkedin && (
              <a href={SETTINGS.linkedin} target="_blank" rel="noopener noreferrer">
                <LinkedInIcon />
                {t.footer.linkedin}
              </a>
            )}
            <a href={SETTINGS.investmentsUrl}>
              {t.investments}
              <ArrowRightIcon />
            </a>
            {SETTINGS.cvEn && (
              <a href={SETTINGS.cvEn} target="_blank" rel="noopener noreferrer">
                {t.footer.cvEn}
              </a>
            )}
            {SETTINGS.cvFr && (
              <a href={SETTINGS.cvFr} target="_blank" rel="noopener noreferrer">
                {t.footer.cvFr}
              </a>
            )}
          </div>
        </Reveal>
        <div className={styles.legal}>
          <p>
            © {new Date().getFullYear()} {SETTINGS.name1} {SETTINGS.name2} · {t.footer.place}
          </p>
        </div>
      </div>
    </footer>
  );
}
