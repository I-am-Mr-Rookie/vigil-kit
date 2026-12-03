import { useEffect, useMemo, useState } from "preact/hooks";
import type { AppConfig, ScreenContext } from "../src/app/appConfig.js";
import type { Vigil, WatchSnapshot } from "../src/app/createVigil.js";
import { makeTranslator } from "../src/i18n/catalog.js";
import { withCore } from "../src/i18n/core.js";
import { saveDigits, saveLang, type DigitStyle, type MetaStore } from "../src/i18n/prefs.js";
import type { LogResult } from "../src/log/eventLog.js";
import type { VigilEvent, WatchId } from "../src/model/types.js";
import type { Alert } from "../src/rules/types.js";
import { makeFormatter, type Lang } from "../src/time/format.js";
import { AlertStack, WhyView } from "./Alerts.js";
import { AppShell } from "./AppShell.js";
import { VigilContext, type VigilUi } from "./context.js";
import { UndoBar } from "./Log.js";
import { About, DeleteAll, DigitStyleToggle, FirstRun, LanguageToggle } from "./Settings.js";
import { hasThemeChoice, THEME_META_KEY, themeFor, ThemeToggle, type ThemeChoice } from "./ThemeSwitch.js";
import { applyTheme } from "./theme.js";
import { HandoffView, TransferView } from "./Transfer.js";

export const FIRST_RUN_META_KEY = "core.firstrun.done";
const SETTINGS_TAB = "core.settings";
const HANDOFF_TAB = "core.handoff";
const TRANSFER_TAB = "core.transfer";

const ICONS: Readonly<Record<string, string>> = {
  home: "M3 11l9-8 9 8v10h-6v-6H9v6H3z",
  [HANDOFF_TAB]: "M4 12h12m0 0l-4-4m4 4l-4 4M20 4v16",
  [TRANSFER_TAB]: "M7 4v14m0 0l-4-4m4 4l4-4M17 20V6m0 0l-4 4m4-4l4 4",
  [SETTINGS_TAB]: "M4 6h16M4 12h16M4 18h16M9 4v4M15 10v4M8 16v4",
};
const DEFAULT_ICON = "M12 4a8 8 0 100 16 8 8 0 000-16z";

/** Hand-made tab icon. Decorative: the label carries the name. */
function TabIcon(props: { id: string }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d={ICONS[props.id] ?? DEFAULT_ICON} />
    </svg>
  );
}

type View = { k: "tab"; id: string } | { k: "why"; alert: Alert } | { k: "about" };

export interface AppProps {
  readonly config: AppConfig;
  readonly vigil: Vigil;
  readonly meta: MetaStore;
  readonly watchId: WatchId;
  readonly lang: Lang;
  readonly digits: DigitStyle;
  /** Starting day/night choice; used only when the config offers both themes. */
  readonly themeChoice?: ThemeChoice;
  readonly firstRun: boolean;
  readonly offlineReady: boolean;
  readonly onUpdate: (() => void) | null;
}

