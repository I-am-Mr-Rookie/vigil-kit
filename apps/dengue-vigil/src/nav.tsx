// UI v2 Run A (U2-A07): Dengue Vigil in the shared frame. Dock Today, Check, Log, More; the More sheet holds every
// other existing screen until DV-S12 replaces it (Run D). The urgent pill opens the existing Go to hospital now panel.
import type { UiConfig } from "@vigil/core";
import { withCore } from "@vigil/core/ui";
import { bn } from "./i18n/bn.js";
import { en } from "./i18n/en.js";
import { DraftMark, makeLangSwitch, Wordmark } from "./screens/langBar.js";

/** Hand-drawn 24 x 24 stroke glyphs (1.8 stroke, round caps), DESIGN-SPEC 3.3. Path data only. */
export const NAV_GLYPHS: Readonly<Record<string, string>> = {
  today: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 3a9 9 0 0 1 9 9M12 11.2v1.6",
  check: "M12 3l7 3v5.5c0 4.4-3 7.9-7 9.5-4-1.6-7-5.1-7-9.5V6zM9 12l2.2 2.2L15.5 10",
  log: "M7 4h10a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3zM12 8.5v7M8.5 12h7",
  more: "M5 12a1 1 0 1 0 2 0a1 1 0 1 0-2 0M11 12a1 1 0 1 0 2 0a1 1 0 1 0-2 0M17 12a1 1 0 1 0 2 0a1 1 0 1 0-2 0",
  hospital: "M4 10.5L12 4l8 6.5V20H4zM12 9.5v5M9.5 12h5M10 20v-3h4v3",
  capsule: "M10.6 19.4a4.6 4.6 0 0 1-6.5-6.5l6.3-6.3a4.6 4.6 0 0 1 6.5 6.5zM7.3 9.7l7 7",
  card: "M5 5h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM7 10h6M7 14h9",
  person: "M12 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM5 20a7 7 0 0 1 14 0",
  handoff: "M7 3h10a1.5 1.5 0 0 1 1.5 1.5v15A1.5 1.5 0 0 1 17 21H7a1.5 1.5 0 0 1-1.5-1.5v-15A1.5 1.5 0 0 1 7 3zM12 8v7M9.5 12.5L12 15l2.5-2.5",
  send: "M4 9h15l-3.5-3.5M20 15H5l3.5 3.5",
  settings: "M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4",
  book: "M6 4h12v16H6zM6 13h12",
  back: "M15 5l-7 7 7 7",
};

export const ui: UiConfig = {
  dock: [
    { id: "home", labelKey: "dv.nav.today", glyph: "today" },
    { id: "signs", labelKey: "dv.nav.check", glyph: "check" },
    { id: "log", labelKey: "dv.nav.log", glyph: "log" },
    { id: "more", labelKey: "dv.nav.more", glyph: "more" },
  ],
  more: [
    { id: "meds", labelKey: "dv.med.title", subtitleKey: "dv.more.meds.sub", glyph: "capsule", tone: "medicine", target: { kind: "tab", id: "meds" } },
    { id: "card", labelKey: "dv.card.title", subtitleKey: "dv.more.card.sub", glyph: "card", tone: "check", target: { kind: "tab", id: "card" } },
    { id: "people", labelKey: "dv.more.people", subtitleKey: "dv.more.people.sub", glyph: "person", tone: "urine", target: { kind: "core", id: "subjects" } },
    { id: "handoff", labelKey: "dv.more.handoff", subtitleKey: "dv.more.handoff.sub", glyph: "handoff", target: { kind: "core", id: "handoff" } },
    { id: "transfer", labelKey: "dv.more.transfer", subtitleKey: "dv.more.transfer.sub", glyph: "send", target: { kind: "core", id: "transfer" } },
    { id: "settings", labelKey: "dv.more.settings", subtitleKey: "dv.more.settings.sub", glyph: "settings", target: { kind: "core", id: "settings" } },
    { id: "about", labelKey: "dv.more.about", subtitleKey: "dv.more.about.sub", glyph: "book", target: { kind: "core", id: "about" } },
  ],
  urgent: { variant: "filled", glyph: "hospital", bilingual: true },
  glyphs: NAV_GLYPHS,
  wordmark: Wordmark,
  topRight: makeLangSwitch(withCore({ en, bn })),
  topBelow: DraftMark,
};
