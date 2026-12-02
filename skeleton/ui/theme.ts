import { notImplemented } from "../src/internal.js";
import type { ThemeTokens } from "../src/theme/tokens.js";

/** Neutral, dim theme for tests and shells. Apps supply their own. */
export const neutralTheme: ThemeTokens = {
  id: "neutral",
  color: {
    bg: "#121316",
    surface: "#1c1e23",
    text: "#d9d6cf",
    textDim: "#a6a39c",
    accent: "#c9a96a",
    urgent: "#ff9d8f",
    due: "#e8c36a",
    info: "#9ab8d4",
    focus: "#e8c36a",
    border: "#3a3d45",
  },
  font: {
    body: "system-ui, sans-serif",
    display: "system-ui, sans-serif",
    numeric: "ui-monospace, monospace",
    scale: 1,
  },
  radius: 12,
  spacing: 8,
  motion: { slow: 600, reduced: false },
  glyphs: {},
};

/** Sets CSS variables on `root`. */
export function applyTheme(t: ThemeTokens, root: HTMLElement): void {
  const s = root.style;
  for (const [k, v] of Object.entries(t.color)) s.setProperty(`--vk-${k}`, v);
  s.setProperty("--vk-font-body", t.font.body);
  s.setProperty("--vk-font-display", t.font.display);
  s.setProperty("--vk-font-numeric", t.font.numeric);
  s.setProperty("--vk-font-scale", String(t.font.scale));
  s.setProperty("--vk-radius", `${t.radius}px`);
  s.setProperty("--vk-space", `${t.spacing}px`);
  s.setProperty("--vk-motion", t.motion.reduced ? "0ms" : `${t.motion.slow}ms`);
}

/** WCAG 2.2 AA check per colour pair. Lands in the theme task. */
export function contrastReport(_t: ThemeTokens): ReadonlyArray<{ pair: string; ratio: number; pass: boolean }> {
  return notImplemented("contrastReport");
}
