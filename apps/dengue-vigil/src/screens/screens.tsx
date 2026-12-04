// Dengue Vigil screens. They read the snapshot and log through the Vigil facade. No clinical text lives here: every
// sentence is a catalog key, every threshold is a rule in data/rules.ts. Go to hospital now is the shell's help button.
import { useState } from "preact/hooks";
import { asInstant, effectiveEvents, makeFormatter, makeTranslator, type Lang, type ScreenContext, type VigilEvent } from "@vigil/core";
import { LogButton, LogSheet, Timer, withCore } from "@vigil/core/ui";
import { CITATIONS } from "../data/citations.js";
import { MS_PER_DAY, SIGN_CHECK_PARAM, hours } from "../data/constants.js";
import { emergencyNumbers } from "../data/emergency.js";
import { BN_OFFICIAL, ENABLED_SIGN_ITEM_IDS } from "../data/warningSigns.js";
import { bn } from "../i18n/bn.js";
import { criticalWatchAt } from "../events/criticalWatch.js";
import { EVENT_TYPES } from "../events/eventTypes.js";
import { illnessDay } from "../events/illnessDay.js";
import { buildClinicCard, renderClinicText } from "../logic/clinicCard.js";
import { signCheckData, type SignAnswer } from "../logic/checks.js";
import { goNowReasons } from "../logic/goNow.js";
import { todayView } from "../logic/today.js";
import { Frame, logNow } from "./common.js";
import { DayStrip, G, LogNowTiles, TodayHero, WatchCard, useThemeMode } from "./today.js";

const def = (type: string) => EVENT_TYPES.find((d) => d.type === type);
const need = (type: string) => {
  const d = def(type);
  if (!d) throw new Error(`unknown event type ${type}`);
  return d;
};
const eff = (ctx: ScreenContext) => effectiveEvents(ctx.snapshot.events);
const lastOf = (ctx: ScreenContext, type: string): VigilEvent | undefined => eff(ctx).filter((e) => e.type === type).pop();
const MS_PER_MINUTE = 60_000;

/** State shared by one screen: the last logged event, for the undo bar. */
function useUndo() {
  const [undo, setUndo] = useState<VigilEvent | null>(null);
  return { undo, set: setUndo, clear: () => setUndo(null) };
}

function Quote(props: { ctx: ScreenContext; id: string; textKey: string }) {
  const c = CITATIONS[props.id];
  if (!c?.verified) return null;
  const { ctx } = props;
  // Verbatim source-language quote first, with its source link. A Bangla rendering is shown only as a labelled draft.
  return (
    <blockquote class="dv-quote">
      <p lang={c.quoteLang}>{c.quote}</p>
      <cite>
        <a href={c.url} target="_blank" rel="noopener noreferrer">
          {c.sourceName}
        </a>
        , {c.locator}
      </cite>
      {ctx.lang === "bn" ? (
        <p class="dv-draft" lang="bn">
          <strong>{ctx.t("dv.quote.draft")}</strong> {ctx.t(props.textKey)}
        </p>
      ) : null}
    </blockquote>
  );
}

/** Bangla only: a link to the official source, or a DRAFT tag when the Bangla is our translation. */
// A source missing from the registry table arrives as its raw id ("S-017"); show the official site's host instead.
const sourceLabel = (name: string, url: string): string => (/^S-\d+$/.test(name) ? new URL(url).hostname : name);
function SignSource(props: { ctx: ScreenContext; id: string }) {
  const { ctx, id } = props;
  if (ctx.lang !== "bn") return null;
  const c = CITATIONS[BN_OFFICIAL[id] ?? ""];
  if (c?.verified === true)
    return (
      <small class="dv-src">
        {" "}
        <a href={c.url} target="_blank" rel="noopener noreferrer">
          {sourceLabel(c.sourceName, c.url)}
        </a>
      </small>
    );
  return bn[`sign.${id}`]?.status === "draft" ? <small class="dv-src"> [{ctx.t("dv.tag.draft")}]</small> : null;
}

