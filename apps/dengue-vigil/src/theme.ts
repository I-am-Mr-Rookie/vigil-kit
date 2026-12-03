// Dengue Vigil identity: ink and indigo with bone, soft rounded cards, one indigo accent. Red is for warning signs and
// the hospital action only (design-language). Brief: docs/design/dengue-vigil.md. test/data.test.ts checks AA contrast.
import type { ThemeTokens } from "@vigil/core";

/** Self-hosted faces from src/fonts.ts. The last two names are fallbacks while the files load. */
const FONT_STACK = '"DV Hanken", "DV Anek Bangla", ui-sans-serif, sans-serif';

/** Hand-made 24x24 line glyphs. Path data only. */
export const GLYPHS: Readonly<Record<string, string>> = {
  lantern: "M9 3h6M12 3v2M8 7h8l1 3v7l-2 3H9l-2-3v-7zM12 10v6M8 10h8",
  hourglass: "M6 3h12M6 21h12M7 3c0 5 3 6 5 9-2 3-5 4-5 9M17 3c0 5-3 6-5 9 2 3 5 4 5 9",
  drop: "M12 3c3 4 6 7 6 11a6 6 0 0 1-12 0c0-4 3-7 6-11z",
};

const font = { body: FONT_STACK, display: FONT_STACK, numeric: FONT_STACK, scale: 1.0625 };

/** Night: deep ink ground, bone text, soft periwinkle indigo accent. */
export const nightTheme: ThemeTokens = {
  id: "dengue-vigil",
  color: {
    bg: "#11142B",
    surface: "#1A1F40",
    text: "#EFE9DC",
    textDim: "#B6BAD3",
    accent: "#A9B4F6",
    urgent: "#FF8F88",
    due: "#E9C374",
    info: "#93C8D9",
    focus: "#F4E3B0",
    border: "#3E4677",
  },
  font,
  radius: 14,
  spacing: 8,
  motion: { slow: 4000, reduced: false },
  glyphs: GLYPHS,
};

/** Day: bone paper ground, ink text, deep indigo accent. */
export const dayTheme: ThemeTokens = {
  id: "dengue-vigil-day",
  color: {
    bg: "#F2EDE2",
    surface: "#FBF8F2",
    text: "#181B35",
    textDim: "#4B5070",
    accent: "#3A45A6",
    urgent: "#AE2A2F",
    due: "#7A5200",
    info: "#1E5C75",
    focus: "#181B35",
    border: "#D3CCBC",
  },
  font,
  radius: 14,
  spacing: 8,
  motion: { slow: 4000, reduced: false },
  glyphs: GLYPHS,
};
