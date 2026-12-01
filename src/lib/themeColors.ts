import type { Theme } from "../content";

export interface ThemeColors {
  gold: string;
  ink: string;
}

/** Plain colour values for canvas drawing; they mirror --gold and --ink in styles/global.css. */
const COLORS: Record<Theme, ThemeColors> = {
  dark: { gold: "#C9A24A", ink: "#EFE6D2" },
  light: { gold: "#8C6A1E", ink: "#1A1816" }
};

export const themeColors = (theme: Theme): ThemeColors => COLORS[theme];