/** Sign check: each listed item is Yes or Not sure. Anything flagged is recorded and opens an urgent Alert (R4.2). */
function SignCheck(props: { ctx: ScreenContext; onLogged: (e: VigilEvent | null) => void }) {
  const { ctx } = props;
  const [flag, setFlag] = useState<Record<string, "yes" | "unsure">>({});
  const pick = (id: string, v: "yes" | "unsure") => setFlag((f) => (f[id] === v ? Object.fromEntries(Object.entries(f).filter(([k]) => k !== id)) : { ...f, [id]: v }));
  const save = async () => {
    // Interim Save (UI v2 design 3, until DV-S7 lands): every item not flagged is the screen's implicit No, so a
    // saved check has every item answered and is complete.
    const given: Record<string, SignAnswer> = {};
    for (const id of ENABLED_SIGN_ITEM_IDS) given[id] = flag[id] ?? "no";
    props.onLogged(await logNow(ctx, "sign_check", { ...signCheckData(given, ENABLED_SIGN_ITEM_IDS, "save") }));
    setFlag({});
  };
  return (
    <section class="dv-check" aria-labelledby="dv-sign-title">
      <h2 id="dv-sign-title">{ctx.t("sign.checkTitle")}</h2>
      <Quote ctx={ctx} id="Q-004" textKey="sign.watch" />
      <ul class="dv-signs">
        {ENABLED_SIGN_ITEM_IDS.map((id) => (
          <li key={id}>
            <span class="dv-sign-name">
              <span lang={ctx.lang}>{ctx.t(`sign.${id}`)}</span>
              <SignSource ctx={ctx} id={id} />
            </span>
            <button type="button" class="vk-btn dv-opt dv-opt-yes" aria-pressed={flag[id] === "yes"} onClick={() => pick(id, "yes")}>
              <Box on={flag[id] === "yes"} />
              {ctx.t("sign.answerYes")}
            </button>{" "}
            <button type="button" class="vk-btn dv-opt" aria-pressed={flag[id] === "unsure"} onClick={() => pick(id, "unsure")}>
              <Box on={flag[id] === "unsure"} />
              {ctx.t("sign.answerUnsure")}
            </button>
          </li>
        ))}
      </ul>
      <button type="button" class="vk-btn vk-primary dv-cta" onClick={() => void save()}>
        {ctx.t("dv.sign.save")}
      </button>
    </section>
  );
}

/** The pill's round mark. A tick draws in when the answer is picked (motion off: the tick is simply there). */
function Box(props: { on: boolean }) {
  return (
    <span class="dv-box" aria-hidden="true">
      {props.on ? (
        <svg class="dv-tick" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
          <path d="M5 12.5l4.5 4.5L19 7.5" />
        </svg>
      ) : null}
    </span>
  );
}

export function SignsScreen(ctx: ScreenContext) {
  const u = useUndo();
  return (
    <Frame ctx={ctx}>
      <SignCheck ctx={ctx} onLogged={u.set} />
    </Frame>
  );
}

function FeverBreak(props: { ctx: ScreenContext; onLogged: (e: VigilEvent | null) => void; cls?: string }) {
  const { ctx } = props;
  const [ask, setAsk] = useState(false);
  if (!ask)
    return (
      <button type="button" class={props.cls ?? "vk-btn vk-primary dv-cta"} onClick={() => setAsk(true)}>
        {ctx.t("dv.break.manual")}
      </button>
    );
  return (
    <div class="dv-confirm" role="group" aria-label={ctx.t("dv.break.confirm")}>
      <p>{ctx.t("dv.break.confirm")}</p>
      <button type="button" class="vk-btn vk-primary" onClick={() => void logNow(ctx, "fever_break").then((e) => (props.onLogged(e), setAsk(false)))}>
        {ctx.t("sign.answerYes")}
      </button>{" "}
      <button type="button" class="vk-btn" onClick={() => setAsk(false)}>
        {ctx.t("sign.answerNo")}
      </button>
    </div>
  );
}

