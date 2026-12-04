import { asInstant, makeTranslator, memoryStore, openIdbStore, SystemClock, type EventStore } from "@vigil/core";
import { applyTheme, devicePrefersDark, localMinutes, mountApp, resolveTheme, THEME_META_KEY, type ThemeChoice } from "@vigil/core/ui";
import { h, render } from "preact";
import { config } from "./config.js";
import { DEMO_NOW, DEMO_TZ_MIN, demoEvents, demoWatch } from "./data/scenario.js";
import { dayTheme, nightTheme } from "./data/theme.js";
import { en } from "./copy/en.js";
import { Landing } from "./screens/Landing.js";
import { installAppStyles, installCss } from "./styles.js";

const tx = (k: string): string => en[k]?.text ?? k;

// Night is the default look (WH-REVISION 1): save it once, so Settings shows it and Automatic is the caregiver's choice.
async function nightFirst(store: EventStore): Promise<void> {
  if (typeof (await store.getMeta<string>(THEME_META_KEY)) !== "string") await store.setMeta(THEME_META_KEY, "night");
}

// Same fallback as the core boot: no IndexedDB (private mode, old browser) means a memory store.
async function openStore(): Promise<EventStore> {
  if (typeof indexedDB === "undefined") return memoryStore();
  try {
    return await openIdbStore(config.appId, config.migrations);
  } catch {
    return memoryStore();
  }
}

// Demo (WH-28): same app on a memory store and a fixed clock. IndexedDB is never opened, so real data is untouched.
// shortcut: core startDemo is not implemented (SK frozen), so the app seeds the store itself; move to core when it lands.
async function mountDemo(root: HTMLElement): Promise<void> {
  const store = memoryStore();
  await store.putWatch(demoWatch);
  await store.append(demoEvents);
  await store.setMeta("core.firstrun.done", true);
  await nightFirst(store);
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
  // The demo night starts at its fixed 3 a.m. and then runs in real time, so the timers move (UI2-WH2).
  const t0 = SystemClock.now();
  const clock = { now: () => asInstant(DEMO_NOW + (SystemClock.now() - t0)), tzOffsetMin: () => DEMO_TZ_MIN };
  await mountApp(config, root, { store, clock });
}

// The home page (WH-S1): its own page, no store, no log. `?home=1` until the routes land (ui-v2 U2-E01 moves it to `/`).
// It follows the saved theme like the app does (night when nothing is saved), so the day home page exists.
async function mountLanding(root: HTMLElement): Promise<void> {
  installCss(document);
  const saved = await (await openStore()).getMeta<string>(THEME_META_KEY);
  const choice: ThemeChoice = saved === "day" || saved === "auto" ? saved : "night";
  const mode = resolveTheme(choice, devicePrefersDark(window), localMinutes(SystemClock.now(), SystemClock.tzOffsetMin()));
  applyTheme(mode === "day" ? dayTheme : nightTheme, document.documentElement);
  document.documentElement.lang = "en";
  document.title = tx("app.title");
  render(h(Landing, { t: makeTranslator("en", { en, bn: {} }, () => undefined) }), root);
}

// Boot is core's job (SK-F). The app supplies config, screens and its own CSS.
const root = document.getElementById("app");
if (root) {
  const params = new URLSearchParams(location.search);
  if (params.has("home")) void mountLanding(root);
  else {
    // App CSS goes in first; its rules start with `html body` so they win over the core CSS added later.
    installAppStyles(document, {
      title: tx("app.title"),
      headDoes: tx("wh.ctx.does"),
      headDoesNot: tx("wh.ctx.doesNot"),
      does: [1, 2, 3, 4].map((n) => tx(`firstrun.does.${n}`)),
      doesNot: [1, 2, 3].map((n) => tx(`firstrun.doesNot.${n}`)),
      care: tx("app.seekCare"),
    });
    void (params.has("demo")
      ? mountDemo(root)
      : openStore().then(async (store) => {
          await nightFirst(store);
          await mountApp(config, root, { store });
        }));
  }
}
