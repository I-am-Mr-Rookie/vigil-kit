import type { ThemeTokens } from "@vigil/core";
import { glyphs } from "../glyphs/index.js";
import { COLORS, type WhColors } from "../tokens.js";

// Witching Hour themes (WH-REVISION 1): night by default, day as in Dengue Vigil. Values live in tokens.ts; this file maps them onto
// the 10 core color keys. Fonts are self-hosted (see styles.ts @font-face); the fallbacks only cover the first paint.
// The only claim for the night palette is less glare for the caregiver.
const FALLBACK = "ui-sans-serif, system-ui, sans-serif";
const FONT_BODY = `"WH Text", ${FALLBACK}`;

function make(id: string, c: WhColors): ThemeTokens {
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
    font: { body: FONT_BODY, display: FONT_BODY, numeric: `"WH Number", ${FONT_BODY}`, scale: 1 },
    radius: 24,
    spacing: 8,
    motion: { slow: 1200, reduced: false },
    glyphs,
  };
}

/** Night: black page, dark cards, pale ink. The default. */
export const nightTheme: ThemeTokens = make("witching-hour", COLORS.night);

/** Day: grey page, white cards, black ink. */
export const dayTheme: ThemeTokens = make("witching-hour-day", COLORS.day);

/** Visual only, no clinical meaning. Not tied to any rule or alert. */
export const GHOST = { floor: 0.15, fullAfterHours: 6 } as const;