function Setup(props: { ctx: ScreenContext; onLogged: (e: VigilEvent | null) => void }) {
  const { ctx } = props;
  const [age, setAge] = useState<string | null>(null);
  const start = (daysAgo: number) =>
    void logNow(ctx, "illness_start", { ageGroup: age ?? "adult" }, asInstant(ctx.snapshot.now - daysAgo * MS_PER_DAY)).then(props.onLogged);
  if (age !== null)
    return (
      <section class="vk-panel dv-setup">
        <p class="dv-q">{ctx.t("dv.setup.started")}</p>
        <div class="dv-grid">
          {[0, 1, 2, 3, 4, 5, 6].map((n) => (
            <button key={n} type="button" class="vk-btn vk-primary dv-tile" onClick={() => start(n)}>
              {n === 0 ? ctx.t("dv.setup.today") : ctx.t("dv.setup.daysAgo", { n: ctx.fmt.number(n) })}
            </button>
          ))}
        </div>
      </section>
    );
  return (
    <section class="vk-panel dv-setup">
      <p class="vk-dim">{ctx.t("dv.home.never")}</p>
      <p class="dv-q">{ctx.t("dv.setup.prompt")}</p>
      <button type="button" class="vk-btn vk-primary dv-tile dv-i-child" onClick={() => setAge("child")}>
        {ctx.t("dv.setup.child")}
      </button>{" "}
      <button type="button" class="vk-btn vk-primary dv-tile dv-i-adult" onClick={() => setAge("adult")}>
        {ctx.t("dv.setup.adult")}
      </button>
    </section>
  );
}

/**
 * Today (DV-REVISION 4): top row (in the frame), seven-day strip, hero, "If in doubt" line, the watch, Log now.
 * Alerts are drawn by the frame above this screen. Without an illness start the setup questions show instead.
 */
export function Home(ctx: ScreenContext) {
  const start = lastOf(ctx, "illness_start");
  const day = start ? illnessDay(start.occurredAt, ctx.snapshot.now) : null;
  return (
    <Frame ctx={ctx}>
      {start === undefined || day === null ? <><Setup ctx={ctx} onLogged={() => undefined} />{ctx.notes}</> : <TodayBody ctx={ctx} day={day} startAt={start.occurredAt} />}
    </Frame>
  );
}

function TodayBody(props: { ctx: ScreenContext; day: number; startAt: number }) {
  const { ctx, day } = props;
  const [every, setEvery] = useState<number | null>(() => storedEvery(ctx.snapshot.watch.id));
  const mode = useThemeMode();
  const tz = ctx.vigil.clock.tzOffsetMin();
  const view = todayView({ events: ctx.snapshot.events, now: ctx.snapshot.now, intervalMin: every === null ? null : every / MS_PER_MINUTE, mode });
  const choose = (min: number) => {
    setEvery(INTERVAL_MS(min));
    storeEvery(ctx.snapshot.watch.id, INTERVAL_MS(min));
    void ctx.vigil.setCaregiverParam(ctx.snapshot.watch.id, SIGN_CHECK_PARAM, INTERVAL_MS(min));
  };
  const watching = view.phase !== "before";
  const past48 = view.elapsedMs !== null && view.elapsedMs >= hours(48);
  return (
    <div class="dv-today">
      <DayStrip day={day} startAt={props.startAt} tzOffsetMin={tz} lang={ctx.lang} t={ctx.t} fmt={ctx.fmt} />
      <TodayHero
        view={view}
        t={ctx.t}
        fmt={ctx.fmt}
        lang={ctx.lang}
        tzOffsetMin={tz}
        onChoose={choose}
        onCheck={() => ctx.go?.("signs")}
        before={<FeverBreak ctx={ctx} onLogged={() => undefined} cls="dv-primary" />}
      />
      {ctx.lang === "bn" ? (
        <p class="dv-draft-chip" lang="bn">
          {ctx.t("dv.today.draft")}
        </p>
      ) : null}
      {past48 ? (
        <p class="dv-doubt">{ctx.t("dv.watch.keep")}</p>
      ) : (
        <p class="dv-doubt">
          <span class="dv-hospital-mark" aria-hidden="true">
            <G id="hospital" size={14} />
          </span>
          {ctx.t("app.seekCare")}
        </p>
      )}
      {ctx.notes}
      <WatchCard view={view} t={ctx.t} fmt={ctx.fmt} lang={ctx.lang} tzOffsetMin={tz} />
      <LogNowTiles ctx={ctx} watching={watching} tzOffsetMin={tz} />
    </div>
  );
}