/** Everything `mountApp` renders. Exported for tests. */
export function App(props: AppProps) {
  const { config, meta } = props;
  const [lang, setLang] = useState(props.lang);
  const [digits, setDigits] = useState(props.digits);
  const [watchId, setWatchId] = useState(props.watchId);
  const [firstRun, setFirstRun] = useState(props.firstRun);
  const [view, setView] = useState<View>({ k: "tab", id: "home" });
  const [snap, setSnap] = useState<WatchSnapshot | null>(null);
  const [undo, setUndo] = useState<VigilEvent | null>(null);
  const [noticeShown, setNoticeShown] = useState(true);
  const [themeChoice, setThemeChoice] = useState<ThemeChoice>(props.themeChoice ?? "night");
  const themed = hasThemeChoice(config);
  useEffect(() => {
    if (themed) applyTheme(themeFor(config, themeChoice), document.documentElement);
  }, [config, themed, themeChoice]);

  const t = useMemo(() => makeTranslator(lang, withCore(config.catalogs), () => undefined), [config, lang]);
  const fmt = useMemo(() => makeFormatter(lang, digits, t), [lang, digits, t]);

  // The app's screens get a Vigil whose log calls drive the undo bar.
  const vigil = useMemo<Vigil>(() => {
    const raw = props.vigil;
    const note = (r: LogResult<VigilEvent>): LogResult<VigilEvent> => {
      if (r.ok) setUndo(r.value);
      return r;
    };
    return {
      ...raw,
      log: async (e) => note(await raw.log(e)),
      logDose: async (e) => note(await raw.logDose(e)),
    };
  }, [props.vigil]);

  useEffect(() => {
    setSnap(null);
    return vigil.watch$(watchId, setSnap);
  }, [vigil, watchId]);
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const ui: VigilUi = { vigil, watchId, t, fmt, lang, digits };
  const ctx: ScreenContext | null = snap === null ? null : { vigil, snapshot: snap, t, fmt, lang };
  const tabs: ReadonlyArray<{ id: string; label: string }> = [
    { id: "home", label: t("core.nav.home") },
    ...(config.screens.extraTabs ?? []).map((x) => ({ id: x.id, label: t(x.labelKey) })),
    ...(config.shell?.handoff === true ? [{ id: HANDOFF_TAB, label: t("core.nav.handoff") }] : []),
    ...(config.shell?.transfer === true ? [{ id: TRANSFER_TAB, label: t("core.nav.transfer") }] : []),
    { id: SETTINGS_TAB, label: t("core.nav.settings") },
  ];

  const ack = (a: Alert): void => void vigil.acknowledge(watchId, a.id);
  const done = async (): Promise<void> => {
    // Save the flag first: a reload right after Start must not show first run again.
    await meta.setMeta(FIRST_RUN_META_KEY, true);
    setFirstRun(false);
  };
  const wipe = async (): Promise<void> => {
    await props.vigil.deleteAllData();
    const w = await props.vigil.createWatch(t("core.watch.default"));
    setUndo(null);
    setView({ k: "tab", id: "home" });
    setWatchId(w.id);
    setFirstRun(true);
  };

  let body;
  if (firstRun) {
    body = <FirstRun config={config.firstRun} t={t} onStart={() => void done()} />;
  } else if (view.k === "about") {
    body = <About config={config.firstRun} t={t} onClose={() => setView({ k: "tab", id: SETTINGS_TAB })} />;
  } else if (view.k === "why") {
    body = <WhyView alert={view.alert} t={t} onBack={() => setView({ k: "tab", id: "home" })} />;
  } else if (view.id === SETTINGS_TAB) {
    const change = (l: Lang): void => {
      setLang(l);
      void saveLang(meta, l);
    };
    const changeDigits = (d: DigitStyle): void => {
      setDigits(d);
      void saveDigits(meta, d);
    };
    body = (
      <>
        <LanguageToggle lang={lang} t={t} onChange={change} />
        <DigitStyleToggle digits={digits} t={t} onChange={changeDigits} />
        <button type="button" class="vk-btn" onClick={() => setView({ k: "about" })}>
          {t("core.settings.about")}
        </button>
        <DeleteAll t={t} onDelete={wipe} />
      </>
    );
  } else if (view.id === HANDOFF_TAB && config.shell?.handoff === true) {
    body = <HandoffView vigil={vigil} watchId={watchId} t={t} fmt={fmt} />;
  } else if (view.id === TRANSFER_TAB && config.shell?.transfer === true) {
    body = <TransferView vigil={vigil} watchId={watchId} t={t} fmt={fmt} />;
  } else if (ctx !== null) {
    const extra = (config.screens.extraTabs ?? []).find((x) => x.id === view.id);
    body = extra ? (
      extra.render(ctx)
    ) : (
      <>
        {config.screens.signature(ctx)}
        {config.screens.home(ctx)}
      </>
    );
  } else {
    body = null;
  }

  return (
    <VigilContext.Provider value={ui}>
      <AppShell
        config={config}
        t={t}
        onUpdate={props.onUpdate}
        helpCtx={ctx}
        onHelpLink={(id) => {
          setFirstRun(false);
          setView({ k: "tab", id });
        }}
        barExtra={
          themed ? (
            <ThemeToggle
              choice={themeChoice}
              t={t}
              onChange={(c) => {
                setThemeChoice(c);
                void meta.setMeta(THEME_META_KEY, c);
              }}
            />
          ) : null
        }
        banner={
          snap === null || firstRun ? null : (
            <AlertStack alerts={snap.eval.alerts} t={t} onAck={ack} onWhy={(a) => setView({ k: "why", alert: a })} />
          )
        }
        notice={
          <>
            {props.offlineReady && noticeShown ? (
              <div class="vk-undo" role="status">
                <span>{t("core.offline.ready")}</span>
                <button type="button" class="vk-btn" onClick={() => setNoticeShown(false)}>
                  {t("core.ok")}
                </button>
              </div>
            ) : null}
            {undo === null ? null : (
              <UndoBar
                event={undo}
                t={t}
                fmt={fmt}
                onUndo={(e) => {
                  setUndo(null);
                  void vigil.undo(e.id);
                }}
                onExpire={() => setUndo(null)}
              />
            )}
          </>
        }
        nav={
          firstRun ? null : (
            <nav class="vk-nav" aria-label={t("core.nav.home")}>
              {tabs.map((x) => (
                <button
                  key={x.id}
                  type="button"
                  class="vk-btn vk-tab"
                  aria-current={view.k === "tab" && view.id === x.id ? "page" : undefined}
                  onClick={() => setView({ k: "tab", id: x.id })}
                >
                  <TabIcon id={x.id} />
                  <span>{x.label}</span>
                </button>
              ))}
            </nav>
          )
        }
      >
        {body}
      </AppShell>
    </VigilContext.Provider>
  );
}
