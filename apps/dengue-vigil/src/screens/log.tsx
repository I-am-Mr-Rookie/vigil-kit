// DV-S8 Log (U2-D01, U2-L01): four square cards (Temperature, Passed urine, Vomited with a "With blood" chip, Medicines),
// then the recent entries in one list, newest first, with "by {who}" when the entry has a name. Urine and vomit log with one
// tap; the toast (core) follows every log. "With blood" logs the vomit with blood, which raises the existing urgent alert,
// and opens Go to hospital now. A new entry slides in (rowIn). Every sentence is a catalog key.
import { useRef, useState } from "preact/hooks";
import { asDuration, checkDose, effectiveEvents, type Instant, type ScreenContext, type VigilEvent } from "@vigil/core";
import { CITATIONS } from "../data/citations.js";
import { hours } from "../data/constants.js";
import { criticalWatchAt } from "../events/criticalWatch.js";
import { clock12 } from "../logic/clock.js";
import { Frame, logNow } from "./common.js";
import { saveInterval } from "./interval.js";
import { Setup } from "./setup.js";
import { FeverBreak } from "./startWatch.js";
import { TempSheet } from "./temp.js";
import { G } from "./today.js";

const RECENT_MS = hours(24);
const MAX_ROWS = 40;

/** The glyph of an entry's category. */
const GLYPH: Readonly<Record<string, string>> = {
  temperature: "thermometer",
  sign_check: "check",
  urine: "droplet",
  vomit: "bowl",
  fever_break: "tick",
  "core.dose": "capsule",
};

function Square(props: { id: string; glyph: string; name: string; lines: readonly string[]; onPress: () => void; extra?: preact.ComponentChildren }) {
  return (
    <div class="dv-sq">
      <button type="button" class="dv-sq-main" data-sq={props.id} onClick={props.onPress}>
        <span class="dv-sq-ic">
          <G id={props.glyph} size={24} />
        </span>
        <b>{props.name}</b>
        {props.lines.map((l) => (
          <span key={l}>{l}</span>
        ))}
      </button>
      {props.extra}
    </div>
  );
}

/** What a row says: the entry's name, and its value for a temperature. */
function titleOf(ctx: ScreenContext, e: VigilEvent): string {
  const { t, fmt } = ctx;
  switch (e.type) {
    case "temperature": {
      const v = Number(e.data["value"]);
      const unit = String(e.data["unit"] ?? "C");
      return Number.isFinite(v) ? `${t("dv.log.temperature")} \u00B7 ${fmt.number(Math.floor(v / 10))}.${fmt.number(v % 10)} \u00B0${unit}` : t("dv.log.temperature");
    }
    case "urine":
      return t("dv.log.urine");
    case "vomit":
      return e.data["blood"] === true ? t("dv.vomit.withBlood") : t("dv.log.vomit");
    case "sign_check":
      return t("ev.signCheck");
    case "fever_break":
      return t("ev.feverBreak");
    case "core.dose":
      return ctx.snapshot.plans.find((p) => p.planId === e.data["planId"])?.name ?? t("dv.med.title");
    default:
      return t("core.toast.entry");
  }
}

