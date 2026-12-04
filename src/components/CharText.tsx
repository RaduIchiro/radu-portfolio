import type { CSSProperties } from "react";
import { cx } from "../lib/css";
import styles from "./CharText.module.css";

/**
 * Text split into characters for the per-character reveal (blur + fade + 8px rise, 25 ms apart).
 * Words stay unbroken. `state` "in" plays the entrance, "out" the exit, "rest" shows it plainly.
 */
export function CharText({ text, state, className, step = 25, silver = false }: { text: string; state: "in" | "out" | "rest" | "wait"; className?: string; step?: number; silver?: boolean }) {
  let n = 0;
  return (
    <span className={cx(styles.text, styles[state], silver && styles.silver, className)} aria-hidden="true">
      {text.split(/(\s+)/).map((w, wi) =>
        /^\s+$/.test(w) ? (
          <span key={wi}> </span>
        ) : (
          <span key={wi} className={styles.word}>
            {[...w].map((ch, ci) => (
              <span key={ci} className={styles.ch} style={{ "--d": `${n++ * step}ms` } as CSSProperties}>
                {ch}
              </span>
            ))}
          </span>
        ),
      )}
    </span>
  );
}
