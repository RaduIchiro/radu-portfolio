/**
 * Places shown on the hero globe. Add, remove or reorder cities here: the globe draws a marker for
 * each one, and the route goes through ROUTE in that order.
 */
export interface Place {
  id: string;
  /** Label on the globe, per language (shown in capitals) */
  name: { en: string; fr: string };
  lat: number;
  lon: number;
  /** IANA time zone, for the live local time in the label */
  timeZone: string;
  /** Where Radu is now: the marker gets a slow pulsing ring and "NOW" */
  current?: boolean;
}

export const PLACES: readonly Place[] = [
  { id: "paris", name: { en: "Paris", fr: "Paris" }, lat: 48.86, lon: 2.35, timeZone: "Europe/Paris" },
  { id: "bucharest", name: { en: "Bucharest", fr: "Bucarest" }, lat: 44.43, lon: 26.1, timeZone: "Europe/Bucharest" },
  { id: "nagoya", name: { en: "Nagoya", fr: "Nagoya" }, lat: 35.18, lon: 136.9, timeZone: "Asia/Tokyo", current: true },
];

/** The route, by place id, in travel order */
export const ROUTE: readonly string[] = ["paris", "bucharest", "nagoya"];

/** Resting view of the globe: centre of the visible face (Paris, Bucharest and Nagoya all in front) */
export const GLOBE_VIEW = { lat: 32, lon: 68 } as const;