function Recent(props: { ctx: ScreenContext; tz: number }) {
  const { ctx } = props;
  const now = ctx.snapshot.now;
  // Rows present when the screen opened are still; a row that arrives later slides in.
  const first = useRef<ReadonlySet<string> | null>(null);
  const events = effectiveEvents(ctx.snapshot.events)
    .filter((e) => e.type in GLYPH && e.occurredAt <= now && now - e.occurredAt <= RECENT_MS)
    .sort((a, b) => b.occurredAt - a.occurredAt || b.recordedAt - a.recordedAt)
    .slice(0, MAX_ROWS);
  if (first.current === null) first.current = new Set(events.map((e) => e.id));
  if (events.length === 0) return null;
  return (
    <section aria-labelledby="dv-recent-title">
      <h2 id="dv-recent-title" class="dv-caps">
        {ctx.t("dv.log.recent")}
      </h2>
      <ul class="dv-grp">
        {events.map((e) => (
          <li key={e.id} class={first.current?.has(e.id) === true ? "dv-row" : "dv-row dv-lrow"}>
            <span class="dv-row-ic" aria-hidden="true">
              <G id={GLYPH[e.type] ?? "tick"} size={18} />
            </span>
            <span class="dv-row-tx">
              <b>{titleOf(ctx, e)}</b>
              {e.caregiver === "" ? null : <span>{ctx.t("dv.log.by", { who: e.caregiver })}</span>}
            </span>
            <time class="dv-row-time">{clock12(e.occurredAt, props.tz, ctx.lang, ctx.fmt)}</time>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** The soonest "next allowed" time among the caregiver's own medicine plans, when one is still ahead. */
function nextAllowed(ctx: ScreenContext): Instant | null {
  const now = ctx.snapshot.now;
  let soon: Instant | null = null;
  for (const plan of ctx.snapshot.plans.filter((p) => !p.archived)) {
    const next = checkDose({ plan, events: ctx.snapshot.events, proposedAt: now as Instant }).nextAllowedAt;
    if (next !== null && next > now && (soon === null || next < soon)) soon = next;
  }
  return soon;
}

export function LogScreen(ctx: ScreenContext) {
  return <LogBody ctx={ctx} />;
}

function LogBody(props: { ctx: ScreenContext }) {
  const { ctx } = props;
  const { t, fmt } = ctx;
  const [sheet, setSheet] = useState(false);
  const tz = ctx.vigil.clock.tzOffsetMin();
  const now = ctx.snapshot.now;
  const events = effectiveEvents(ctx.snapshot.events).filter((e) => e.occurredAt <= now);
  const last = (type: string): VigilEvent | undefined => events.filter((e) => e.type === type).pop();
  const started = last("illness_start") !== undefined;
  const open = criticalWatchAt(ctx.snapshot.events, now, null).status !== "none";
  const temp = last("temperature");
  const urine = last("urine");
  const vomit6 = events.filter((e) => e.type === "vomit" && now - e.occurredAt <= hours(6)).length;
  const urineAlert = ctx.snapshot.eval.alerts.some((a) => a.ruleId === "dv.urine.gap" && a.state !== "resolved");
  const tempLines: string[] = [];
  if (temp !== undefined) {
    const v = Number(temp.data["value"]);
    if (Number.isFinite(v)) tempLines.push(`${fmt.number(Math.floor(v / 10))}.${fmt.number(v % 10)} \u00B0${String(temp.data["unit"] ?? "C")}`);
    tempLines.push(clock12(temp.occurredAt, tz, ctx.lang, fmt));
  }
  const next = nextAllowed(ctx);
  const medLines = next === null ? [t("dv.more.meds.sub")] : [t("dv.med.nextAllowed"), clock12(next, tz, ctx.lang, fmt)];
  const blood = (): void => void logNow(ctx, "vomit", { blood: true }).then(() => ctx.openHelp?.());
  return (
    <Frame ctx={ctx}>
      <h1 class="dv-pt">{t("dv.page.log")}</h1>
      {!started ? (
        <Setup ctx={ctx} onLogged={() => undefined} />
      ) : (
        <>
          <div class="dv-actions" role="group" aria-label={t("dv.home.actions")}>
            <Square id="temperature" glyph="thermometer" name={t("dv.log.temperature")} lines={tempLines} onPress={() => setSheet(true)} />
            <Square
              id="urine"
              glyph="droplet"
              name={t("dv.log.urine")}
              lines={urine ? [t("dv.urine.since"), fmt.duration(asDuration(Math.max(0, now - urine.occurredAt)))] : [t("dv.urine.none")]}
              onPress={() => void logNow(ctx, "urine")}
            />
            <Square
              id="vomit"
              glyph="bowl"
              name={t("dv.log.vomit")}
              lines={[t("dv.vomit.count6h", { n: fmt.number(vomit6) })]}
              onPress={() => void logNow(ctx, "vomit", { blood: false })}
              extra={
                <button type="button" class="dv-pill-o" data-sq="blood" onClick={blood}>
                  {t("dv.vomit.withBloodShort")}
                </button>
              }
            />
            <Square id="meds" glyph="capsule" name={t("dv.med.title")} lines={medLines} onPress={() => ctx.go?.("meds")} />
          </div>
          {urineAlert || CITATIONS["Q-017"]?.verified ? null : <p class="dv-cap">{t("dv.urine.recordOnly")}</p>}
          <Recent ctx={ctx} tz={tz} />
          {open ? null : <FeverBreak ctx={ctx} cls="dv-ghost" onChoose={(min) => saveInterval(ctx, min)} />}
        </>
      )}
      <TempSheet ctx={ctx} open={sheet} onClose={() => setSheet(false)} />
    </Frame>
  );
}


