/**
 * The name in the hero, cycling through languages. `city` turns the globe to the matching place.
 * Japanese is ready but switched off until Radu confirms the spelling (set `confirmed: true`).
 */
export interface NamePhrase {
  lang: string;
  text: string;
  sub?: string;
  city?: "paris" | "bucharest" | "nagoya";
  confirmed: boolean;
}

export const NAME_PHRASES: readonly NamePhrase[] = [
  { lang: "en", text: "Radu Nakamura", sub: "Radu Ichiro Serban Nakamura", confirmed: true },
  { lang: "fr", text: "Bonjour, je suis Radu", city: "paris", confirmed: true },
  { lang: "ro", text: "Bună, sunt Radu", city: "bucharest", confirmed: true },
  { lang: "ja", text: "ナカムラ・ラドゥ", sub: "中村 ラドゥ 一郎 セルバン", city: "nagoya", confirmed: false },
];

/** Full name, read by screen readers instead of the animated text */
export const FULL_NAME = "Radu Ichiro Serban Nakamura";
export const NAME_START_MS = 5000;
export const NAME_STEP_MS = 5000;
