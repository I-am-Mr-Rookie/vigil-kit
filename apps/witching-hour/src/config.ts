import type { AppConfig, Catalog } from "@vigil/core";
import { h, type VNode } from "preact";
import { en } from "./copy/en.js";
import { citedBlocks, enabledBlocks } from "./data/citedBlocks.js";
import { eventTypes } from "./data/eventTypes.js";
import { rules } from "./data/rules.js";
import { dayTheme, nightTheme } from "./data/theme.js";
import { screens } from "./screens/index.js";
import { helpExtras } from "./screens/Cited.js";
import { HelpScreen } from "./screens/Help.js";
import { ui } from "./nav.js";

// Get help items come from enabled cited blocks only. Disabled blocks never render.
const helpBlocks = enabledBlocks("get_help");
const helpItems = helpBlocks.map((b) => ({ id: b.id, textKey: b.id, citation: b.citation }));
const helpSource = helpBlocks.find((b) => b.citation !== null)?.citation ?? null;
const blockCatalog: Catalog = Object.fromEntries(
  citedBlocks.flatMap((b) =>
    b.enabled && b.citation ? [[b.id, { text: b.citation.quote, status: "source-verbatim" as const, clinical: true }]] : [],
  ),
);

export const config: AppConfig = {
  appId: "witching-hour",
  schemaVersion: 1,
  migrations: [],
  eventTypes,
  rules,
  caregiverParams: [],
  // English only in v1 (SK-REQ-6): bn stays empty.
  catalogs: { en: { ...en, ...blockCatalog }, bn: {} },
  defaultLang: "en",
  theme: nightTheme,
  themes: { night: nightTheme, day: dayTheme },
  screens,
  help: {
    buttonLabelKey: "help.button",
    titleKey: "help.title",
    items: helpItems,
    // QA-WH-G4 #3: the cited list stays short (only verified quotes ship), so the panel also shows where it
    // comes from and the verified "need a break" quotes for a parent at the end of their rope.
    extras: helpExtras(helpSource),
    numbers: [],
    fallbackKey: "help.fallback",
    // Prototype: a back button, "A health service (NHS) says:" under the title (both quotes are NHS), and each quote's source line.
    leadKey: "wh.lead.nhs",
    backKey: "wh.help.back",
    itemSources: true,
    screen: (ctx, api) => h(HelpScreen, { ctx, items: helpItems, source: helpSource, onClose: api.onClose }) as VNode,
  },
  firstRun: {
    titleKey: "app.title",
    doesKeys: ["firstrun.does.1", "firstrun.does.2", "firstrun.does.3", "firstrun.does.4"],
    doesNotKeys: ["firstrun.doesNot.1", "firstrun.doesNot.2", "firstrun.doesNot.3"],
    seekCareKey: "app.seekCare",
  },
  scenarios: [],
  // Core TransferView (file export/import). Handoff stays the app's own tab (handoffLines).
  shell: { transfer: true },
  ui,
};
