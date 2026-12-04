import { asDuration, type DoseCheck, type MedicinePlan, type ScreenContext, type VigilEvent } from "@vigil/core";
import { useEffect, useRef, useState } from "preact/hooks";
import { citedBlocks } from "../data/citedBlocks.js";
import { ageDays, birthDateOf } from "../domain/ageBand.js";
import { dayBins } from "../domain/bins.js";
import { diaperCounts } from "../domain/diaperCounts.js";
import { clock12 } from "../domain/dial.js";
import { handoffLines } from "../domain/handoffLines.js";
import { lastFeed, latestOf } from "../domain/feed.js";
import { nightSummary } from "../domain/nightSummary.js";
import { NAV_GLYPHS } from "../nav.js";
import { Ci, markOf } from "./Ci.js";
import { defOf, errText, freshIds } from "./util.js";

const MAX_ROWS = 50;

/** "3h 10m" with the units small, or "45m". Digits come from the app's number formatter. */
function Span(props: { min: number; number: (n: number) => string }) {
  const h = Math.floor(props.min / 60);
  const m = props.min % 60;
  return h > 0 ? (
    <>
      {props.number(h)}
      <i>h</i> {props.number(m)}
      <i>m</i>
    </>
  ) : (
    <>
      {props.number(m)}
      <i>m</i>
    </>
  );
}

/** The Hand over pill (prototype: right of the title on Night). Same action as the Tonight top row. */
function HandOver(props: { ctx: ScreenContext }) {
  const { ctx } = props;
  return (
    <button type="button" class="wh-pw" disabled={ctx.go === undefined} onClick={() => ctx.go?.("handoff")}>
      <svg class="wh-ico" viewBox="0 0 24 24" width={18} height={18} aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width={2} stroke-linecap="round" stroke-linejoin="round">
        <path d={NAV_GLYPHS["swap"] ?? ""} />
      </svg>
      {ctx.t("wh.handoff.confirm")}
    </button>
  );
}

