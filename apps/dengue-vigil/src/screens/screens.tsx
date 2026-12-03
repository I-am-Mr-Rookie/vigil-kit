// Dengue Vigil screens. They read the snapshot and log through the Vigil facade. No clinical text lives here: every
// sentence is a catalog key, every threshold is a rule in data/rules.ts. Go to hospital now is the shell's help button.
import { useState } from "preact/hooks";
import { asDuration, asInstant, effectiveEvents, makeFormatter, makeTranslator, type Lang, type ScreenContext, type VigilEvent } from "@vigil/core";
import { Digits, LogButton, LogSheet, Timer, withCore } from "@vigil/core/ui";
import { CITATIONS } from "../data/citations.js";
import { MS_PER_DAY, MS_PER_HOUR, SIGN_CHECK_PARAM, hours } from "../data/constants.js";
import { emergencyNumbers } from "../data/emergency.js";
import { BN_OFFICIAL, ENABLED_SIGN_ITEM_IDS } from "../data/warningSigns.js";
import { bn } from "../i18n/bn.js";
import { criticalWatchAt } from "../events/criticalWatch.js";
import { EVENT_TYPES } from "../events/eventTypes.js";
import { illnessDay } from "../events/illnessDay.js";
import { buildClinicCard, renderClinicText } from "../logic/clinicCard.js";
import { goNowReasons } from "../logic/goNow.js";
import { Frame, logNow } from "./common.js";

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
    const answers = Object.keys(flag);
    const unsure = answers.filter((k) => flag[k] === "unsure");
    props.onLogged(await logNow(ctx, "sign_check", { answers, unsure }));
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
              <span class="dv-box" aria-hidden="true" />
              {ctx.t("sign.answerYes")}
            </button>{" "}
            <button type="button" class="vk-btn dv-opt" aria-pressed={flag[id] === "unsure"} onClick={() => pick(id, "unsure")}>
              <span class="dv-box" aria-hidden="true" />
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

export function SignsScreen(ctx: ScreenContext) {
  const u = useUndo();
  return (
    <Frame ctx={ctx}>
      <SignCheck ctx={ctx} onLogged={u.set} />
    </Frame>
  );
}

