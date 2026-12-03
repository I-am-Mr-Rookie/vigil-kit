import { asInstant, type DoseCheck, type MedicinePlan, type ScreenContext, type VigilEvent } from "@vigil/core";
import { SEVERITY_SHAPE } from "@vigil/core/ui";
import { useState } from "preact/hooks";
import { citedBlocks } from "../data/citedBlocks.js";
import { ageDays, birthDateOf } from "../domain/ageBand.js";
import { dayBins } from "../domain/bins.js";
import { diaperCounts } from "../domain/diaperCounts.js";
import { handoffLines } from "../domain/handoffLines.js";
import { defOf, errText } from "./util.js";

const MAX_ROWS = 50;

export function Night(ctx: ScreenContext) {
  const { vigil, snapshot, t, fmt } = ctx;
  const [err, setErr] = useState<string | null>(null);
  const tz = vigil.clock.tzOffsetMin();
  const rows = snapshot.events
    .filter((e) => e.type.startsWith("wh.") || e.type === "core.dose")
    .slice()
    .reverse()
    .slice(0, MAX_ROWS);
  const name = (e: VigilEvent): string => {
    if (e.type === "core.dose") return snapshot.plans.find((p) => p.planId === e.data["planId"])?.name ?? t("wh.plan.title");
    const def = defOf(ctx, e.type);
    return def ? t(def.labelKey) : e.type;
  };
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
    <section class="vk-panel">
      <h2>{t("wh.night.title")}</h2>
      {err !== null ? <p class="wh-err" role="alert">{err}</p> : null}
      {rows.length === 0 ? <p>{t("wh.night.empty")}</p> : null}
      <ul style={{ listStyle: "none", padding: 0 }}>
        {rows.map((e) => (
          <li key={e.id} class="vk-row" style={{ justifyContent: "space-between" }}>
            <span>{t("wh.night.at", { what: name(e), when: fmt.absolute(e.occurredAt, tz) })}</span>
            <button type="button" class="vk-btn" onClick={() => void vigil.undo(e.id).then((r) => !r.ok && setErr(errText(t, r.error)))}>
              {t("core.undo.undo")}
            </button>
          </li>
        ))}
      </ul>
    </section>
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
  const lines = handoffLines(snapshot, fmt, t, vigil.clock.tzOffsetMin());
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      <section class="vk-panel">
        <h2>{t("wh.handoff.title")}</h2>
        {lines.length === 0 ? <p>{t("wh.handoff.empty")}</p> : null}
        <ul>
          {lines.map((l, i) => (
            <li key={i}>{l}</li>
          ))}
        </ul>
        <button type="button" class="vk-btn" onClick={() => void navigator.clipboard.writeText(lines.join("\n")).then(() => setCopied(true))}>
          {t("wh.handoff.copy")}
        </button>
        {copied ? <p role="status" style={{ marginTop: "10px" }}>{t("wh.handoff.copied")}</p> : null}
      </section>
    </div>
  );
}

function PlanForm(props: { ctx: ScreenContext }) {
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
    <section class="vk-panel">
      <h2>{t("wh.plan.title")}</h2>
      <p>{t("wh.plan.fromLabel")}</p>
      <p class="wh-note">{t("wh.plan.check")}</p>
      {box(t("wh.plan.name"), name, setName, false)}
      {box(t("wh.plan.gap"), gap, setGap, true)}
      {box(t("wh.plan.max"), max, setMax, true)}
      {msg !== null ? <p class="wh-err" role="alert">{msg}</p> : null}
      <button type="button" class="vk-btn vk-primary" style={{ width: "100%" }} onClick={() => void save()}>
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
  const [msg, setMsg] = useState<string | null>(null);
  const at = (n: number): string => fmt.absolute(asInstant(n), tz);

  const dose = async (plan: MedicinePlan, override?: string): Promise<void> => {
    const r = await vigil.logDose({ watchId: snapshot.watch.id, planId: plan.planId, ...(override !== undefined ? { override: { reason: override } } : {}) });
    if (r.ok) {
      setBlocked(null);
      setReason("");
      return setMsg(null);
    }
    if (r.error.code === "dose_blocked") return setBlocked({ plan, check: r.error.check });
    setMsg(r.error.code === "invalid" && r.error.field === "override" ? t("wh.dose.reason.empty") : errText(t, r.error));
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      {snapshot.plans
        .filter((p) => !p.archived)
        .map((p) => {
          const doses = snapshot.events.filter((e) => e.type === "core.dose" && e.data["planId"] === p.planId);
          const lastAt = doses.reduce<number | null>((m, e) => (m === null || e.occurredAt > m ? e.occurredAt : m), null);
          return (
            <section class="vk-panel" key={p.planId}>
              <h3>{p.name}</h3>
              <p class="wh-note">{lastAt === null ? t("wh.dose.none") : t("wh.dose.last", { when: at(lastAt), next: at(lastAt + p.minGap) })}</p>
              <button type="button" class="vk-btn vk-primary" style={{ width: "100%" }} onClick={() => void dose(p)}>
                {t("wh.dose.log")}
              </button>
            </section>
          );
        })}
      {snapshot.plans.every((p) => p.archived) ? <p>{t("wh.plan.empty")}</p> : null}
      {blocked !== null ? (
        <section class="vk-panel" role="alert" style={{ borderColor: "var(--vk-urgent)", borderWidth: "2px" }}>
          {blocked.check.reasons.includes("too_soon") && blocked.check.lastDose !== null && blocked.check.nextAllowedAt !== null ? (
            <p>
              <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" style={{ verticalAlign: "-4px", marginRight: "6px", color: "var(--vk-urgent)" }}>
                <path d={SEVERITY_SHAPE.urgent.path} fill="currentColor" />
              </svg>
              {t("wh.dose.blocked", {
                who: blocked.check.lastDose.caregiver || t("wh.dose.someone"),
                when: at(blocked.check.lastDose.occurredAt),
                next: at(blocked.check.nextAllowedAt),
              })}
            </p>
          ) : null}
          {blocked.check.reasons.includes("max_in_24h") ? <p>{t("wh.dose.max")}</p> : null}
          <label class="wh-field">
            <span>{t("wh.dose.reason")}</span>
            <input class="wh-input" value={reason} onInput={(e) => setReason(e.currentTarget.value)} />
          </label>
          <div class="wh-row">
            <button type="button" class="vk-btn" onClick={() => { setBlocked(null); setReason(""); }}>
              {t("wh.dose.cancel")}
            </button>
            <button type="button" class="vk-btn" onClick={() => void dose(blocked.plan, reason)}>
              {t("wh.dose.override")}
            </button>
          </div>
        </section>
      ) : null}
      {msg !== null ? <p class="wh-err" role="alert">{msg}</p> : null}
      <PlanForm ctx={ctx} />
    </div>
  );
}
