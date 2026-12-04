// The working tool: `/watch/` (IndexedDB), `/demo/` (memory store, seeded story, Demo label) and `/hospital/` (the tool with
// the Go to hospital now page open). Split from main.ts so the home page loads without it.
import { memoryStore, type EventStore } from "@vigil/core";
import { LANG_META_KEY, mountApp, saveLang, THEME_META_KEY, withCore } from "@vigil/core/ui";
import { config } from "./config.js";
import { seedDemo } from "./demo.js";
import { FAMILY } from "./fonts.js";
import { injectAppCss } from "./appCss.js";
import { pickLang } from "./lang.js";
import { mountContext } from "./screens/context.js";
import type { DvRoute } from "./router.js";

export type ToolRoute = Exclude<DvRoute, "home">;

/** Marks the page as the demo. The top bar reads it to show the Demo label on every screen. */
export const DEMO_ATTR = "dvDemo";

export async function bootTool(root: HTMLElement, route: ToolRoute, real: EventStore): Promise<void> {
  const url = new URL(location.href);
  const langs = navigator.languages.length > 0 ? navigator.languages : [navigator.language];
  const { lang, save } = pickLang(url.searchParams.get("lang"), await real.getMeta<string>(LANG_META_KEY), langs);
  const demo = route === "demo";
  // The demo never writes to the visitor's own store: it reads their language and theme, and works in memory.
  const store = demo ? memoryStore() : real;
  if (demo) {
    const theme = await real.getMeta<string>(THEME_META_KEY);
    await seedDemo(store, { lang, theme: typeof theme === "string" ? theme : null });
    document.documentElement.dataset[DEMO_ATTR] = "1";
  } else if (save) await saveLang(store, lang);
  // ?lang= is applied once and saved; drop it so a later switch is not undone by a reload.
  if (url.searchParams.has("lang")) {
    url.searchParams.delete("lang");
    history.replaceState(null, "", url);
  }
  document.documentElement.lang = lang;
  // mountApp adds the shell CSS before its first await, so the app CSS added next comes later and wins at equal specificity.
  const ready = mountApp({ ...config, defaultLang: lang }, root, { store, openHelp: route === "hospital" });
  injectAppCss();
  // The quote face is only fetched when a quote first shows. Ask for it now, so no request is made after load (network silence).
  void document.fonts.load(`italic 400 17px "${FAMILY.quote}"`).catch(() => undefined);
  const side = document.getElementById("dv-ctx");
  if (side) mountContext(side, withCore(config.catalogs));
  await ready;
}