function FeverBreak(props: { ctx: ScreenContext; onLogged: (e: VigilEvent | null) => void }) {
  const { ctx } = props;
  const [ask, setAsk] = useState(false);
  if (!ask)
    return (
      <button type="button" class="vk-btn vk-primary dv-cta" onClick={() => setAsk(true)}>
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

/** Day strip. Shape + number + word, never color alone: filled circle = past day, diamond = today, hollow circle = later. */
function DayTiles(props: { ctx: ScreenContext; day: number }) {
  const { ctx, day } = props;
  const shown = Math.max(7, day);
  const tiles = Array.from({ length: shown }, (_, i) => i + 1);
  return (
    <ol class="dv-days" aria-label={ctx.t("dv.home.timeline")}>
      {tiles.map((n) => (
        <li key={n} class={n === day ? "dv-day dv-today" : "dv-day"} aria-current={n === day ? "step" : undefined}>
          <span class="dv-shape" aria-hidden="true">
            {n < day ? "\u25CF" : n === day ? "\u25C6" : "\u25CB"}
          </span>
          <span class="dv-num">{ctx.fmt.number(n)}</span>
          <span class="dv-cap">{n < day ? ctx.t("dv.day.past") : n === day ? ctx.t("dv.day.today") : ctx.t("dv.day.later")}</span>
        </li>
      ))}
    </ol>
  );
}
export function Home(ctx: ScreenContext) {
  const u = useUndo();
  const start = lastOf(ctx, "illness_start");
  const day = start ? illnessDay(start.occurredAt, ctx.snapshot.now) : null;
  const now = ctx.snapshot.now;
  const urine = lastOf(ctx, "urine");
  const vomits = eff(ctx).filter((e) => e.type === "vomit");
  const inLast = (h: number) => vomits.filter((e) => now - e.occurredAt <= hours(h) && e.occurredAt <= now).length;
  const temp = def("temperature");
  const urineAlert = ctx.snapshot.eval.alerts.some((a) => a.ruleId === "dv.urine.gap" && a.state !== "resolved");
  return (
    <Frame ctx={ctx}>
      <header class="dv-head">
        <h1>{ctx.t("dv.home.title")}</h1>
      </header>
      {start === undefined || day === null ? (
        <Setup ctx={ctx} onLogged={u.set} />
      ) : (
        <>
          <section class="vk-panel dv-hero" aria-label={ctx.t("dv.home.timeline")}>
            <p class="dv-big" aria-live="polite">
              {ctx.t("dv.home.day", { n: ctx.fmt.number(day) })}
            </p>
            <DayTiles ctx={ctx} day={day} />
            <p class="vk-dim">
              {ctx.t("dv.home.lastCheck")}: {lastOf(ctx, "sign_check") ? ctx.fmt.relative(lastOf(ctx, "sign_check")?.occurredAt ?? now, now) : ctx.t("dv.home.never")}
            </p>
          </section>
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
          <QuickLogs ctx={ctx} onLogged={u.set} hasTemp={temp !== undefined} />
        </>
      )}
    </Frame>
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

const INTERVAL_CHOICES_MIN = [30, 60, 120, 180, 240] as const;

// Hourglass geometry (viewBox 64x96). The glass is one closed path; the sand is clipped to it.
const GLASS = "M16 10C16 33 29 40 29 48C29 56 16 63 16 86H48C48 63 35 56 35 48C35 40 48 33 48 10Z";
const BULB = 36; // height of one bulb, from the cap to the neck

/** The signature: sand runs from the top bulb to the bottom as the 48-hour watch passes. `fill` is 0..1. */
function Hourglass(props: { label: string; fill: number; running: boolean }) {
  const top = BULB * (1 - props.fill);
  const bottom = BULB * props.fill;
  return (
    <svg class="dv-glass" role="img" aria-label={props.label} viewBox="0 0 64 96" width="72" height="108">
      <defs>
        <clipPath id="dv-glass-clip">
          <path d={GLASS} />
        </clipPath>
      </defs>
      <g clip-path="url(#dv-glass-clip)">
        <rect class="dv-sand" x="0" y={String(46 - top)} width="64" height={String(top)} />
        <rect class="dv-sand" x="0" y={String(86 - bottom)} width="64" height={String(bottom)} />
        {props.running ? <rect class="dv-stream" x="31" y="46" width="2" height={String(40 - bottom)} /> : null}
      </g>
      <path class="dv-glass-line" d={GLASS} />
      <rect class="dv-cap" x="10" y="4" width="44" height="6" rx="3" />
      <rect class="dv-cap" x="10" y="86" width="44" height="6" rx="3" />
    </svg>
  );
}

/** The watch: an hourglass drawn by hand. The sand level follows elapsed time; reduced motion shows the same static drawing. */
export function Watch(ctx: ScreenContext) {
  const u = useUndo();
  const [every, setEvery] = useState<number | null>(() => storedEvery(ctx.snapshot.watch.id));
  const w = criticalWatchAt(ctx.snapshot.events, ctx.snapshot.now, every === null ? null : asDuration(every));
  const choose = (min: number) => {
    setEvery(min * MS_PER_MINUTE);
    storeEvery(ctx.snapshot.watch.id, min * MS_PER_MINUTE);
    void ctx.vigil.setCaregiverParam(ctx.snapshot.watch.id, SIGN_CHECK_PARAM, min * MS_PER_MINUTE);
  };
  if (w.status === "none")
    return (
      <Frame ctx={ctx}>
        <section class="vk-panel dv-watch dv-watch-idle" aria-labelledby="dv-watch-title">
          <div class="dv-watch-head">
            <Hourglass label={ctx.t("dv.watch.title")} fill={0} running={false} />
            <div class="dv-watch-text">
              <h2 id="dv-watch-title">{ctx.t("dv.watch.title")}</h2>
              <p>{ctx.t("dv.watch.notStarted")}</p>
            </div>
          </div>
          {lastOf(ctx, "illness_start") ? <FeverBreak ctx={ctx} onLogged={u.set} /> : null}
        </section>
      </Frame>
    );
  const fill = Math.min(1, w.sinceMs / (48 * MS_PER_HOUR));
  return (
    <Frame ctx={ctx}>
      <section class="vk-panel dv-watch" aria-labelledby="dv-watch-title">
        <div class="dv-watch-head">
          <Hourglass label={ctx.t("dv.watch.title")} fill={fill} running={fill < 1} />
          <div class="dv-watch-text">
            <h2 id="dv-watch-title">{ctx.t("dv.watch.title")}</h2>
            <p class="dv-elapsed" aria-live="off">
              {ctx.t("dv.watch.elapsed")}: <strong><Digits text={ctx.fmt.duration(w.sinceMs)} /></strong>
            </p>
          </div>
        </div>
        {w.markers.h24 ? <p class="dv-marker"><span class="dv-diamond" aria-hidden="true" />{ctx.t("dv.watch.marker24")}</p> : null}
        {w.markers.h48 ? <p class="dv-marker"><span class="dv-diamond" aria-hidden="true" />{ctx.t("dv.watch.marker48")}</p> : null}
        <Quote ctx={ctx} id="Q-005" textKey="dv.fever.dropQuote" />
        <p class="dv-keep">{ctx.t("dv.watch.keep")}</p>
      </section>
      {w.lastCheckAt === null ? (
        <section class="vk-panel dv-first">
          <p class="dv-q">{ctx.t("dv.watch.firstCheck")}</p>
          <SignCheck ctx={ctx} onLogged={u.set} />
        </section>
      ) : (
        <p class="dv-meta">
          {ctx.t("dv.home.lastCheck")}: {ctx.fmt.relative(w.lastCheckAt, ctx.snapshot.now)}
        </p>
      )}
      <fieldset class="dv-interval">
        <legend>
          {ctx.t("dv.check.interval")} ({ctx.t("dv.check.fromLabel")})
        </legend>
        {INTERVAL_CHOICES_MIN.map((m) => (
          <button key={m} type="button" class="vk-btn dv-chip" aria-pressed={every === m * MS_PER_MINUTE} onClick={() => choose(m)}>
            <span class="dv-box" aria-hidden="true" />
            {ctx.fmt.number(m)} {ctx.t("dv.unit.minutes")}
          </button>
        ))}
      </fieldset>
      {w.nextCheckDueAt !== null ? <p class="dv-meta">{ctx.t("dv.check.next")}: {ctx.fmt.absolute(w.nextCheckDueAt, ctx.vigil.clock.tzOffsetMin())}</p> : null}
    </Frame>
  );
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
