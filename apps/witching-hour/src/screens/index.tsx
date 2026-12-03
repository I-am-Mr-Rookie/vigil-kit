import type { ScreenRegistry } from "@vigil/core";
import { Ghost } from "./Ghost.js";
import { Home } from "./Home.js";
import { Handoff, Medicine, Night } from "./Tabs.js";

// Dock (UI v2 Run A, nav.tsx): Tonight (home), Night, Medicine, More. The More sheet opens Changing of the guard
// (handoff), Crying (the existing "More logs" view) and Temperature (the existing temperature sheet) as tabs.
export const screens: ScreenRegistry = {
  home: (ctx) => <Home {...ctx} />,
  signature: (ctx) => <Ghost ctx={ctx} />,
  extraTabs: [
    { id: "night", labelKey: "wh.tab.night", render: (ctx) => <Night {...ctx} /> },
    { id: "medicine", labelKey: "wh.nav.medicine", render: (ctx) => <Medicine {...ctx} /> },
    { id: "handoff", labelKey: "wh.nav.handoff", render: (ctx) => <Handoff {...ctx} /> },
    { id: "crying", labelKey: "wh.tab.crying", render: (ctx) => <Home {...ctx} start="more" /> },
    { id: "temp", labelKey: "wh.type.temp", render: (ctx) => <Home {...ctx} start={{ sheet: "wh.temp" }} /> },
  ],
};
