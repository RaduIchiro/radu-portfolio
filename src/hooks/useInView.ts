import { useEffect, useState, type RefObject } from "react";

interface Options {
  threshold?: number;
  /** Stop observing after the first time the element is visible. */
  once?: boolean;
}

export function useInView(ref: RefObject<Element>, { threshold = 0, once = false }: Options = {}): boolean {
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        setInView(entry.isIntersecting);
        if (entry.isIntersecting && once) io.disconnect();
      },
      { threshold }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, threshold, once]);

  return inView;
}
