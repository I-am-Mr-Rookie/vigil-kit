// UI v2 Run A (U2-A07), revised by Run C1 (DV revision R2): Dengue Vigil in the shared frame. Dock Today, Check, Log, More; the More sheet holds every
// other existing screen until DV-S12 replaces it (Run D). The urgent pill opens the existing Go to hospital now panel.
import type { UiConfig } from "@vigil/core";
import { withCore } from "@vigil/core/ui";
import { bn } from "./i18n/bn.js";
import { en } from "./i18n/en.js";
import { DV_GLYPHS } from "./glyphs.js";
import { DraftMark, makeTopRow } from "./screens/langBar.js";
import { SettingsTop } from "./screens/settings.js";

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
    { id: "settings", labelKey: "dv.more.settings", subtitleKey: "dv.more.settings.sub", glyph: "gear", target: { kind: "core", id: "settings" } },
    { id: "about", labelKey: "dv.more.about", subtitleKey: "dv.more.about.sub", glyph: "book", target: { kind: "core", id: "about" } },
  ],
  // DV revision R2: the hospital pill is centred above a full-width tab bar, and the people button is in the top row.
  dockPlacement: "above",
  peopleInTopBar: true,
  notesInScreen: true,
  urgent: { variant: "filled", glyph: "hospital", bilingual: true },
  glyphs: DV_GLYPHS,
  wordmark: makeTopRow(withCore({ en, bn })),
  topBelow: DraftMark,
  settings: (ctx) => <SettingsTop ctx={ctx} />,
};

