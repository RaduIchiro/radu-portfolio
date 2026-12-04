import { useEffect, useRef, useState } from "react";
import { cx } from "../lib/css";
import { CharText } from "./CharText";

/** A section heading that reveals character by character the first time it comes on screen. */
export function RevealHeading({ id, text, className }: { id: string; text: string; className?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  const [state, setState] = useState<"wait" | "in">("wait");
  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) return setState("in");
    const io = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) {
          setState("in");
          io.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <h2 ref={ref} id={id} className={cx("display", className)} aria-label={text}>
      <CharText text={text} state={state} step={22} silver />
    </h2>
  );
}
