import { useRef, type CSSProperties } from "react";
import type { Experience as Job } from "../content";
import { EXPERIENCE_PLACES } from "../data/experiencePlaces";
import { PLACES } from "../data/places";
import { usePrefs } from "../hooks/usePrefs";
import { useFocusPlace } from "../hooks/useSectionPose";
import { AppWindow } from "./AppWindow";
import { ArrowRightIcon } from "./Icons";
import styles from "./Experience.module.css";

function Role({ item, n }: { item: Job; n: number }) {
  const { lang } = usePrefs();
  const ref = useRef<HTMLLIElement>(null);
  const placeId = EXPERIENCE_PLACES[item.file];
  const place = placeId ? PLACES.find((p) => p.id === placeId) : undefined;
  /* the globe turns to this job's city while the card crosses the middle of the screen */
  useFocusPlace("experience", ref, placeId ?? null);
  return (
    <li ref={ref} className={styles.stop} data-reveal="" style={{ "--rd": `${Math.min(n, 2) * 60}ms` } as CSSProperties}>
      <span className={styles.node} aria-hidden="true" />
      <article className={`glass ${styles.card}`}>
        <div className={styles.top}>
          <span className={`num ${styles.when}`}>{item.when}</span>
          {place && (
            <span className={styles.place}>
              <span className={styles.redDot} aria-hidden="true" />
              {place.name[lang]}
            </span>
          )}
        </div>
        <h3 className={styles.title}>{item.title}</h3>
        <p className={styles.org}>{item.org}</p>
        <ul className={styles.points}>
          {item.points.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
        <ul className={styles.tags}>
          {item.tags.map((name) => (
            <li key={name}>{name}</li>
          ))}
        </ul>
        {item.link && (
          <a className={styles.link} href={item.link.href}>
            {item.link.label}
            <ArrowRightIcon />
          </a>
        )}
      </article>
    </li>
  );
}

/** Experience, as a route: a glowing emerald line with a node per role, each role a glass card. */
export function Experience() {
  const { t } = usePrefs();
  return (
    <AppWindow id="experience" intro={t.experience.intro} align="left">
      <ol className={styles.timeline}>
        {t.experience.items.map((item, i) => (
          <Role key={item.file} item={item} n={i} />
        ))}
      </ol>
    </AppWindow>
  );
}
