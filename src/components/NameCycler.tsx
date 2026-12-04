import { useEffect, useRef, useState } from "react";
import { FULL_NAME, NAME_PHRASES, NAME_START_MS, NAME_STEP_MS } from "../data/names";
import { usePrefs } from "../hooks/usePrefs";
import { cx } from "../lib/css";
import { globeBus } from "../lib/globeBus";
import { CharText } from "./CharText";
import styles from "./NameCycler.module.css";

const PHRASES = NAME_PHRASES.filter((p) => p.confirmed);

/**
 * The name in the hero, saying hello in each of Radu's languages in turn (5 s each, from 5 s after
 * load). Each change runs per character: the old text leaves, the new one arrives. Every phrase is
 * also laid out invisibly in the same spot, so the block keeps the size of the largest and nothing
 * below it moves. Hovering pauses it; screen readers only get the full name. When the language has
 * a city, the globe flies there.
 */
export function NameCycler({ id, className }: { id: string; className?: string }) {
  const { paused } = usePrefs();
  const [i, setI] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);
  const [started, setStarted] = useState(false);
  const hover = useRef(false);

  useEffect(() => {
    if (paused || PHRASES.length < 2) return;
    let timer = window.setTimeout(function tick() {
      if (!hover.current && !document.hidden) {
        setStarted(true);
        setI((cur) => {
          setPrev(cur);
          const next = (cur + 1) % PHRASES.length;
          const city = PHRASES[next]?.city;
          if (city) globeBus.jump(city);
          return next;
        });
      }
      timer = window.setTimeout(tick, NAME_STEP_MS);
    }, started ? NAME_STEP_MS : NAME_START_MS);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused]);

  /*
   * The leaving phrase is removed once its exit has played, rather than left in place at opacity 0:
   * Safari does not always repaint the silver (background-clip: text) letters when their animated
   * opacity ends, which left every phrase stacked on top of the next.
   */
  useEffect(() => {
    if (prev === null) return;
    const len = PHRASES[prev]?.text.length ?? 0;
    const t = window.setTimeout(() => setPrev(null), len * 12.5 + 700);
    return () => window.clearTimeout(t);
  }, [prev, i]);

  const cur = PHRASES[i]!;
  const old = prev !== null ? PHRASES[prev] : undefined;
  return (
    <h1 id={id} className={cx(styles.name, className)} aria-label={FULL_NAME} onPointerEnter={() => (hover.current = true)} onPointerLeave={() => (hover.current = false)}>
      {/* the size of the largest phrase */}
      {PHRASES.map((p) => (
        <span key={p.lang} className={styles.ghost} aria-hidden="true">
          <span className={styles.main}>{p.text}</span>
          <span className={styles.sub}>{p.sub ?? " "}</span>
        </span>
      ))}
      {old && (
        <span key={`out-${prev}-${i}`} className={cx(styles.slot, styles.leaving)} aria-hidden="true" lang={old.lang}>
          <CharText className={styles.main} text={old.text} state="out" silver />
          {old.sub && <CharText className={styles.sub} text={old.sub} state="out" step={12} />}
        </span>
      )}
      <span key={`in-${i}`} className={styles.slot} aria-hidden="true" lang={cur.lang}>
        <CharText className={styles.main} text={cur.text} state={started ? "in" : "rest"} silver />
        {cur.sub && <CharText className={cx(styles.sub, started && styles.subLate)} text={cur.sub} state={started ? "in" : "rest"} step={12} />}
      </span>
    </h1>
  );
}
