import { render } from "preact";
import { createVigil } from "../src/app/createVigil.js";
import type { AppConfig } from "../src/app/appConfig.js";
import { loadLangPrefs } from "../src/i18n/prefs.js";
import { deviceIdSource } from "../src/model/ids.js";
import { memoryStore, openIdbStore, type EventStore } from "../src/storage/store.js";
import { SystemClock, type Clock } from "../src/time/clock.js";
import { makeTranslator } from "../src/i18n/catalog.js";
import { withCore } from "../src/i18n/core.js";
import { applyMotion, loadMotion } from "./motion.js";
import { App, FIRST_RUN_META_KEY, SUBJECT_META_KEY } from "./App.js";
import { registerServiceWorker, whenIdle } from "./registerSw.js";
import { frameCss, shellCss } from "./styles.js";
import { applyTheme, localMinutes } from "./theme.js";
import { devicePrefersDark, hasThemeChoice, loadThemeChoice, resolveTheme, themeFor } from "./ThemeSwitch.js";

const DEVICE_META_KEY = "core.device";

/** Test hooks. Apps call `mountApp(config, root)` only. */
export interface MountDeps {
  readonly store?: EventStore;
  readonly clock?: Clock;
  /** Start with the help panel open (an app route that is the help page). */
  readonly openHelp?: boolean;
}

async function openStore(config: AppConfig): Promise<EventStore> {
  // shortcut: no IndexedDB (private mode, old browser) means a memory store, so logs last until the tab closes.
  if (typeof indexedDB === "undefined") return memoryStore();
  try {
    return await openIdbStore(config.appId, config.migrations);
  } catch {
    return memoryStore();
  }
}

/**
 * Boots an app: store, Vigil, language prefs, theme, shell with the app's screens, service worker.
 * An empty-but-valid `AppConfig` mounts.
 */
export async function mountApp(config: AppConfig, root: HTMLElement, deps: MountDeps = {}): Promise<void> {
  const doc = root.ownerDocument;
  applyTheme(config.theme, doc.documentElement);
  const style = doc.createElement("style");
  style.textContent = shellCss + (config.ui ? frameCss : "");
  doc.head.appendChild(style);
  doc.documentElement.lang = config.defaultLang;

  const store = deps.store ?? (await openStore(config));
  const clock = deps.clock ?? SystemClock;
  let device = await store.getMeta<string>(DEVICE_META_KEY);
  if (typeof device !== "string") {
    device = globalThis.crypto.randomUUID().slice(0, 8);
    await store.setMeta(DEVICE_META_KEY, device);
  }
  // shortcut: the counter restarts per page load; ids stay unique because the clock is part of them. Persist it if two logs can share a millisecond.
  let n = 0;
  const ids = deviceIdSource(device, clock, { next: () => n++ });
  const vigil = await createVigil({ config, store, clock, ids });
  const prefs = await loadLangPrefs(store, config.defaultLang);
  const known = await vigil.watches();
  const saved = await store.getMeta<string>(SUBJECT_META_KEY);
  const watch =
    known.find((w) => w.id === saved) ??
    known[0] ??
    (await vigil.createWatch(makeTranslator(prefs.lang, withCore(config.catalogs), () => undefined)("core.watch.default")));
  const motion = await loadMotion(store);
  applyMotion(motion, doc);
  const themeChoice = await loadThemeChoice(store);
  if (hasThemeChoice(config)) {
    const mode = resolveTheme(themeChoice, devicePrefersDark(doc.defaultView ?? {}), localMinutes(clock.now(), clock.tzOffsetMin()));
    applyTheme(themeFor(config, mode), doc.documentElement);
  }
  const firstRun = (await store.getMeta<boolean>(FIRST_RUN_META_KEY)) !== true;

  let offlineReady = false;
  let apply: (() => void) | null = null;
  const draw = (): void => {
    render(
      <App
        config={config}
        vigil={vigil}
        meta={store}
        watchId={watch.id}
        lang={prefs.lang}
        digits={prefs.digits}
        themeChoice={themeChoice}
        motion={motion}
        firstRun={firstRun}
        offlineReady={offlineReady}
        onUpdate={apply}
        openHelp={deps.openHelp === true}
      />,
      root,
    );
  };
  draw();
  registerServiceWorker(
    (a) =>
      whenIdle(root, () => {
        apply = a;
        draw();
      }),
    () =>
      whenIdle(root, () => {
        offlineReady = true;
        draw();
      }),
  );
}
