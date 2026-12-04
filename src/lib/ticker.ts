/**
 * One frame clock for the page. Smooth scrolling runs first (order 0), then everything that reads
 * the scroll position (the globe, order 1), so they always move together in the same frame.
 */
type Tick = (time: number) => void;
const subs: { fn: Tick; order: number }[] = [];
let raf = 0;
const run = (t: number) => {
  raf = requestAnimationFrame(run);
  for (const s of subs) s.fn(t);
};

export function onTick(fn: Tick, order = 1): () => void {
  subs.push({ fn, order });
  subs.sort((a, b) => a.order - b.order);
  if (!raf) raf = requestAnimationFrame(run);
  return () => {
    const i = subs.findIndex((s) => s.fn === fn);
    if (i >= 0) subs.splice(i, 1);
    if (!subs.length) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  };
}
