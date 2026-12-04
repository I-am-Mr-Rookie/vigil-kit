import { memoryStore, openIdbStore, type EventStore } from "@vigil/core";
import { LANG_META_KEY, registerServiceWorker, settleRoute } from "@vigil/core/ui";
import { pickLang } from "./lang.js";
import { ROUTES, type DvRoute } from "./router.js";

const APP_ID = "dengue-vigil";

// Same fallback as the core boot: no IndexedDB (private mode, old browser) means a memory store.
async function openStore(): Promise<EventStore> {
  if (typeof indexedDB === "undefined") return memoryStore();
  try {
    // The home page and the tool share one database. The schema is the app's own (config.ts); the home page only reads
    // and writes meta, so it opens the same store without importing the config.
    return await openIdbStore(APP_ID, []);
  } catch {
    return memoryStore();
  }
}

/** Opened from the home screen: the phone is running the installed app. */
const isStandalone = (): boolean => matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;

async function boot(root: HTMLElement): Promise<void> {
  // Redirects (old links, standalone, a missing slash) are applied before the first paint, so Back never returns to them.
  const here = new URL(location.href);
  const settled = settleRoute(here, { standalone: isStandalone() }, ROUTES);
  if (settled.href !== `${here.pathname}${here.search}${here.hash}`) history.replaceState(null, "", settled.href);
  const route = settled.route as DvRoute;
  const store = await openStore();
  if (route === "home") {
    document.getElementById("dv-ctx")?.remove();
    const langs = navigator.languages.length > 0 ? navigator.languages : [navigator.language];
    const { lang } = pickLang(null, await store.getMeta<string>(LANG_META_KEY), langs);
    const { mountHome } = await import("./home/home.js");
    await mountHome(root, store, lang);
    // The home page works offline too: it registers the same service worker the tool does.
    registerServiceWorker(() => undefined);
    return;
  }
  const { bootTool } = await import("./tool.js");
  await bootTool(root, route, store);
}

const root = document.getElementById("app");
if (root) void boot(root);
