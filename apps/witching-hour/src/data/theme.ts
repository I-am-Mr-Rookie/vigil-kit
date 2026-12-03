import type { ThemeTokens } from "@vigil/core";
import { glyphs } from "../glyphs/index.js";

// Warm, dim palette: candle amber on warm near-black, bone text. The only claim is less glare for the caregiver.
// Fonts are self-hosted (see styles.ts @font-face); the fallbacks only cover the first paint.
export const candleTheme: ThemeTokens = {
  id: "candle",
  color: {
    bg: "#14100D",
    surface: "#1F1915",
    text: "#F3E7D9",
    textDim: "#C2AE9A",
    accent: "#F2A65A",
    urgent: "#FF9580",
    due: "#EEC46A",
    info: "#A9C3D3",
    focus: "#FFD59A",
    border: "#6F5D50",
  },
  font: {
    body: '"WH Text", "Segoe UI", sans-serif',
    display: '"WH Display", Georgia, serif',
    numeric: '"WH Display", Georgia, serif',
    scale: 1,
  },
  radius: 18,
  spacing: 8,
  motion: { slow: 1200, reduced: false },
  glyphs,
};

/** Visual only, no clinical meaning. Not tied to any rule or alert. */
export const GHOST = { floor: 0.15, fullAfterHours: 6 } as const;
