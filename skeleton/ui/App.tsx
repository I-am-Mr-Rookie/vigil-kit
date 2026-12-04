import type { VNode } from "preact";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "preact/hooks";
import type { AppConfig, MoreRow, ScreenContext, TopBarContext, UiConfig, UiTarget } from "../src/app/appConfig.js";
import type { SubjectAlerts, Vigil, WatchSnapshot } from "../src/app/createVigil.js";
import { makeTranslator, type Translate } from "../src/i18n/catalog.js";
import { withCore } from "../src/i18n/core.js";
import { saveDigits, saveLang, type DigitStyle, type MetaStore } from "../src/i18n/prefs.js";
import type { LogResult } from "../src/log/eventLog.js";
import type { VigilEvent, WatchId } from "../src/model/types.js";
import type { Alert } from "../src/rules/types.js";
import { makeFormatter, type Lang } from "../src/time/format.js";
import { AlertStack, WhyView } from "./Alerts.js";
import { AppShell, HelpPanel } from "./AppShell.js";
import { VigilContext, type VigilUi } from "./context.js";
import { Dock, MORE_ID, UrgentPill } from "./Dock.js";
import { BackChip, BackCircle, FALLBACK_GLYPHS, Frame, TopBar } from "./Frame.js";
import { UndoBar } from "./Log.js";
import { About, DeleteAll, DigitStyleToggle, FirstRun, LanguageToggle, MotionToggle } from "./Settings.js";
import { applyMotion, moveFor, moveIn, saveMotion, type Motion, type ScreenMove } from "./motion.js";
import { MorePage, MoreSheet } from "./Sheet.js";
import { devicePrefersDark, hasThemeChoice, resolveTheme, THEME_META_KEY, themeFor, ThemeChoiceField, ThemeToggle, type ThemeChoice } from "./ThemeSwitch.js";
import { applyTheme, applyThemeFaded, localMinutes, type ThemeMode } from "./theme.js";
import { prefersReducedMotion } from "./Sheet.js";
import { Notice, Toast } from "./Toast.js";
import { HandoffView, TransferView } from "./Transfer.js";
import { SubjectBar, SubjectManage } from "./Subjects.js";

export const FIRST_RUN_META_KEY = "core.firstrun.done";
export const SUBJECT_META_KEY = "core.subject.selected";
const THEME_RECHECK_MS = 60_000;
const UNDONE_MS = 2200;
const SETTINGS_TAB = "core.settings";
const MORE_TAB = "core.more";
const HANDOFF_TAB = "core.handoff";
const TRANSFER_TAB = "core.transfer";
const SUBJECTS_TAB = "core.subjects";
const CORE_TAB: Readonly<Record<Exclude<Extract<UiTarget, { kind: "core" }>["id"], "about">, string>> = {
  settings: SETTINGS_TAB,
  handoff: HANDOFF_TAB,
  transfer: TRANSFER_TAB,
  subjects: SUBJECTS_TAB,
};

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

/** `via: "more"` marks a screen opened from the More sheet: its top bar shows a Back chip to More. */
type View = { k: "tab"; id: string; via?: "more"; back?: { id: string; via?: "more" } } | { k: "why"; alert: Alert } | { k: "about"; back: string };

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
  /** The caregiver's Motion choice, already applied to the page by mountApp. Default on. */
  readonly motion?: Motion;
  readonly offlineReady: boolean;
  readonly onUpdate: (() => void) | null;
  /** Start with the help panel open (an app route that is the help page). Default closed. */
  readonly openHelp?: boolean;
}

