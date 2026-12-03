import { asInstant, FakeClock, memoryStore } from "@vigil/core";
import { mountApp } from "@vigil/core/ui";
import { config } from "./config.js";
import { DEMO_NOW, DEMO_TZ_MIN, demoEvents, demoWatch } from "./data/scenario.js";
import { en } from "./copy/en.js";
import { installAppStyles } from "./styles.js";

// Demo (WH-28): same app on a memory store and a fixed clock. IndexedDB is never opened, so real data is untouched.
// shortcut: core startDemo is not implemented (SK frozen), so the app seeds the store itself; move to core when it lands.
async function mountDemo(root: HTMLElement, tx: (k: string) => string): Promise<void> {
  const store = memoryStore();
  await store.putWatch(demoWatch);
  await store.append(demoEvents);
  await store.setMeta("core.firstrun.done", true);
  const bar = document.createElement("div");
  bar.className = "wh-demo-banner";
  bar.setAttribute("role", "status");
  const text = document.createElement("span");
  text.textContent = tx("wh.demo.banner");
  const leave = document.createElement("a");
  leave.href = location.pathname;
  leave.textContent = tx("wh.demo.exit");
  leave.style.cssText = "min-height:48px;display:inline-flex;align-items:center";
  bar.append(text, leave);
  root.before(bar);
  await mountApp(config, root, { store, clock: new FakeClock(asInstant(DEMO_NOW), DEMO_TZ_MIN) });
}

// Boot is core's job (SK-F). The app supplies config, screens and its own CSS.
const root = document.getElementById("app");
if (root) {
  const tx = (k: string): string => en[k]?.text ?? k;
  // App CSS goes in first; its rules start with `html body` so they win over the core CSS added later.
  installAppStyles(document, {
    title: tx("app.title"),
    headDoes: tx("wh.ctx.does"),
    headDoesNot: tx("wh.ctx.doesNot"),
    does: [1, 2, 3, 4].map((n) => tx(`firstrun.does.${n}`)),
    doesNot: [1, 2, 3].map((n) => tx(`firstrun.doesNot.${n}`)),
    care: tx("app.seekCare"),
  });
  const mounted = new URLSearchParams(location.search).has("demo") ? mountDemo(root, tx) : mountApp(config, root);
  // The content area is the one scroll region (styles.ts), so keyboard users must be able to focus it to scroll.
  // shortcut: set from the app because the core <main> takes no attributes; move to core if it adds one.
  void mounted.then(() => root.querySelector(".vk-main")?.setAttribute("tabindex", "0"));
}
