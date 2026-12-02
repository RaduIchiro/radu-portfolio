import { useEffect, useState } from "react";
import { SECTION_ORDER, SETTINGS } from "../content";
import { useActiveSection } from "../hooks/useActiveSection";
import { usePrefs } from "../hooks/usePrefs";
import { cx } from "../lib/css";
import { AppIcon, type AppId } from "./Objects";
import styles from "./Dock.module.css";

const IDS: AppId[] = ["home", ...SECTION_ORDER];

/** The dock: the site's navigation. A dot shows the section on screen, like a running app. */
export function Dock() {
  const { t } = usePrefs();
  const active = useActiveSection(IDS);
  /* the icon of the section just reached bounces once, like an app opening */
  const [bounce, setBounce] = useState<string | null>(null);
  useEffect(() => setBounce(active), [active]);
  const app = (id: AppId, label: string) => (
    <a key={id} className={cx(styles.app, active === id && styles.active)} href={`#${id}`} data-dock={id} aria-current={active === id ? "true" : undefined}>
      <AppIcon id={id} className={cx(styles.icon, bounce === id && styles.bounce)} />
      <span className={styles.tip}>{label}</span>
    </a>
  );
  return (
    <nav className={styles.dock} aria-label={t.dockLabel}>
      {app("home", t.home)}
      <span className={styles.sep} aria-hidden="true" />
      {/* hovering an icon shows the section name (About, Experience…), not the app name */}
      {SECTION_ORDER.map((id) => app(id, t.sections[id]))}
      <span className={styles.sep} aria-hidden="true" />
      <a className={styles.app} href={SETTINGS.investmentsUrl}>
        <AppIcon id="investments" className={styles.icon} />
        <span className={styles.tip}>{t.investments}</span>
      </a>
    </nav>
  );
}