/** One-tap logs: urine, vomit, vomit with blood, and the temperature sheet. Shared by Today and the Log tab. */
function QuickLogs(props: { ctx: ScreenContext; onLogged: (e: VigilEvent | null) => void; hasTemp: boolean }) {
  const { ctx } = props;
  const [sheet, setSheet] = useState(false);
  const temp = def("temperature");
  return (
    <>
      {temp && sheet ? (
        <LogSheet
          def={temp}
          t={ctx.t}
          onCancel={() => setSheet(false)}
          onSubmit={(data) => void logNow(ctx, "temperature", data).then((e) => (props.onLogged(e), setSheet(false)))}
        />
      ) : null}
      <div class="dv-actions" role="group" aria-label={ctx.t("dv.home.actions")}>
        <LogButton def={need("urine")} t={ctx.t} size="primary" onLog={() => void logNow(ctx, "urine").then(props.onLogged)} />
        <LogButton def={need("vomit")} t={ctx.t} size="primary" onLog={() => void logNow(ctx, "vomit", { blood: false }).then(props.onLogged)} />
        <button type="button" class="vk-btn dv-wide" onClick={() => void logNow(ctx, "vomit", { blood: true }).then(props.onLogged)}>
          {ctx.t("dv.vomit.withBlood")}
        </button>
        {props.hasTemp ? (
          <button type="button" class="vk-btn dv-wide" onClick={() => setSheet(true)}>
            {ctx.t("dv.log.temperature")}
          </button>
        ) : null}
      </div>
    </>
  );
}

/** Since last urine and the vomit counts. They lived on Home before DV revision R2 and now sit on the Log tab, with the log buttons. */
function Stats(props: { ctx: ScreenContext }) {
  const { ctx } = props;
  const now = ctx.snapshot.now;
  const urine = lastOf(ctx, "urine");
  const vomits = eff(ctx).filter((e) => e.type === "vomit");
  const inLast = (h: number) => vomits.filter((e) => now - e.occurredAt <= hours(h) && e.occurredAt <= now).length;
  const urineAlert = ctx.snapshot.eval.alerts.some((a) => a.ruleId === "dv.urine.gap" && a.state !== "resolved");
  return (
    <>
      <section class="vk-panel dv-stat dv-i-urine" aria-label={ctx.t("ev.urine")}>
        <h2>{ctx.t("ev.urine")}</h2>
        {urine ? (
          <Timer since={urine.occurredAt} now={now} label={ctx.t("dv.urine.since")} fmt={ctx.fmt} tone={urineAlert ? "urgent" : "calm"} />
        ) : (
          <p class="vk-dim">{ctx.t("dv.urine.none")}</p>
        )}
        {urineAlert || CITATIONS["Q-017"]?.verified ? null : <p class="vk-dim">{ctx.t("dv.urine.recordOnly")}</p>}
      </section>
      <section class="vk-panel dv-stat dv-i-vomit" aria-label={ctx.t("ev.vomit")}>
        <h2>{ctx.t("ev.vomit")}</h2>
        <p class="dv-count">
          <span>{ctx.t("dv.vomit.count1h", { n: ctx.fmt.number(inLast(1)) })}</span>
          <span>{ctx.t("dv.vomit.count6h", { n: ctx.fmt.number(inLast(6)) })}</span>
        </p>
      </section>
    </>
  );
}

