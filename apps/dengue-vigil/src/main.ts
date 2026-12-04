import { memoryStore, openIdbStore, type EventStore } from "@vigil/core";
import { LANG_META_KEY, mountApp, saveLang, withCore } from "@vigil/core/ui";
import { config } from "./config.js";
import { FAMILY } from "./fonts.js";
import { injectAppCss } from "./appCss.js";
import { pickLang } from "./lang.js";
import { mountContext } from "./screens/context.js";

// Same fallback as the core boot: no IndexedDB (private mode, old browser) means a memory store.
async function openStore(): Promise<EventStore> {
  if (typeof indexedDB === "undefined") return memoryStore();
  try {
    return await openIdbStore(config.appId, config.migrations);
  } catch {
    return memoryStore();
  }
}

async function boot(root: HTMLElement): Promise<void> {
  const store = await openStore();
  const url = new URL(location.href);
  const langs = navigator.languages.length > 0 ? navigator.languages : [navigator.language];
  const { lang, save } = pickLang(url.searchParams.get("lang"), await store.getMeta<string>(LANG_META_KEY), langs);
  if (save) await saveLang(store, lang);
  // ?lang= is applied once and saved; drop it so a later switch is not undone by a reload.
  if (url.searchParams.has("lang")) {
    url.searchParams.delete("lang");
    history.replaceState(null, "", url);
  }
  document.documentElement.lang = lang;
  // mountApp adds the shell CSS before its first await, so the app CSS added next comes later and wins at equal specificity.
  const ready = mountApp({ ...config, defaultLang: lang }, root, { store });
  injectAppCss();
  // The quote face is only fetched when a quote first shows. Ask for it now, so no request is made after load (network silence).
  void document.fonts.load(`italic 400 17px "${FAMILY.quote}"`).catch(() => undefined);
  const side = document.getElementById("dv-ctx");
  if (side) mountContext(side, withCore(config.catalogs));
  await ready;
}

const root = document.getElementById("app");
if (root) void boot(root);
