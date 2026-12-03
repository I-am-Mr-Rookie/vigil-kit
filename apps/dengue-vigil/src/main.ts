import { memoryStore, openIdbStore, type EventStore } from "@vigil/core";
import { LANG_META_KEY, mountApp, saveLang, withCore } from "@vigil/core/ui";
import { config } from "./config.js";
import { injectAppCss } from "./appCss.js";
import { pickLang } from "./lang.js";
import { mountContext } from "./screens/context.js";
import { mountLangBar } from "./screens/langBar.js";

// Same fallback as the core boot: no IndexedDB (private mode, old browser) means a memory store.
async function openStore(): Promise<EventStore> {
  if (typeof indexedDB === "undefined") return memoryStore();
  try {
    return await openIdbStore(config.appId, config.migrations);
  } catch {
    return memoryStore();
  }
}

async function boot(root: HTMLElement, top: HTMLElement | null): Promise<void> {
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
  if (top) mountLangBar(top, store, withCore(config.catalogs));
  const side = document.getElementById("dv-ctx");
  if (side) mountContext(side, withCore(config.catalogs));
  await ready;
}

const root = document.getElementById("app");
if (root) void boot(root, document.getElementById("dv-top"));
