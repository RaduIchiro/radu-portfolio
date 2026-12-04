/**
 * Places shown on the globe. Add, remove or reorder cities here: the globe draws a marker for each
 * route place, and the route goes through ROUTE in that order. Places off the route (onRoute: false)
 * only show their marker while the globe is focused on them (for example from the Experience list).
 */
export interface Place {
  id: string;
  /** Label on the globe, per language (shown in capitals) */
  name: { en: string; fr: string };
  country: { en: string; fr: string };
  /** One short line, shown when the guided tour stops on the place */
  note: { en: string; fr: string };
  lat: number;
  lon: number;
  /** IANA time zone, for the live local time in the label */
  timeZone: string;
  /** Where Radu is now: the marker gets a slow pulsing ring and "NOW" */
  current?: boolean;
  onRoute?: boolean;
}

export type PlaceId = "paris" | "bucharest" | "nagoya" | "lisbon";

export const PLACES: readonly (Place & { id: PlaceId })[] = [
  {
    id: "paris",
    name: { en: "Paris", fr: "Paris" },
    country: { en: "France", fr: "France" },
    note: { en: "Where I grew up", fr: "Là où j'ai grandi" },
    lat: 48.86,
    lon: 2.35,
    timeZone: "Europe/Paris",
    onRoute: true,
  },
  {
    id: "bucharest",
    name: { en: "Bucharest", fr: "Bucarest" },
    country: { en: "Romania", fr: "Roumanie" },
    note: { en: "Family roots", fr: "Racines familiales" },
    lat: 44.43,
    lon: 26.1,
    timeZone: "Europe/Bucharest",
    onRoute: true,
  },
  {
    id: "nagoya",
    name: { en: "Nagoya", fr: "Nagoya" },
    country: { en: "Japan", fr: "Japon" },
    note: { en: "Studying now · NUCB", fr: "Études en cours · NUCB" },
    lat: 35.18,
    lon: 136.9,
    timeZone: "Asia/Tokyo",
    current: true,
    onRoute: true,
  },
  {
    id: "lisbon",
    name: { en: "Lisbon", fr: "Lisbonne" },
    country: { en: "Portugal", fr: "Portugal" },
    note: { en: "Observation internship · 2021", fr: "Stage d'observation · 2021" },
    lat: 38.72,
    lon: -9.14,
    timeZone: "Europe/Lisbon",
  },
];

/** The route, by place id, in travel order (also the order of the guided tour) */
export const ROUTE: readonly PlaceId[] = ["paris", "bucharest", "nagoya"];

/** Overview of the tour: centre of the visible face, with Paris, Bucharest and Nagoya all in front */
export const GLOBE_VIEW = { lat: 32, lon: 68 } as const;

/** Guided tour timing (ms) and camera distance (1 = overview, smaller = closer) */
export const TOUR = {
  flight: 2500,
  flightPhone: 1900,
  holdCity: 3500,
  holdOverview: 2000,
  /** idle time after a drag before the tour takes over again */
  resumeAfter: 4000,
  zoomOverview: 1,
  zoomCity: 0.65,
  /** extra distance mid-flight between two cities, so the curve of the planet shows */
  hop: 0.14,
} as const;
