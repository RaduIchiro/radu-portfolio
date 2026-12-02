import type { HandCard } from "../content";
import { cx, type CSSVars } from "../lib/css";
import styles from "./Hand.module.css";

interface Props {
  card: HandCard;
  index: number;
  flipped: boolean;
  hint: string;
  rotation: string;
  lift: string;
  onToggle: () => void;
}

const isRed = (card: HandCard) => card.suit === "♥" || card.suit === "♦";

export function PlayingCard({ card, index, flipped, hint, rotation, lift, onToggle }: Props) {
  const red = isRed(card) ? styles.red : undefined;
  const style: CSSVars = { "--i": index, "--r": rotation, "--y": lift };
  return (
    <div className={cx(styles.slot, flipped && styles.up)} style={style}>
      <button className={cx(styles.card, flipped && styles.flipped)} type="button" aria-pressed={flipped} aria-label={card.title} onClick={onToggle}>
        <div className={styles.inner}>
          <div className={cx(styles.face, styles.front)}>
            <div className={cx(styles.corner, styles.tl, red)}>
              {card.rank}
              <small>{card.suit}</small>
            </div>
            <div className={cx(styles.corner, styles.br, red)}>
              {card.rank}
              <small>{card.suit}</small>
            </div>
            <div className={cx(styles.suit, red)}>{card.suit}</div>
            <h3>{card.title}</h3>
            <div className={styles.org}>{card.org}</div>
            <div className={styles.when}>{card.when}</div>
            <div className={styles.hint}>{hint}</div>
          </div>
          <div className={cx(styles.face, styles.back)}>
            <h3>{card.title}</h3>
            <div className={styles.org}>
              {card.org} · {card.when}
            </div>
            <ul>
              {card.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
            <div className={styles.tags}>
              {card.tags.map((tag) => (
                <span key={tag}>{tag}</span>
              ))}
            </div>
          </div>
        </div>
      </button>
    </div>
  );
}
