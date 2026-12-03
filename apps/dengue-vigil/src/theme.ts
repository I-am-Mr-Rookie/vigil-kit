// Dengue Vigil themes (DV-REVISION.md section 1): a grey page with white cards by day, black with dark cards by night. Values
// live in tokens.ts; this file maps them onto the 10 core color keys. Red (--vk-urgent) is only for the hospital action and urgent alerts.
// test/ui2-contrast.test.ts checks the listed ratios.
import type { ThemeTokens } from "@vigil/core";
import { FAMILY } from "./fonts.js";
import { DV_GLYPHS } from "./glyphs.js";
import { COLORS, type DvColors } from "./tokens.js";

/** Latin from Figtree; Bangla from Noto Sans Bengali. unicode-range picks the face per script. */
const FALLBACK = "ui-sans-serif, sans-serif";
export const FONT_BODY = `"${FAMILY.latin}", "${FAMILY.bnBody}", ${FALLBACK}`;
export const FONT_DISPLAY = `"${FAMILY.latin}", "${FAMILY.bnBody}", ${FALLBACK}`;

const font = { body: FONT_BODY, display: FONT_DISPLAY, numeric: FONT_BODY, scale: 1 };

function make(id: string, c: DvColors): ThemeTokens {
  return {
    id,
    color: {
      bg: c.bg,
      surface: c.surface,
      text: c.text,
      textDim: c.muted,
      accent: c.btn,
      urgent: c.urgentText,
      due: c.text,
      info: c.muted,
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

/** Night: black page, dark cards, pale ink. */
export const nightTheme: ThemeTokens = make("dengue-vigil", COLORS.night);

/** Day: grey page, white cards, black ink. */
export const dayTheme: ThemeTokens = make("dengue-vigil-day", COLORS.day);
