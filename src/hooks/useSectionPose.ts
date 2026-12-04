import { useEffect, type RefObject } from "react";
import { POSES, type PoseId } from "../data/globePoses";
import type { PlaceId } from "../data/places";
import { globeBus } from "../lib/globeBus";

/** A section declares where the background globe sits while it is on screen (see data/globePoses.ts). */
export function useSectionPose(id: PoseId, ref: RefObject<HTMLElement>): void {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    return globeBus.register({ id, el, pose: id === "home" ? undefined : POSES[id] });
  }, [id, ref]);
}

/**
 * An item inside a section (a job, a school) turns the globe to its place while it crosses the
 * middle of the screen.
 */
export function useFocusPlace(section: PoseId, ref: RefObject<HTMLElement>, place: PlaceId | null | undefined): void {
  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) globeBus.setItemFocus(section, place ?? null);
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [section, ref, place]);
}
