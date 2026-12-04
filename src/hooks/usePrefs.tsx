import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { COPY, SETTINGS, type Copy, type Lang, type Theme } from "../content";
import { storage } from "../lib/storage";

interface Prefs {
  lang: Lang;
  theme: Theme;
  /** User paused the looping animations. */
  paused: boolean;
  t: Copy;
  toggleLang: () => void;
  toggleTheme: () => void;
  togglePaused: () => void;
}

const PrefsContext = createContext<Prefs | null>(null);

const readLang = (): Lang => (storage.get("lang") === "fr" ? "fr" : storage.get("lang") === "en" ? "en" : SETTINGS.defaultLang);
const readTheme = (): Theme => (storage.get("theme") === "light" ? "light" : storage.get("theme") === "dark" ? "dark" : SETTINGS.defaultTheme);

export function PrefsProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(readLang);
  const [theme, setTheme] = useState<Theme>(readTheme);
  const [paused, setPaused] = useState<boolean>(() => storage.get("paused") === "1");

  useEffect(() => {
    document.documentElement.lang = lang;
    storage.set("lang", lang);
  }, [lang]);

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
    storage.set("theme", theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.dataset.paused = paused ? "true" : "false";
    storage.set("paused", paused ? "1" : "0");
  }, [paused]);

  const toggleLang = useCallback(() => setLang((l) => (l === "en" ? "fr" : "en")), []);
  /*
   * The switch is one cross-fade of the whole page (View Transitions: two snapshots, blended on the
   * GPU), so every colour changes together at 60 fps instead of a hundred separate transitions.
   */
  const toggleTheme = useCallback(() => {
    const flip = () => flushSync(() => setTheme((t) => (t === "dark" ? "light" : "dark")));
    const doc = document as Document & { startViewTransition?: (cb: () => void) => { finished: Promise<void> } };
    if (!doc.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return flip();
    const root = document.documentElement;
    root.dataset.themeSwitch = "";
    doc.startViewTransition(flip).finished.finally(() => delete root.dataset.themeSwitch);
  }, []);
  const togglePaused = useCallback(() => setPaused((p) => !p), []);

  const value = useMemo<Prefs>(
    () => ({ lang, theme, paused, t: COPY[lang], toggleLang, toggleTheme, togglePaused }),
    [lang, theme, paused, toggleLang, toggleTheme, togglePaused]
  );

  return <PrefsContext.Provider value={value}>{children}</PrefsContext.Provider>;
}

export function usePrefs(): Prefs {
  const ctx = useContext(PrefsContext);
  if (!ctx) throw new Error("usePrefs must be used inside <PrefsProvider>");
  return ctx;
}
