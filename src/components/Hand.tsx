import { useRef, useState } from "react";
import { useInView } from "../hooks/useInView";
import { usePrefs } from "../hooks/usePrefs";
import { PlayingCard } from "./PlayingCard";
import { DecoDivider } from "./DecoDivider";
import { SectionHeading } from "./SectionHeading";
import styles from "./Hand.module.css";
import { cx } from "../lib/css";

/** Fan positions for the cards, from left to right. */
const FAN = [
  { r: "-9deg", y: "26px" },
  { r: "0deg", y: "0px" },
  { r: "9deg", y: "26px" }
] as const;

export function Hand() {
  const { t } = usePrefs();
  const ref = useRef<HTMLDivElement>(null);
  /* the cards are dealt again each time the section arrives */
  const dealt = useInView(ref, { threshold: 0.25 });
  const [flipped, setFlipped] = useState<boolean[]>(() => t.table.hand.map(() => false));
  const allUp = flipped.every(Boolean);

  const toggle = (i: number) => setFlipped((f) => f.map((v, j) => (j === i ? !v : v)));
  const toggleAll = () => {
    const target = !allUp;
    t.table.hand.forEach((_, i) => window.setTimeout(() => setFlipped((f) => f.map((v, j) => (j === i ? target : v))), i * 140));
  };

  return (
    <section className="band" id="table">
      <DecoDivider />
      <div className="wrap">
        <SectionHeading kicker={t.table.kicker} title={t.table.title} intro={t.table.intro} />
        <div ref={ref} className={cx(styles.hand, dealt && styles.dealt)}>
          {t.table.hand.map((card, i) => {
            const pos = FAN[i] ?? FAN[1];
            return (
              <PlayingCard
                key={card.rank + card.suit}
                card={card}
                index={i}
                flipped={flipped[i] ?? false}
                hint={t.table.hint}
                rotation={pos.r}
                lift={pos.y}
                onToggle={() => toggle(i)}
              />
            );
          })}
        </div>
        <div className={styles.tools}>
          <button className="btn" type="button" onClick={toggleAll}>
            {allUp ? t.table.unflipAll : t.table.flipAll}
          </button>
        </div>
      </div>
    </section>
  );
}
