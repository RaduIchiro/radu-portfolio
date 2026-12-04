import type { PlaceId } from "./places";

/**
 * Where the background globe sits for each section. Scrolling blends from one pose to the next.
 * x, y: centre, as a share of the window; size: diameter, as a share of the window's shorter side;
 * opacity of the characters; grid: brightness of the latitude/longitude "network" lines (0 to 1);
 * focus: "tour" runs the guided tour, a place id holds on that place, "overview" shows the whole route.
 * The hero pose is measured from the globe's slot in the hero layout instead.
 */
export type Focus = "tour" | "overview" | PlaceId;

export interface GlobePose {
  x: number;
  y: number;
  size: number;
  opacity: number;
  grid: number;
  focus: Focus;
  /** 0: the Earth; 1: the globe has rearranged its characters into Radu's face (Skills) */
  face?: number;
}

export type PoseId = "home" | "about" | "experience" | "skills" | "education" | "contact";

export const POSES: Record<Exclude<PoseId, "home">, { desktop: GlobePose; narrow: GlobePose }> = {
  about: {
    desktop: { x: 0.8, y: 0.55, size: 0.95, opacity: 0.42, grid: 0.2, focus: "overview" },
    narrow: { x: 0.5, y: 0.5, size: 1.1, opacity: 0.16, grid: 0.2, focus: "overview" },
  },
  experience: {
    desktop: { x: 0.8, y: 0.52, size: 0.82, opacity: 0.45, grid: 0.2, focus: "overview" },
    narrow: { x: 0.5, y: 0.5, size: 1.05, opacity: 0.16, grid: 0.2, focus: "overview" },
  },
  skills: {
    desktop: { x: 0.765, y: 0.54, size: 0.8, opacity: 0.72, grid: 0.5, focus: "overview", face: 1 },
    narrow: { x: 0.5, y: 0.46, size: 1.05, opacity: 0.32, grid: 0.5, focus: "overview", face: 1 },
  },
  education: {
    desktop: { x: 0.2, y: 0.55, size: 0.72, opacity: 0.38, grid: 0.25, focus: "nagoya" },
    narrow: { x: 0.5, y: 0.5, size: 1.05, opacity: 0.16, grid: 0.25, focus: "nagoya" },
  },
  contact: {
    desktop: { x: 0.5, y: 0.5, size: 0.95, opacity: 0.3, grid: 0.3, focus: "overview" },
    narrow: { x: 0.5, y: 0.5, size: 1.1, opacity: 0.2, grid: 0.3, focus: "overview" },
  },
};
