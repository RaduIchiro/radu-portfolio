import type { PlaceId } from "./places";

/** Where each job happened, by its file name in content.ts (no entry: shown without a place). */
export const EXPERIENCE_PLACES: Readonly<Record<string, PlaceId>> = {
  "republican-guard.doc": "paris",
  "maison-scheffer.doc": "paris",
  "garde-republicaine.doc": "paris",
  "investment-portfolio.doc": "nagoya",
  "portefeuille.doc": "nagoya",
  "praetorian-trajan.doc": "paris",
  "hitachi-vantara.doc": "lisbon",
};

/** Education cities (content.ts CityIndex: 0 Bucharest, 1 Paris, 2 Nagoya) */
export const EDUCATION_PLACES: readonly PlaceId[] = ["bucharest", "paris", "nagoya"];
