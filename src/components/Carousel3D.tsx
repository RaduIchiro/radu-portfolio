import type { ReactNode } from "react";
import type { Suit } from "../content";
import { cx, type CSSVars } from "../lib/css";
import styles from "./Carousel3D.module.css";

const CARDS: { rank: string; suit: Suit }[] = [
  { rank: "A", suit: "♠" },
  { rank: "K", suit: "♥" },
  { rank: "Q", suit: "♦" },
  { rank: "J", suit: "♣" },
  { rank: "10", suit: "♥" },
  { rank: "A", suit: "♦" }
];

const isRed = (s: Suit) => s === "♥" || s === "♦";

interface Props {
  paused: boolean;
  /** Element rendered at the centre of the orbit (the arch); cards pass behind and in front of it. */
  children: ReactNode;
}

/** Six playing cards slowly orbiting the arch in 3D, always facing the viewer, floating, with gold glints. */
export function Carousel3D({ paused, children }: Props) {
  return (
    <div className={cx(styles.scene, paused && styles.paused)}>
      <div className={styles.tilt} aria-hidden="true">
        <div className={styles.orbit}>
          {CARDS.map((c, k) => {
            const red = isRed(c.suit) ? styles.red : undefined;
            const style: CSSVars = { "--a": `${k * 60}deg`, "--k": k };
            return (
              <div key={k} className={styles.card} style={style}>
                <div className={styles.spin}>
                <div className={styles.float}>
                  <div className={styles.face}>
                    <span className={cx(styles.corner, styles.tl, red)}>
                      {c.rank}
                      <br />
                      {c.suit}
                    </span>
                    <span className={cx(styles.centre, red)}>{c.suit}</span>
                    <span className={cx(styles.corner, styles.br, red)}>
                      {c.rank}
                      <br />
                      {c.suit}
                    </span>
                  </div>
                  <div className={styles.back} />
                </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      {children}
    </div>
  );
}
