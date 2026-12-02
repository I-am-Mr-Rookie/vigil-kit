import type { ThemeTokens } from "@vigil/core";
import { glyphs } from "../glyphs/index.js";

// Warm, dim palette. The only claim is less glare for the caregiver.
export const candleTheme: ThemeTokens = {
  id: "candle",
  color: {
    bg: "#0C0807",
    surface: "#1A1210",
    text: "#EBD9C3",
    textDim: "#B8A08A",
    accent: "#E8913A",
    urgent: "#FF8A78",
    due: "#E6B450",
    info: "#9FB8C8",
    focus: "#F2C879",
    border: "#7A6454",
  },
  font: {
    body: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
    display: 'Georgia, "Iowan Old Style", "Times New Roman", serif',
    numeric: 'Georgia, "Iowan Old Style", "Times New Roman", serif',
    scale: 1,
  },
  radius: 16,
  spacing: 10,
  motion: { slow: 1200, reduced: false },
  glyphs,
};

/** Visual only, no clinical meaning. Not tied to any rule or alert. */
export const GHOST = { floor: 0.15, fullAfterHours: 6 } as const;