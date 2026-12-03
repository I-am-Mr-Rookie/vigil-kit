import type { ScreenRegistry } from "@vigil/core";
import { Ghost } from "./Ghost.js";
import { Home } from "./Home.js";
import { Handoff, Medicine, Night } from "./Tabs.js";

// Tabs are the core shell's own bottom tab bar: Home, Night, Medicine, Handoff, Transfer (core), Settings.
export const screens: ScreenRegistry = {
  home: (ctx) => <Home {...ctx} />,
  signature: (ctx) => <Ghost ctx={ctx} />,
  extraTabs: [
    { id: "night", labelKey: "wh.tab.night", render: (ctx) => <Night {...ctx} /> },
    { id: "medicine", labelKey: "wh.nav.medicine", render: (ctx) => <Medicine {...ctx} /> },
    { id: "handoff", labelKey: "wh.nav.handoff", render: (ctx) => <Handoff {...ctx} /> },
  ],
};
