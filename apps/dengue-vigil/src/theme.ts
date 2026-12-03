// Dengue Vigil v2 themes (DESIGN-SPEC 3.1): warm paper by day, dark moss by night. Values live in tokens.ts; this file
// maps them onto the 10 core color keys. Red (--vk-urgent) is only for the hospital action and urgent alerts.
// Brief: docs/design/ui-v2/DESIGN-SPEC.md. test/ui2-contrast.test.ts checks every listed ratio.
import type { ThemeTokens } from "@vigil/core";
import { FAMILY } from "./fonts.js";
import { DV_GLYPHS } from "./glyphs.js";
import { CATEGORIES, COLORS, type DvColors, type ThemeMode } from "./tokens.js";

/** Latin from Baloo 2. Bangla body from Noto Sans Bengali; Bangla display from Baloo Da 2. unicode-range picks the face per script. */
const FALLBACK = "ui-sans-serif, sans-serif";
export const FONT_BODY = `"${FAMILY.latin}", "${FAMILY.bnBody}", ${FALLBACK}`;
export const FONT_DISPLAY = `"${FAMILY.latin}", "${FAMILY.bnDisplay}", ${FALLBACK}`;

const font = { body: FONT_BODY, display: FONT_DISPLAY, numeric: FONT_BODY, scale: 1 };

function make(id: string, mode: ThemeMode, c: DvColors): ThemeTokens {
  return {
    id,
    color: {
      bg: c.bg,
      surface: c.surface,
      text: c.text,
      textDim: c.muted,
      accent: c.accent,
      urgent: c.urgentText,
      due: c.dueText,
      info: CATEGORIES[mode].urine.text,
      focus: c.text,
      border: c.line,
    },
    font,
    radius: 24,
    spacing: 8,
    motion: { slow: 4000, reduced: false },
    glyphs: DV_GLYPHS,
  };
}

/** Night: dark moss ground, pale text, mint accent. */
export const nightTheme: ThemeTokens = make("dengue-vigil", "night", COLORS.night);

/** Day: warm paper ground, ink text, deep green accent. */
export const dayTheme: ThemeTokens = make("dengue-vigil-day", "day", COLORS.day);
