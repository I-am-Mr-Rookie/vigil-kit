import type { AppConfig } from "@vigil/core";
import { CITATIONS } from "./data/citations.js";
import { MS_PER_HOUR, SIGN_CHECK_PARAM } from "./data/constants.js";
import { RULES } from "./data/rules.js";
import { EVENT_TYPES } from "./events/eventTypes.js";
import { bn } from "./i18n/bn.js";
import { en } from "./i18n/en.js";
import { Numbers, Reasons } from "./screens/goExtras.js";
import { MedsScreen } from "./screens/meds.js";
import { ui } from "./nav.js";
import { ClinicCard, Home, LogScreen, SignsScreen, Watch } from "./screens/screens.js";
import { dayTheme, nightTheme } from "./theme.js";

const MS_PER_MINUTE = 60_000;

// Emergency numbers 999 and 16263 are not verified on an official source (Q-022, Q-023), so `numbers` stays empty
// and the help panel shows "Call your local emergency number".
export const config: AppConfig = {
  appId: "dengue-vigil",
  schemaVersion: 1,
  migrations: [],
  eventTypes: EVENT_TYPES,
  rules: RULES,
  caregiverParams: [
    // Interval chosen by the caregiver. No default. Stored in ms; the chooser (DV-35) shows minutes. Range is an input sanity range, not a clinical threshold.
    { key: SIGN_CHECK_PARAM, labelKey: "dv.check.interval", unitKey: "dv.unit.minutes", min: 5 * MS_PER_MINUTE, max: 24 * MS_PER_HOUR, fromLabelKey: "dv.check.fromLabel" },
  ],
  catalogs: { en, bn },
  defaultLang: "bn",
  theme: nightTheme,
  themes: { night: nightTheme, day: dayTheme },
  screens: {
    home: Home,
    signature: Watch,
    extraTabs: [
      { id: "signs", labelKey: "sign.checkTitle", render: SignsScreen },
      { id: "meds", labelKey: "dv.med.title", render: MedsScreen },
      { id: "card", labelKey: "dv.card.title", render: ClinicCard },
      { id: "log", labelKey: "dv.nav.log", render: LogScreen },
    ],
  },
  help: {
    buttonLabelKey: "help.button",
    titleKey: "help.title",
    items: [
      { id: "seek-care", textKey: "sign.seekCare", citation: CITATIONS["Q-003"] ?? null },
      { id: "watch", textKey: "sign.watch", citation: CITATIONS["Q-004"] ?? null },
    ],
    // Only entries whose quote is verified (R9.3). Empty while Q-022 and Q-023 are unverified.
    // The core list hides the fallback line when it has numbers, so the verified numbers (Q-022, Q-023) are drawn by the "numbers" extra.
    numbers: [],
    fallbackKey: "help.fallback",
    extras: [
      { id: "numbers", labelKey: "dv.go.numbers", render: Numbers },
      { id: "reasons", labelKey: "dv.go.reasons", render: Reasons },
      { id: "card", labelKey: "dv.card.open", tabId: "card" },
    ],
  },
  shell: { handoff: true, transfer: true, subjects: true },
  ui,
  firstRun: {
    titleKey: "app.title",
    doesKeys: ["app.does"],
    doesNotKeys: ["app.doesNot"],
    seekCareKey: "app.seekCare",
  },
  scenarios: [],
};
