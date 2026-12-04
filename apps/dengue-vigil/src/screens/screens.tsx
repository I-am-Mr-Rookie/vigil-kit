// Dengue Vigil screens. They read the snapshot and log through the Vigil facade. No clinical text lives here: every
// sentence is a catalog key, every threshold is a rule in data/rules.ts. Go to hospital now is the shell's help button.
import { useState } from "preact/hooks";
import { asInstant, effectiveEvents, makeFormatter, makeTranslator, type Lang, type ScreenContext, type VigilEvent } from "@vigil/core";
import { LogButton, LogSheet, Timer, withCore } from "@vigil/core/ui";
import { CITATIONS } from "../data/citations.js";
import { MS_PER_DAY, hours } from "../data/constants.js";
import { emergencyNumbers } from "../data/emergency.js";
import { criticalWatchAt } from "../events/criticalWatch.js";
import { EVENT_TYPES } from "../events/eventTypes.js";
import { illnessDay } from "../events/illnessDay.js";
import { buildClinicCard, renderClinicText } from "../logic/clinicCard.js";
import { goNowReasons } from "../logic/goNow.js";
import { todayView } from "../logic/today.js";
import { Frame, logNow } from "./common.js";
import { INTERVAL_MS, MS_PER_MINUTE, saveInterval, storedEvery } from "./interval.js";
import { FeverBreak } from "./startWatch.js";
import { DayStrip, G, LogNowTiles, TodayHero, WatchCard, useThemeMode } from "./today.js";

const def = (type: string) => EVENT_TYPES.find((d) => d.type === type);
const need = (type: string) => {
  const d = def(type);
  if (!d) throw new Error(`unknown event type ${type}`);
  return d;
};
const eff = (ctx: ScreenContext) => effectiveEvents(ctx.snapshot.events);
const lastOf = (ctx: ScreenContext, type: string): VigilEvent | undefined => eff(ctx).filter((e) => e.type === type).pop();

/** State shared by one screen: the last logged event, for the undo bar. */
function useUndo() {
  const [undo, setUndo] = useState<VigilEvent | null>(null);
  return { undo, set: setUndo, clear: () => setUndo(null) };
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
    saveInterval(ctx, min);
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
        before={<FeverBreak ctx={ctx} onChoose={choose} cls="dv-primary" />}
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
  return <LogBody ctx={ctx} />;
}

function LogBody(props: { ctx: ScreenContext }) {
  const { ctx } = props;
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
          {open ? null : <FeverBreak ctx={ctx} onChoose={(min) => saveInterval(ctx, min)} />}
        </>
      )}
    </Frame>
  );
}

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
