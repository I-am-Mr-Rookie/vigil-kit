import type { AppConfig } from "@vigil/core";
import { neutralTheme } from "@vigil/core/ui";

// Placeholder shell config (SK-A). The Dengue Vigil steward replaces this.
export const config: AppConfig = {
  appId: "dengue-vigil",
  schemaVersion: 1,
  migrations: [],
  eventTypes: [],
  rules: [],
  caregiverParams: [],
  catalogs: {
    en: {
      "app.title": { text: "Dengue Vigil", status: "reviewed" },
      "app.does": { text: "Placeholder shell. Not ready for use.", status: "reviewed" },
      "app.doesNot": { text: "It does not diagnose.", status: "reviewed" },
      "app.seekCare": { text: "If in doubt, seek care now.", status: "reviewed" },
      "help.button": { text: "Go to hospital now", status: "reviewed" },
      "help.title": { text: "Go to hospital now", status: "reviewed" },
      "help.fallback": { text: "Call your local emergency number.", status: "reviewed" },
    },
    bn: {},
  },
  defaultLang: "en",
  theme: {
    ...neutralTheme,
    id: "dengue-vigil",
    color: { ...neutralTheme.color, bg: "#10142a", surface: "#1a2040", accent: "#cdbf9e", border: "#38406a" },
  },
  screens: {
    home: () => {
      throw new Error("not implemented");
    },
    signature: () => {
      throw new Error("not implemented");
    },
  },
  help: {
    buttonLabelKey: "help.button",
    titleKey: "help.title",
    items: [],
    numbers: [],
    fallbackKey: "help.fallback",
  },
  firstRun: {
    titleKey: "app.title",
    doesKeys: ["app.does"],
    doesNotKeys: ["app.doesNot"],
    seekCareKey: "app.seekCare",
  },
  scenarios: [],
};