export function Night(ctx: ScreenContext) {
  const { vigil, snapshot, t, fmt } = ctx;
  const [err, setErr] = useState<string | null>(null);
  const tz = vigil.clock.tzOffsetMin();
  const sum = nightSummary(snapshot.events, snapshot.now, tz);
  // Tonight's own log, newest first: everything the caregiver logged since the last 8 pm.
  const rows = snapshot.events
    .filter((e) => (e.type.startsWith("wh.") || e.type === "core.dose") && e.type !== "wh.profile" && e.occurredAt >= sum.from)
    .slice()
    .reverse()
    .slice(0, MAX_ROWS);
  const fresh = freshIds("night", rows.map((e) => e.id), snapshot.now);
  const name = (e: VigilEvent): string => {
    // A finished sleep reads "Sleep, 1 h 25 min": the time since the sleep start it ends (prototype row title).
    if (e.type === "wh.sleep_end") {
      const start = snapshot.events
        .filter((x) => x.type === "wh.sleep_start" && x.occurredAt <= e.occurredAt)
        .reduce<VigilEvent | null>((m, x) => (m === null || x.occurredAt > m.occurredAt ? x : m), null);
      const other = start !== null && snapshot.events.some((x) => x.type === "wh.sleep_end" && x.id !== e.id && x.occurredAt > start.occurredAt && x.occurredAt < e.occurredAt);
      if (start !== null && !other) return t("wh.night.slept", { d: fmt.duration(asDuration(e.occurredAt - start.occurredAt)) });
    }
    if (e.type === "core.dose") return snapshot.plans.find((p) => p.planId === e.data["planId"])?.name ?? t("wh.plan.title");
    const def = defOf(ctx, e.type);
    return def ? t(def.labelKey) : e.type;
  };
  return (
    <div class="wh-stack wh-night">
      <div class="wh-hd">
        <h1 class="wh-pt">{t("wh.night.h1")}</h1>
        <HandOver ctx={ctx} />
      </div>
      <div class="wh-sums" role="group" aria-label={t("wh.night.sums")}>
        <div class="wh-sq">
          <Ci cat="feed" icon="sideLeft" size={26} />
          <b>{fmt.number(sum.feeds)}</b>
          <span>{t("wh.legend.feeds")}</span>
        </div>
        <div class="wh-sq">
          <Ci cat="diaper" icon="drop" size={26} />
          <b>{fmt.number(sum.diapers)}</b>
          <span>{t("wh.legend.diapers")}</span>
        </div>
        <div class="wh-sq">
          <Ci cat="sleep" icon="sleep" size={26} />
          <b>
            <Span min={sum.sleepMin} number={fmt.number} />
          </b>
          <span>{t("wh.night.asleep")}</span>
        </div>
      </div>
      <p class="wh-fine">{t("wh.week.note")}</p>
      {err !== null ? <p class="wh-err" role="alert">{err}</p> : null}
      <p class="wh-cap">{t("wh.night.window")}</p>
      {rows.length === 0 ? (
        <p class="wh-empty vk-panel">{t("wh.night.empty")}</p>
      ) : (
        <ul class="wh-grp wh-log">
          {rows.map((e) => {
            const mk = markOf(e.type);
            return (
              <li key={e.id} class={fresh.has(e.id) ? "wh-lrow" : undefined}>
                <Ci cat={mk.cat} icon={mk.icon} size={36} />
                <span class="wh-tx">
                  <b>{name(e)}</b>
                  {e.caregiver !== "" ? <span>{t("wh.night.by", { who: e.caregiver })}</span> : null}
                </span>
                <em>{clock12(e.occurredAt, tz)}</em>
                <button type="button" class="wh-undo" onClick={() => void vigil.undo(e.id).then((r) => !r.ok && setErr(errText(t, r.error)))}>
                  {t("core.undo.undo")}
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <Diapers ctx={ctx} />
      <Week ctx={ctx} />
    </div>
  );
}

/** Q-013 sits beside the count only when a birth date is set and the baby is at least 5 days old (the quote starts at day 5). */
function Diapers(props: { ctx: ScreenContext }) {
  const { snapshot, t, fmt, vigil } = props.ctx;
  const c = diaperCounts(snapshot.events, snapshot.now);
  const b = birthDateOf(snapshot.events);
  const block = b !== null && ageDays(b, snapshot.now, vigil.clock.tzOffsetMin()) >= 5 ? citedBlocks.find((x) => x.use === "diaper_context" && x.enabled && x.citation !== null) : undefined;
  return (
    <section class="vk-panel" aria-labelledby="wh-diaper">
      <h2 id="wh-diaper">{t("wh.diaper.title")}</h2>
      <p>{t("wh.diaper.count", { w: fmt.number(c.wet), d: fmt.number(c.dirty) })}</p>
      {block?.citation ? (
        <div>
          {block.leadKey ? <p class="wh-note">{t(block.leadKey)}</p> : null}
          <blockquote class="wh-quote" lang={block.citation.quoteLang}>{block.citation.quote}</blockquote>
          <p class="wh-note">
            <a href={block.citation.url} rel="noopener noreferrer" target="_blank">{block.citation.sourceName}</a>
          </p>
        </div>
      ) : null}
    </section>
  );
}

/** This baby's own log only: counts and minutes per 24 hours. No norms, targets or verdicts. */
function Week(props: { ctx: ScreenContext }) {
  const { snapshot, t, fmt } = props.ctx;
  const bins = dayBins(snapshot.events, snapshot.now);
  const top = Math.max(1, ...bins.map((b) => b.cryMin));
  const label = (i: number): string => (i === 0 ? t("wh.week.today") : i === 1 ? t("wh.week.ago1") : t("wh.week.ago", { n: fmt.number(i) }));
  return (
    <section class="vk-panel" aria-labelledby="wh-week">
      <h2 id="wh-week">{t("wh.week.title")}</h2>
      <p class="wh-note">{t("wh.week.note")}</p>
      <ul class="wh-week" aria-label={t("wh.week.bars")}>
        {bins.map((b) => (
          <li key={b.daysAgo}>
            <span>{t("wh.week.row", { day: label(b.daysAgo), n: fmt.number(b.cryCount), c: fmt.number(b.cryMin), s: fmt.number(b.sleepMin) })}</span>
            <span class="wh-bar" aria-hidden="true">
              <span style={{ width: `${Math.round((b.cryMin / top) * 100)}%` }} />
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Handoff(ctx: ScreenContext) {
  const { vigil, snapshot, t, fmt } = ctx;
  const [copied, setCopied] = useState(false);
  const tz = vigil.clock.tzOffsetMin();
  const lines = handoffLines(snapshot, fmt, t, tz);
  const at = (n: number): string => clock12(n, tz);
  const events = snapshot.events;
  const feed = lastFeed(events);
  const diaper = latestOf(events, new Set(["wh.diaper_wet", "wh.diaper_dirty"]));
  const sleepStart = latestOf(events, new Set(["wh.sleep_start"]));
  const sleepEnd = sleepStart === null ? null : events.filter((e) => e.type === "wh.sleep_end" && e.occurredAt >= sleepStart.occurredAt).reduce<VigilEvent | null>((m, e) => (m === null || e.occurredAt < m.occurredAt ? e : m), null);
  const side = (type: string): string => t(type === "wh.feed_left" ? "wh.guard.left" : type === "wh.feed_right" ? "wh.guard.right" : "wh.guard.bottle");
  const rows: Array<readonly [string, string]> = [
    [t("wh.guard.kvFeed"), feed === null ? t("wh.guard.none") : t("wh.guard.feedSide", { t: at(feed.occurredAt), s: side(feed.type) })],
    [t("wh.guard.kvDiaper"), diaper === null ? t("wh.guard.none") : t("wh.guard.feedSide", { t: at(diaper.occurredAt), s: t(diaper.type === "wh.diaper_wet" ? "wh.guard.wet" : "wh.guard.dirty") })],
    [t("wh.guard.kvSleep"), sleepStart === null ? t("wh.guard.none") : t("wh.guard.span", { a: at(sleepStart.occurredAt), b: at(sleepEnd?.occurredAt ?? snapshot.now) })],
  ];
  for (const p of snapshot.plans.filter((x) => !x.archived)) {
    const last = events.filter((e) => e.type === "core.dose" && e.data["planId"] === p.planId).reduce<number | null>((m, e) => (m === null || e.occurredAt > m ? e.occurredAt : m), null);
    rows.push([p.name, last === null ? t("wh.guard.planNone") : t("wh.guard.planLast", { when: at(last), next: at(last + p.minGap) })]);
  }
  const alerts = lines.filter((l) => snapshot.eval.alerts.some((a) => a.state !== "resolved" && l.endsWith(t(a.messageKey))));
  return (
    <div class="wh-stack wh-guard">
      <h2 class="wh-ttl">{t("wh.handoff.title")}</h2>
      <p class="wh-cap2">{t("wh.guard.window", { time: clock12(snapshot.now, tz) })}</p>
      {alerts.map((l, i) => (
        <p key={i} class="wh-blocked" role="status">{l}</p>
      ))}
      <div class="wh-card wh-kvs">
        {rows.map(([k, v]) => (
          <div class="wh-kv" key={k}>
            <div class="wh-kk">{k}</div>
            <div class="wh-vv">{v}</div>
          </div>
        ))}
      </div>
      <button type="button" class="vk-btn vk-primary wh-wide" disabled={ctx.go === undefined} onClick={() => ctx.go?.("home")}>
        {t("wh.handoff.confirm")}
      </button>
      <button type="button" class="vk-btn wh-wide wh-ghostbtn wh-copy" onClick={() => void navigator.clipboard.writeText(lines.join("\n")).then(() => setCopied(true))}>
        {t("wh.handoff.copy")}
      </button>
      {copied ? <p role="status" class="wh-note" style={{ marginTop: "4px" }}>{t("wh.handoff.copied")}</p> : null}
    </div>
  );
}
function PlanForm(props: { ctx: ScreenContext; formRef: { current: HTMLElement | null } }) {
  const { vigil, snapshot, t } = props.ctx;
  // No defaults: every box starts empty.
  const [name, setName] = useState("");
  const [gap, setGap] = useState("");
  const [max, setMax] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const save = async (): Promise<void> => {
    const g = Number(gap);
    const m = Number(max);
    if (name.trim() === "" || !/^\d+$/.test(gap) || !/^\d+$/.test(max) || g < 1 || m < 1) return setMsg(t("wh.plan.bad"));
    const r = await vigil.savePlan(snapshot.watch.id, { name, minGapMin: g, maxPer24h: m });
    if (!r.ok) return setMsg(errText(t, r.error));
    setMsg(null);
    setName("");
    setGap("");
    setMax("");
  };
  const box = (label: string, value: string, set: (v: string) => void, numeric: boolean) => (
    <label class="wh-field">
      <span>{label}</span>
      <input class="wh-input" value={value} inputMode={numeric ? "numeric" : "text"} onInput={(e) => set(e.currentTarget.value)} />
    </label>
  );
  return (
    <section class="vk-panel wh-planform" ref={props.formRef}>
      <h2>{t("wh.plan.title")}</h2>
      <p>{t("wh.plan.fromLabel")}</p>
      <p class="wh-note">{t("wh.plan.check")}</p>
      {box(t("wh.plan.name"), name, setName, false)}
      {box(t("wh.plan.gap"), gap, setGap, true)}
      {box(t("wh.plan.max"), max, setMax, true)}
      {msg !== null ? <p class="wh-err" role="alert">{msg}</p> : null}
      <button type="button" class="vk-btn vk-primary wh-wide" onClick={() => void save()}>
        {t("wh.plan.save")}
      </button>
    </section>
  );
}

export function Medicine(ctx: ScreenContext) {
  const { vigil, snapshot, t, fmt } = ctx;
  const tz = vigil.clock.tzOffsetMin();
  const [blocked, setBlocked] = useState<{ plan: MedicinePlan; check: DoseCheck } | null>(null);
  const [reason, setReason] = useState("");
  const [asking, setAsking] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const at = (n: number): string => clock12(n, tz);
  const clear = (): void => {
    setBlocked(null);
    setReason("");
    setAsking(false);
  };

  const dose = async (plan: MedicinePlan, override?: string): Promise<void> => {
    const r = await vigil.logDose({ watchId: snapshot.watch.id, planId: plan.planId, ...(override !== undefined ? { override: { reason: override } } : {}) });
    if (r.ok) {
      clear();
      return setMsg(null);
    }
    if (r.error.code === "dose_blocked") return setBlocked({ plan, check: r.error.check });
    setMsg(r.error.code === "invalid" && r.error.field === "override" ? t("wh.dose.reason.empty") : errText(t, r.error));
  };

  const chk = blocked?.check;
  const actionsRef = useRef<HTMLDivElement>(null);
  const planRef = useRef<HTMLElement>(null);
  // When a dose is blocked, bring the actions above the Get help pill (CSS scroll-margin leaves room for the pill and dock).
  useEffect(() => {
    if (blocked !== null) actionsRef.current?.scrollIntoView({ block: "end" });
  }, [blocked]);
  const jumpToPlan = (): void => {
    planRef.current?.scrollIntoView({ block: "start" });
    planRef.current?.querySelector("input")?.focus();
  };
  const tooSoon = chk !== undefined && chk.reasons.includes("too_soon") && chk.lastDose !== null && chk.nextAllowedAt !== null;
  return (
    <div class="wh-stack wh-med">
      <div class="wh-hd">
        <h1 class="wh-pt">{t("wh.med.h1")}</h1>
        <button type="button" class="wh-circ" aria-label={t("wh.plan.title")} onClick={jumpToPlan}>
          <svg class="wh-ico" viewBox="0 0 24 24" width={20} height={20} aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width={2} stroke-linecap="round" stroke-linejoin="round">
            <path d={NAV_GLYPHS["medicine"] ?? ""} />
          </svg>
        </button>
      </div>
      {snapshot.plans
        .filter((p) => !p.archived)
        .map((p) => {
          const doses = snapshot.events.filter((e) => e.type === "core.dose" && e.data["planId"] === p.planId);
          const lastAt = doses.reduce<number | null>((m, e) => (m === null || e.occurredAt > m ? e.occurredAt : m), null);
          return (
            <section class="wh-plan" key={p.planId}>
              <div class="wh-cap2 wh-plan-cap">{t("wh.plan.fromLabel")}</div>
              <h3 class="wh-nm">{p.name}</h3>
              <p class="wh-plan-gap">{t("wh.med.gap", { g: fmt.number(Math.round(p.minGap / 60000)), m: fmt.number(p.maxPer24h) })}</p>
              <p class="wh-plan-chk">{t("wh.plan.check")}</p>
              <p class="wh-plan-meta">{lastAt === null ? t("wh.dose.none") : t("wh.dose.last", { when: at(lastAt), next: at(lastAt + p.minGap) })}</p>
              <button type="button" class="vk-btn vk-primary wh-wide" onClick={() => void dose(p)}>
                {t("wh.dose.log")}
              </button>
            </section>
          );
        })}
      {snapshot.plans.every((p) => p.archived) ? <p class="vk-panel wh-empty">{t("wh.plan.empty")}</p> : null}
      {blocked !== null && chk !== undefined ? (
        <section class="wh-blocked" role="alert">
          {tooSoon ? (
            <>
              <div class="wh-warn-hd">
                <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M12 4.5l8.5 15h-17zM12 10.5v4M12 17.3v.2" />
                </svg>
                {t("wh.med.tooSoon")}
              </div>
              <p>
                {t("wh.dose.blocked", {
                  who: chk.lastDose?.caregiver || t("wh.dose.someone"),
                  when: at(chk.lastDose?.occurredAt ?? 0),
                  next: at(chk.nextAllowedAt ?? 0),
                })}
              </p>
              <div class="wh-split">
                <div>
                  <span>{t("wh.med.lastDose")}</span>
                  <b>{clock12(chk.lastDose?.occurredAt ?? 0, tz)}</b>
                  <span>{t("wh.med.by", { who: chk.lastDose?.caregiver || t("wh.dose.someone") })}</span>
                </div>
                <div>
                  <span>{t("wh.med.nextAllowed")}</span>
                  <b>{clock12(chk.nextAllowedAt ?? 0, tz)}</b>
                  <span>{t("wh.med.in", { d: fmt.duration(asDuration(Math.max(0, (chk.nextAllowedAt ?? 0) - snapshot.now))) })}</span>
                </div>
              </div>
            </>
          ) : null}
          {chk.reasons.includes("max_in_24h") ? <p>{t("wh.dose.max")}</p> : null}
        </section>
      ) : null}
      {blocked !== null ? (
        <div class="wh-blocked-actions" ref={actionsRef}>
          <button type="button" class="vk-btn vk-primary wh-wide" onClick={clear}>
            {t("wh.dose.cancel")}
          </button>
          {asking ? (
            <div class="wh-reason">
              <label class="wh-field">
                <span>{t("wh.dose.reason")}</span>
                <textarea class="wh-input" value={reason} onInput={(e) => setReason(e.currentTarget.value)} />
              </label>
              <button type="button" class="vk-btn wh-wide" onClick={() => void dose(blocked.plan, reason)}>
                {t("wh.dose.override")}
              </button>
            </div>
          ) : (
            <button type="button" class="wh-anyway" onClick={() => setAsking(true)}>
              {t("wh.dose.override")}
            </button>
          )}
        </div>
      ) : null}
      {msg !== null ? <p class="wh-err" role="alert">{msg}</p> : null}
      <PlanForm ctx={ctx} formRef={planRef} />
    </div>
  );
}
