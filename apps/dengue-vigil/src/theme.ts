// Dengue Vigil identity: ink and indigo, bone text, square corners, serif numerals. Red is for urgent alerts only (design-language).
// Hex values are proposals; test/theme.test.ts is the authority on contrast.
import type { ThemeTokens } from "@vigil/core";

/** Hand-made 24x24 line glyphs. Path data only. */
export const GLYPHS: Readonly<Record<string, string>> = {
  lantern: "M9 3h6M12 3v2M8 7h8l1 3v7l-2 3H9l-2-3v-7zM12 10v6M8 10h8",
  hourglass: "M6 3h12M6 21h12M7 3c0 5 3 6 5 9-2 3-5 4-5 9M17 3c0 5-3 6-5 9 2 3 5 4 5 9",
  drop: "M12 3c3 4 6 7 6 11a6 6 0 0 1-12 0c0-4 3-7 6-11z",
};

const serif = 'Georgia, "Times New Roman", serif';
// Local Bangla fonts only (no remote font, nothing shipped): each platform has one of these.
const sans = 'system-ui, "Noto Sans Bengali", "Nirmala UI", "Kohinoor Bangla", "Bangla Sangam MN", "Shonar Bangla", "Segoe UI", sans-serif';

export const nightTheme: ThemeTokens = {
  id: "dengue-vigil",
  color: {
    bg: "#0E1424",
    surface: "#1B2447",
    text: "#E6E0D2",
    textDim: "#AAB4D0",
    accent: "#D8C99B",
    urgent: "#FF6B70",
    due: "#E3B866",
    info: "#9FB0E0",
    focus: "#F1ECE0",
    border: "#7C8AB0",
  },
  font: { body: sans, display: serif, numeric: serif, scale: 1.1 },
  radius: 2,
  spacing: 8,
  motion: { slow: 4000, reduced: false },
  glyphs: GLYPHS,
};

export const dayTheme: ThemeTokens = {
  id: "dengue-vigil-day",
  color: {
    bg: "#F1ECE0",
    surface: "#E4DDCB",
    text: "#1A2038",
    textDim: "#4A5272",
    accent: "#2A3A7A",
    urgent: "#B3262B",
    due: "#7A4F00",
    info: "#2A3A7A",
    focus: "#1A2038",
    border: "#5C6688",
  },
  font: nightTheme.font,
  radius: 2,
  spacing: 8,
  motion: { slow: 4000, reduced: false },
  glyphs: GLYPHS,
};
