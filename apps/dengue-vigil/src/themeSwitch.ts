// Day and night colors. Night is the default; a saved choice or the device preference can switch to day.
import { applyTheme } from "@vigil/core/ui";
import { dayTheme, nightTheme } from "./theme.js";

const THEME_KEY = "dv.theme";
export type ThemeId = "day" | "night";

export function savedThemeId(): ThemeId {
  try {
    const v = localStorage.getItem(THEME_KEY);
    if (v === "day" || v === "night") return v;
    return matchMedia("(prefers-color-scheme: light)").matches ? "day" : "night";
  } catch {
    return "night";
  }
}

export function showTheme(id: ThemeId): void {
  applyTheme(id === "day" ? dayTheme : nightTheme, document.documentElement);
}

export function setThemeId(id: ThemeId): void {
  showTheme(id);
  try {
    localStorage.setItem(THEME_KEY, id);
  } catch {
    // shortcut: without storage the choice lasts until the page closes.
  }
}
