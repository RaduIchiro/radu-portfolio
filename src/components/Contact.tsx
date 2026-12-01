import { SETTINGS } from "../content";
import { usePrefs } from "../hooks/usePrefs";
import { ContactPlaques } from "./ContactPlaques";
import { Reveal } from "./Reveal";
import styles from "./Contact.module.css";

export function Contact() {
  const { t } = usePrefs();
  return (
    <section className="band" id="contact">
      <div className="wrap">
        <Reveal className={styles.frame}>
          <div className="eyebrow">{t.contact.kicker}</div>
          <h2 className={styles.title}>{t.contact.title}</h2>
          <p className={styles.intro}>{t.contact.intro}</p>
          <p className={styles.address}>{SETTINGS.email}</p>
          <ContactPlaques centered />
          <div className="cta" style={{ justifyContent: "center" }}>
            {SETTINGS.email && (
              <a className="btn btn-primary" href={`mailto:${SETTINGS.email}`}>
                {t.contact.write}
              </a>
            )}
            {SETTINGS.cvEn && (
              <a className="btn" href={SETTINGS.cvEn} target="_blank" rel="noopener noreferrer">
                {t.contact.cvEn}
              </a>
            )}
            {SETTINGS.cvFr && (
              <a className="btn" href={SETTINGS.cvFr} target="_blank" rel="noopener noreferrer">
                {t.contact.cvFr}
              </a>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
