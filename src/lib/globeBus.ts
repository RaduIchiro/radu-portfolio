import type { Focus, GlobePose, PoseId } from "../data/globePoses";
import type { PlaceId } from "../data/places";

/**
 * The link between the page and the single background globe. Sections register themselves (with
 * their pose), items inside a section ask for a place while they are in the middle of the screen,
 * and the hero's name can ask the guided tour to jump to a place.
 */
export interface PoseEntry {
  id: PoseId;
  el: HTMLElement;
  /** undefined for the hero: its pose is measured from the globe slot */
  pose?: { desktop: GlobePose; narrow: GlobePose };
}

const sections = new Map<PoseId, PoseEntry>();
const itemFocus = new Map<PoseId, PlaceId | null>();
let jumpListener: ((p: PlaceId) => void) | null = null;
let heroSlot: HTMLElement | null = null;
/* the loader holds the globe's entrance until the page is revealed */
let ready = false;
const readyFns = new Set<() => void>();

export const globeBus = {
  register(entry: PoseEntry) {
    sections.set(entry.id, entry);
    return () => {
      if (sections.get(entry.id) === entry) sections.delete(entry.id);
    };
  },
  /** Sections in page order */
  sections(): PoseEntry[] {
    return [...sections.values()].sort((a, b) => (a.el.compareDocumentPosition(b.el) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
  },
  setItemFocus(id: PoseId, place: PlaceId | null) {
    itemFocus.set(id, place);
  },
  itemFocus(id: PoseId): Focus | undefined {
    return itemFocus.get(id) ?? undefined;
  },
  onJump(fn: ((p: PlaceId) => void) | null) {
    jumpListener = fn;
  },
  jump(p: PlaceId) {
    jumpListener?.(p);
  },
  isReady() {
    return ready;
  },
  setReady() {
    if (ready) return;
    ready = true;
    readyFns.forEach((f) => f());
  },
  onReady(fn: () => void) {
    readyFns.add(fn);
    return () => readyFns.delete(fn);
  },
  setHeroSlot(el: HTMLElement | null) {
    heroSlot = el;
  },
  heroSlot() {
    return heroSlot;
  },
};
