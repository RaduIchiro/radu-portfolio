import { useEffect, useRef, type ReactNode } from "react";
import type { SectionId } from "../content";
import { usePrefs } from "../hooks/usePrefs";
import { cx } from "../lib/css";
import { AppIcon } from "./Objects";
import styles from "./AppWindow.module.css";

interface Props {
  id: SectionId;
  /** Left column of the window (list, places, categories…) */
  sidebar?: ReactNode;
  /** Controls on the right of the title bar */
  toolbar?: ReactNode;
  intro?: string;
  children: ReactNode;
  className?: string;
}

const SPRING_CURVE =
  "linear(0, 0.029, 0.099, 0.189, 0.286, 0.382, 0.472, 0.553, 0.626, 0.688, 0.742, 0.788, 0.826, 0.858, 0.885, 0.907, 0.925, 0.939, 0.951, 0.961, 0.969, 0.975, 0.98, 0.984, 0.987, 0.99, 0.992, 0.994, 0.995, 0.996, 0.997, 0.998, 1)";
/** A spring without overshoot (as --spring in global.css), or a close ease-out where curves like it are not supported. */
const SPRING = typeof CSS !== "undefined" && CSS.supports("transition-timing-function", SPRING_CURVE) ? SPRING_CURVE : "cubic-bezier(0.2, 0.85, 0.25, 1)";

/**
 * The first time a window comes on screen it opens out of its dock icon, like an app launched on a
 * Mac (Web Animations, transform and opacity only). With "reduce motion" it just appears.
 */
function useOpenFromDock(id: SectionId) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.style.opacity = "0";
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        const win = el.getBoundingClientRect();
        const icon = document.querySelector(`[data-dock="${id}"]`)?.getBoundingClientRect();
        el.style.opacity = "";
        /* without a dock (or off screen), fall back to a soft rise */
        const from = icon
          ? `translate(${icon.left + icon.width / 2 - (win.left + win.width / 2)}px, ${icon.top + icon.height / 2 - (win.top + win.height / 2)}px) scale(${Math.max(0.04, icon.width / win.width)})`
          : "translateY(24px) scale(0.98)";
        el.animate(
          [
            { transform: from, opacity: 0 },
            { opacity: 1, offset: 0.45 },
            { transform: "none", opacity: 1 },
          ],
          { duration: 760, easing: SPRING },
        );
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      el.style.opacity = "";
    };
  }, [id]);
  return ref;
}

/**
 * A section drawn as the window of a Mac-like app: traffic lights, app name, an optional
 * translucent sidebar, then the content with the section title.
 */
export function AppWindow({ id, sidebar, toolbar, intro, children, className }: Props) {
  const { t } = usePrefs();
  const title = t[id].title;
  const ref = useOpenFromDock(id);
  return (
    <section className="band" id={id} aria-labelledby={`${id}-title`}>
      <div className="wrap">
        <div ref={ref} className={cx(styles.window, className)}>
          <div className={styles.bar}>
            <span className={styles.dots} aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span className={styles.app}>
              <AppIcon id={id} className={styles.icon} />
              {t.apps[id]}
            </span>
            <span className={styles.tools}>{toolbar}</span>
          </div>
          <div className={cx(styles.body, sidebar ? styles.withSide : undefined)}>
            <div className={styles.head}>
              <p className={styles.kicker}>{t.sections[id]}</p>
              <h2 id={`${id}-title`} className={styles.title}>
                {title}
              </h2>
              {intro && <p className={styles.intro}>{intro}</p>}
            </div>
            {sidebar && <div className={styles.side}>{sidebar}</div>}
            <div className={styles.main}>{children}</div>
          </div>
        </div>
      </div>
    </section>
  );
}
