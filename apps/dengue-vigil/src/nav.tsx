// UI v2 Run A (U2-A07), revised by Run C1 (DV revision R2) and Run D: Dengue Vigil in the shared frame. Dock Today, Check, Log, More; More is a
// full page with grouped cards (the approved prototype). The urgent pill opens the existing Go to hospital now panel.
import type { UiConfig } from "@vigil/core";
import { withCore } from "@vigil/core/ui";
import { bn } from "./i18n/bn.js";
import { en } from "./i18n/en.js";
import { DV_GLYPHS } from "./glyphs.js";
import { makeTopRow, TopBelow } from "./screens/langBar.js";
import { ClinicCopyCircle } from "./screens/card.js";
import { NIGHT_FROM_H, NIGHT_TO_H, SettingsTop } from "./screens/settings.js";

export const ui: UiConfig = {
  dock: [
    { id: "home", labelKey: "dv.nav.today", glyph: "today" },
    { id: "signs", labelKey: "dv.nav.check", glyph: "check" },
    { id: "log", labelKey: "dv.nav.log", glyph: "log" },
    { id: "more", labelKey: "dv.nav.more", glyph: "more" },
  ],
  more: [
    { id: "meds", labelKey: "dv.med.title", subtitleKey: "dv.more.meds.sub", glyph: "capsule", tone: "medicine", group: "a", target: { kind: "tab", id: "meds" } },
    { id: "card", labelKey: "dv.card.title", subtitleKey: "dv.more.card.sub", glyph: "card", tone: "check", group: "a", target: { kind: "tab", id: "card" } },
    { id: "people", labelKey: "dv.more.people", subtitleKey: "dv.more.people.sub", glyph: "person", tone: "urine", group: "b", target: { kind: "core", id: "subjects" } },
    { id: "handoff", labelKey: "dv.more.handoff", subtitleKey: "dv.more.handoff.sub", glyph: "handoff", group: "b", target: { kind: "core", id: "handoff" } },
    { id: "transfer", labelKey: "dv.more.transfer", subtitleKey: "dv.more.transfer.sub", glyph: "send", group: "b", target: { kind: "core", id: "transfer" } },
    { id: "settings", labelKey: "dv.more.settings", subtitleKey: "dv.more.settings.sub", glyph: "gear", group: "c", target: { kind: "core", id: "settings" } },
    { id: "about", labelKey: "dv.more.about", subtitleKey: "dv.more.about.sub", glyph: "book", group: "c", target: { kind: "core", id: "about" } },
  ],
  // DV revision R2: the hospital pill is centred above a full-width tab bar, and the people button is in the top row.
  dockPlacement: "above",
  peopleInTopBar: true,
  notesInScreen: true,
  urgent: { variant: "filled", glyph: "hospital", bilingual: true },
  glyphs: DV_GLYPHS,
  wordmark: makeTopRow(withCore({ en, bn })),
  topBelow: TopBelow,
  topRight: (c) => (c.screen?.id === "card" && c.ctx !== null ? <ClinicCopyCircle ctx={c.ctx} /> : null),
  settings: (ctx) => <SettingsTop ctx={ctx} />,
  // The prototype's More: a full page with three grouped cards, and a round back button on the screens opened from it.
  morePage: { titleKey: "dv.page.more" },
  themeHints: (ctx) => ({ auto: ctx.t("dv.settings.autoNote", { a: ctx.fmt.number(NIGHT_FROM_H), b: ctx.fmt.number(NIGHT_TO_H) }) }),
  settingsOwnsLanguage: true,
};