const scrollTop = (): void => {
  if (typeof window !== "undefined") window.scrollTo?.(0, 0);
};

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
  // T6: after Undo the toast says "Undone" for a moment.
  const [undone, setUndone] = useState(false);
  useEffect(() => {
    if (!undone) return undefined;
    const id = setTimeout(() => setUndone(false), UNDONE_MS);
    return () => clearTimeout(id);
  }, [undone]);
  const [motion, setMotion] = useState<Motion>(props.motion ?? "on");
  const [themeChoice, setThemeChoice] = useState<ThemeChoice>(props.themeChoice ?? "auto");
  // Frame state (config.ui): the More sheet, the help panel behind the urgent pill, and the last dock tab.
  const [moreOpen, setMoreOpen] = useState(false);
  const [help, setHelp] = useState(props.openHelp === true);
  const [lastDock, setLastDock] = useState("home");
  const themed = hasThemeChoice(config);
  // Auto is re-evaluated every minute and when the page becomes visible again; the clock is the injected one.
  const clock = props.vigil.clock;
  const nowMode = (): ThemeMode => resolveTheme(themeChoice, devicePrefersDark(window), localMinutes(clock.now(), clock.tzOffsetMin()));
  const [mode, setMode] = useState<ThemeMode>(nowMode);
  useEffect(() => {
    if (!themed) return undefined;
    const check = (): void => setMode(nowMode());
    check();
    if (themeChoice !== "auto") return undefined;
    const id = setInterval(check, THEME_RECHECK_MS);
    document.addEventListener("visibilitychange", check);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", check);
    };
  }, [themed, themeChoice, clock]);
  const first = useRef(true);
  useEffect(() => {
    if (!themed) return;
    const tokens = themeFor(config, mode);
    // The first paint was set by mountApp; only later swaps crossfade.
    if (first.current) {
      first.current = false;
      applyTheme(tokens, document.documentElement);
    } else applyThemeFaded(tokens, document.documentElement, prefersReducedMotion());
  }, [config, themed, mode]);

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
  const subjects = config.shell?.subjects === true;
  const [all, setAll] = useState<readonly SubjectAlerts[]>([]);
  useEffect(() => (subjects ? vigil.alertsAll$(setAll) : undefined), [vigil, subjects]);
  const pick = (id: WatchId): void => {
    setView({ k: "tab", id: "home" });
    setUndo(null);
    setWatchId(id);
    void meta.setMeta(SUBJECT_META_KEY, id);
  };
  const addSubject = async (): Promise<void> => {
    const w = await vigil.createWatch(t("core.subject.default", { n: fmt.number(all.length + 1) }));
    pick(w.id);
  };
  const removed = async (): Promise<void> => {
    const rest = (await vigil.watches()).filter((w) => w.id !== watchId);
    const next = rest[0] ?? (await vigil.createWatch(t("core.watch.default")));
    pick(next.id);
  };
  const current = all.find((s) => s.watch.id === watchId);

  const ui: VigilUi = { vigil, watchId, t, fmt, lang, digits };
  // The help page is a layer over the screens: opening an alert's Why view closes it, or the Why view would stay hidden behind it.
  const showWhy = (a: Alert): void => {
    setHelp(false);
    setView({ k: "why", alert: a });
  };
  const openHelp = (): void => {
    setMoreOpen(false);
    setHelp(true);
    scrollTop();
  };
  const go = (tabId: string): void => {
    setMoreOpen(false);
    setHelp(false);
    // A dock screen opened from another screen (Today to Check) is a dock move, not a screen from More: no Back chip.
    const dock = config.ui?.dock.some((d) => d.id === tabId && d.id !== MORE_ID) === true;
    if (dock) setLastDock(tabId);
    const from = view.k === "tab" && view.id !== tabId ? { back: { id: view.id, ...(view.via === undefined ? {} : { via: view.via }) } } : {};
    setView(dock ? { k: "tab", id: tabId } : { k: "tab", id: tabId, via: "more", ...from });
    scrollTop();
  };
  const morePage = config.ui?.morePage !== undefined;
  const openRow = (r: MoreRow): void => {
    if (r.target.kind === "href") {
      // The page is replaced; the sheet's history entry stays behind it, which Back handles as a plain reload.
      globalThis.location.assign(r.target.href);
      return;
    }
    setMoreOpen(false);
    setHelp(false);
    const tg = r.target;
    if (tg.kind === "core") {
      if (tg.id === "about") setView({ k: "about", back: morePage ? MORE_TAB : lastDock });
      else setView({ k: "tab", id: CORE_TAB[tg.id], via: "more" });
    } else setView({ k: "tab", id: tg.id, via: "more" });
    scrollTop();
  };
  const goBack = (): void => {
    if (!morePage) {
      setView({ k: "tab", id: lastDock });
      setMoreOpen(true);
      return;
    }
    setView(view.k === "tab" && view.back !== undefined ? { k: "tab", id: view.back.id, ...(view.back.via === undefined ? {} : { via: view.back.via }) } : { k: "tab", id: MORE_TAB });
    scrollTop();
  };
  const changeLang = (l: Lang): void => {
    setLang(l);
    void saveLang(meta, l);
  };
  const notesInScreen = config.ui?.notesInScreen === true && !firstRun && view.k === "tab" && view.id === "home";
  const ctx: ScreenContext | null =
    snap === null
      ? null
      : {
          vigil,
          snapshot: snap,
          t,
          fmt,
          lang,
          go,
          ...(config.ui !== undefined ? { openHelp, setLang: changeLang } : {}),
          notes: notesInScreen ? (
            <AlertStack
              alerts={snap.eval.alerts.filter((a) => a.severity === "info")}
              t={t}
              onAck={(a) => void vigil.acknowledge(watchId, a.id)}
              onWhy={showWhy}
            />
          ) : null,
        };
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
  const changeDigits = (d: DigitStyle): void => {
    setDigits(d);
    void saveDigits(meta, d);
  };
  const changeMotion = (m: Motion): void => {
    setMotion(m);
    applyMotion(m);
    void saveMotion(meta, m);
  };
  const changeTheme = (c: ThemeChoice): void => {
    setThemeChoice(c);
    void meta.setMeta(THEME_META_KEY, c);
  };
  const themeToggle = themed ? <ThemeToggle choice={themeChoice} t={t} onChange={changeTheme} /> : null;

  let body;
  if (firstRun) {
    body = <FirstRun config={config.firstRun} t={t} onStart={() => void done()} />;
  } else if (view.k === "about") {
    body = <About config={config.firstRun} t={t} onClose={() => setView({ k: "tab", id: view.back })} />;
  } else if (view.k === "why") {
    body = <WhyView alert={view.alert} t={t} onBack={() => setView({ k: "tab", id: "home" })} />;
  } else if (view.id === SETTINGS_TAB) {
    body = (
      <>
        {config.ui?.settings !== undefined && ctx !== null ? config.ui.settings(ctx) : null}
        {config.ui?.settingsOwnsLanguage === true ? null : <LanguageToggle lang={lang} t={t} onChange={changeLang} />}
        <DigitStyleToggle digits={digits} t={t} onChange={changeDigits} />
        <MotionToggle motion={motion} t={t} onChange={changeMotion} />
        {config.ui !== undefined && themed ? <ThemeChoiceField choice={themeChoice} t={t} onChange={changeTheme} hints={ctx !== null ? config.ui.themeHints?.(ctx) : undefined} /> : null}
        <button type="button" class="vk-btn" onClick={() => setView({ k: "about", back: SETTINGS_TAB })}>
          {t("core.settings.about")}
        </button>
        {subjects && current !== undefined ? (
          <SubjectManage
            key={watchId}
            vigil={vigil}
            watchId={watchId}
            label={current.watch.label}
            canRemove={all.length > 1}
            t={t}
            onRemoved={() => void removed()}
          />
        ) : null}
        <DeleteAll t={t} onDelete={wipe} />
      </>
    );
  } else if (view.id === MORE_TAB && config.ui?.morePage !== undefined) {
    body = <MorePage rows={config.ui.more} t={t} glyphs={config.ui.glyphs} label={t(config.ui.morePage.titleKey)} onPick={openRow} />;
  } else if (view.id === SUBJECTS_TAB && subjects && current !== undefined) {
    // The people switcher is in the banner on every screen; this view adds rename and remove for the open person.
    body = (
      <>
        {config.ui?.peopleInTopBar === true ? <SubjectBar all={all} current={watchId} t={t} onPick={pick} onAdd={() => void addSubject()} /> : null}
        <SubjectManage
        key={watchId}
        vigil={vigil}
        watchId={watchId}
        label={current.watch.label}
        canRemove={all.length > 1}
        t={t}
        onRemoved={() => void removed()}
      />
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

  const banner = firstRun ? null : (
    <>
      {subjects && config.ui?.peopleInTopBar !== true ? <SubjectBar all={all} current={watchId} t={t} onPick={pick} onAdd={() => void addSubject()} /> : null}
      {snap === null ? null : <AlertStack alerts={config.ui?.notesInScreen === true ? snap.eval.alerts.filter((a) => a.severity !== "info") : snap.eval.alerts} t={t} onAck={ack} onWhy={showWhy} />}
      {/* Other people's alerts stay on screen, under their name, so none is hidden by the open person. */}
      {subjects
        ? all
            .filter((s) => s.watch.id !== watchId && s.alerts.length > 0)
            .map((s) => (
              <section key={s.watch.id} aria-label={s.watch.label}>
                <button type="button" class="vk-btn" style="min-height:56px" onClick={() => pick(s.watch.id)}>
                  {s.watch.label}
                </button>
                <AlertStack alerts={s.alerts} t={t} onAck={(a) => void vigil.acknowledge(s.watch.id, a.id)} onWhy={showWhy} />
              </section>
            ))
        : null}
    </>
  );
  const onUndo = (e: VigilEvent): void => {
    setUndo(null);
    setUndone(true);
    void vigil.undo(e.id);
  };

  if (config.ui !== undefined) {
    const frame = (
      <FramedApp
        ui={config.ui}
        config={config}
        t={t}
        lang={lang}
        ctx={ctx}
        firstRun={firstRun}
        view={view}
        moreOpen={moreOpen}
        help={help}
        alertOpen={
          (snap?.eval.alerts ?? []).some((a) => a.severity === "urgent" && a.state !== "resolved") ||
          all.some((s) => s.alerts.some((a) => a.severity === "urgent" && a.state !== "resolved"))
        }
        banner={banner}
        body={body}
        toast={
          undo !== null ? (
            <Toast key={undo.id} event={undo} label={eventLabel(config, snap, t, undo)} time={clockPart(fmt.absolute(undo.occurredAt, vigil.clock.tzOffsetMin()))} t={t} fmt={fmt} onUndo={onUndo} onExpire={() => setUndo(null)} />
          ) : undone ? (
            <div class="vk-toast" role="status">
              <span class="vk-toast-text">{t("core.undo.undone")}</span>
            </div>
          ) : props.onUpdate ? (
            <Notice button={t("core.update")} onPress={props.onUpdate} />
          ) : props.offlineReady && noticeShown ? (
            <Notice text={t("core.offline.ready")} button={t("core.ok")} onPress={() => setNoticeShown(false)} />
          ) : null
        }
        setLang={changeLang}
        onDock={(id) => {
          setHelp(false);
          if (id === MORE_ID && morePage) {
            setMoreOpen(false);
            setView({ k: "tab", id: MORE_TAB });
            scrollTop();
            return;
          }
          if (id === MORE_ID) return setMoreOpen((o) => !o);
          setMoreOpen(false);
          setView({ k: "tab", id });
          setLastDock(id);
          scrollTop();
        }}
        onRow={openRow}
        onCloseMore={() => setMoreOpen(false)}
        onBackToMore={goBack}
        onUrgent={openHelp}
        onHelpLink={(id) => {
          setHelp(false);
          setFirstRun(false);
          setView({ k: "tab", id });
        }}
        onHelpClose={() => setHelp(false)}
      />
    );
    return <VigilContext.Provider value={ui}>{frame}</VigilContext.Provider>;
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
        barExtra={themeToggle}
        banner={banner}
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
            {undo === null ? null : <UndoBar event={undo} t={t} fmt={fmt} onUndo={onUndo} onExpire={() => setUndo(null)} />}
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

/** The time of day from `Formatter.absolute` ("date time"), for the toast line. */
const clockPart = (s: string): string => s.slice(s.lastIndexOf(" ") + 1);

/** Name for the toast: the event type's label, the medicine plan's name for a dose, else a neutral word. */
function eventLabel(config: AppConfig, snap: WatchSnapshot | null, t: Translate, e: VigilEvent): string {
  if (e.type === "core.dose") return snap?.plans.find((p) => p.planId === e.data["planId"])?.name ?? t("core.toast.entry");
  const def = config.eventTypes.find((d) => d.type === e.type);
  return def ? t(def.labelKey) : t("core.toast.entry");
}

/** Which dock item is lit: More while its sheet is open; a dock tab when it is the open screen; else none. */
export function activeDockItem(ui: UiConfig, view: { k: string; id?: string; via?: string }, moreOpen: boolean, help: boolean): string | null {
  if (moreOpen) return MORE_ID;
  if (help) return null;
  // With a More page, More stays lit on the page and on every screen opened from it.
  if (ui.morePage !== undefined && (view.k === "about" || (view.k === "tab" && (view.id === MORE_TAB || view.via === "more")))) return MORE_ID;
  if (view.k !== "tab" || view.via === "more") return null;
  return ui.dock.some((d) => d.id === view.id && d.id !== MORE_ID) ? (view.id ?? null) : null;
}

/** UI v2 frame: top bar, banner, content (or the help panel), More sheet, toast, and the fixed dock bar. */
function FramedApp(p: {
  ui: UiConfig;
  config: AppConfig;
  t: Translate;
  lang: Lang;
  ctx: ScreenContext | null;
  firstRun: boolean;
  view: View;
  moreOpen: boolean;
  help: boolean;
  alertOpen: boolean;
  banner: VNode | null;
  body: VNode | null | undefined;
  toast: VNode | null;
  setLang: (l: Lang) => void;
  onDock: (id: string) => void;
  onRow: (r: MoreRow) => void;
  onCloseMore: () => void;
  onBackToMore: () => void;
  onUrgent: () => void;
  onHelpLink: (id: string) => void;
  onHelpClose: () => void;
}) {
  const { ui, config, t, lang } = p;
  const moreItem = ui.dock[ui.dock.length - 1];
  const moreLabel = moreItem ? t(moreItem.labelKey) : MORE_ID;
  const fromMore = p.view.k === "tab" && p.view.via === "more" && !p.help && !p.firstRun;
  const tbc: TopBarContext = { lang, t, setLang: p.setLang, ctx: p.ctx, screen: { id: p.help ? "help" : p.view.k === "tab" ? p.view.id : p.view.k, help: p.help, fromMore } };
  const backTo = p.view.k === "tab" && p.view.back !== undefined ? ui.dock.find((d) => d.id === (p.view as { back: { id: string } }).back.id && d.id !== MORE_ID) : undefined;
  const backLabel = backTo !== undefined ? t(backTo.labelKey) : moreLabel;
  // T1 / T4: the screen moves in when the view changes. Rank: dock order, then screens opened from More, then help (rises).
  const main = useRef<HTMLElement>(null);
  const rank = useRef<{ key: string; n: number } | null>(null);
  const key = p.help ? "help" : p.view.k === "tab" ? p.view.id : p.view.k;
  const n = p.help ? 1000 : p.view.k === "tab" && p.view.via !== "more" ? Math.max(0, ui.dock.findIndex((d) => d.id === (p.view as { id: string }).id)) : 100;
  useLayoutEffect(() => {
    const was = rank.current;
    rank.current = { key, n };
    if (was === null || was.key === key || p.firstRun || main.current === null) return;
    const move: ScreenMove = p.help ? "rise" : moveFor(was.n, n);
    moveIn(main.current, move);
  }, [key]);
  const other: Lang = lang === "en" ? "bn" : "en";
  const tOther = makeTranslator(other, withCore(config.catalogs), () => undefined);
  return (
    <Frame>
      <TopBar
        left={
          fromMore ? (
            ui.morePage !== undefined ? (
              <BackCircle name={t("core.nav.backTo", { place: backLabel })} glyph={ui.glyphs["back"]} onBack={p.onBackToMore} />
            ) : (
              <BackChip label={moreLabel} name={t("core.nav.backTo", { place: moreLabel })} glyph={ui.glyphs["back"]} onBack={p.onBackToMore} />
            )
          ) : (
            ui.wordmark(tbc)
          )
        }
        right={ui.topRight?.(tbc) ?? null}
        below={ui.topBelow?.(tbc) ?? null}
      />
      {p.banner}
      <main class="vk-main" ref={main}>
        {p.help ? <HelpPanel config={config} t={t} ctx={p.ctx} onLink={p.onHelpLink} onClose={p.onHelpClose} /> : p.body}
      </main>
      {p.firstRun || ui.morePage !== undefined ? null : <MoreSheet open={p.moreOpen} title={moreLabel} rows={ui.more} t={t} glyphs={ui.glyphs} onPick={p.onRow} onClose={p.onCloseMore} />}
      {p.toast}
      <div class={ui.dockPlacement === "above" ? "vk-dockbar vk-dockbar-above" : "vk-dockbar"}>
        {ui.dockPlacement === "above" ? <div class="vk-fade" aria-hidden="true" /> : null}
        {p.firstRun ? null : (
          <Dock items={ui.dock} active={activeDockItem(ui, p.view, p.moreOpen, p.help)} moreOpen={p.moreOpen} morePage={ui.morePage !== undefined} label={t("core.nav.main")} t={t} glyphs={ui.glyphs} onPick={p.onDock} />
        )}
        <UrgentPill
          variant={ui.urgent.variant}
          glyph={ui.glyphs[ui.urgent.glyph] ?? FALLBACK_GLYPHS[ui.urgent.glyph]}
          line1={t(config.help.buttonLabelKey)}
          line2={ui.urgent.bilingual === true ? { text: tOther(config.help.buttonLabelKey), lang: other } : null}
          current={p.help}
          alertOpen={p.alertOpen}
          onPress={p.onUrgent}
        />
      </div>
    </Frame>
  );
}