/** Interim Log tab (UI v2 Run A, until DV-S8 lands): the existing quick logs, plus "The fever has come down" before the watch opens. */
export function LogScreen(ctx: ScreenContext) {
  const u = useUndo();
  const start = lastOf(ctx, "illness_start");
  const open = criticalWatchAt(ctx.snapshot.events, ctx.snapshot.now, null).status !== "none";
  return (
    <Frame ctx={ctx}>
      <header class="dv-head">
        <h1>{ctx.t("dv.log.title")}</h1>
      </header>
      {start === undefined ? (
        <Setup ctx={ctx} onLogged={u.set} />
      ) : (
        <>
          <Stats ctx={ctx} />
          <QuickLogs ctx={ctx} onLogged={u.set} hasTemp={def("temperature") !== undefined} />
          {open ? null : <FeverBreak ctx={ctx} onLogged={u.set} />}
        </>
      )}
    </Frame>
  );
}

// The caregiver's interval is also kept here so the screen can show it after a reload; the rule reads the core copy.
// shortcut: localStorage per watch id; replace with a core snapshot field if core exposes caregiver params.
const everyKey = (id: string) => `dv.every.${id}`;
function storedEvery(id: string): number | null {
  try {
    const v = Number(localStorage.getItem(everyKey(id)));
    return Number.isFinite(v) && v > 0 ? v : null;
  } catch {
    return null;
  }
}
function storeEvery(id: string, ms: number): void {
  try {
    localStorage.setItem(everyKey(id), String(ms));
  } catch {
    // without storage the choice is shown until the page closes.
  }
}

const INTERVAL_MS = (min: number): number => min * MS_PER_MINUTE;

/** The signature slot above Home. Today is one screen drawn by Home (DV revision R2), so this draws nothing. */
export function Watch(_ctx: ScreenContext) {
  return <></>;
}

/** Both languages side by side (stacked on a phone). Recorded facts only. The Bangla side is a draft. */
export function ClinicCard(ctx: ScreenContext) {
  const card = buildClinicCard(ctx.snapshot);
  const tz = ctx.vigil.clock.tzOffsetMin();
  const reasons = goNowReasons(ctx.snapshot);
  const cat = withCore(ctx.vigil.config.catalogs);
  const side = (lang: Lang) => {
    const t = makeTranslator(lang, cat, () => undefined);
    const fmt = makeFormatter(lang, lang === "bn" ? "native" : "western", t);
    return { lang, t, text: renderClinicText(card, t, fmt, tz) };
  };
  // The reader's language first; the other side stays for clinic staff.
  const sides = ctx.lang === "en" ? [side("en"), side("bn")] : [side("bn"), side("en")];
  const numbers = emergencyNumbers();
  const [copied, setCopied] = useState(false);
  return (
    <section class="dv dv-card">
      <h1>{ctx.t("dv.card.title")}</h1>
      <p class="dv-note">{ctx.t("dv.lang.draftNotice")}</p>
      <p class="dv-q">{reasons.length === 0 ? ctx.t("dv.card.noReasons") : ctx.t("dv.card.reasons", { n: ctx.fmt.number(reasons.length) })}</p>
      <div class="dv-card-cols">
        {sides.map((s) => (
          <article key={s.lang} lang={s.lang} class="dv-paper">
            <pre style="white-space:pre-wrap">{s.text}</pre>
          </article>
        ))}
      </div>
      {numbers.length === 0 ? <p>{ctx.t("help.fallback")}</p> : null}
      <p>{ctx.t("dv.go.bring")}</p>
      <button
        type="button"
        class="vk-btn"
        onClick={() => {
          const all = sides.map((s) => s.text).join("\n\n");
          void navigator.clipboard?.writeText(all).then(() => setCopied(true));
        }}
      >
        {copied ? ctx.t("dv.card.copied") : ctx.t("dv.card.copy")}
      </button>
    </section>
  );
}
