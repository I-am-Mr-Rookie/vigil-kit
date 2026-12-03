// Medicines (DV-19, DV-40): the core Dose_Guard with the caregiver's own plan. No defaults, no presets, no amounts.
import { useState } from "preact/hooks";
import type { Instant, MedicinePlan, ScreenContext } from "@vigil/core";
import { Frame } from "./common.js";

const MS_PER_MINUTE = 60_000;

function PlanForm(props: { ctx: ScreenContext }) {
  const { ctx } = props;
  const [name, setName] = useState("");
  const [gap, setGap] = useState("");
  const [max, setMax] = useState("");
  const [bad, setBad] = useState(false);
  const save = async () => {
    const g = Number(gap);
    const m = Number(max);
    if (name.trim() === "" || !Number.isInteger(g) || g < 1 || !Number.isInteger(m) || m < 1) return setBad(true);
    const r = await ctx.vigil.savePlan(ctx.snapshot.watch.id, { name: name.trim(), minGapMin: g, maxPer24h: m });
    setBad(!r.ok);
    if (r.ok) {
      setName("");
      setGap("");
      setMax("");
    }
  };
  return (
    <form class="vk-panel dv-form" onSubmit={(e) => (e.preventDefault(), void save())}>
      <h2>{ctx.t("dv.med.add")}</h2>
      <p class="vk-dim">{ctx.t("dv.med.fromLabel")}</p>
      <label>
        {ctx.t("dv.med.name")} <input value={name} onInput={(e) => setName(e.currentTarget.value)} />
      </label>
      <label>
        {ctx.t("dv.med.gap")} <input inputMode="numeric" value={gap} onInput={(e) => setGap(e.currentTarget.value)} />
      </label>
      <label>
        {ctx.t("dv.med.max")} <input inputMode="numeric" value={max} onInput={(e) => setMax(e.currentTarget.value)} />
      </label>
      {bad ? <p role="alert">{ctx.t("dv.med.invalid")}</p> : null}
      <button type="submit" class="vk-btn vk-primary dv-cta">
        {ctx.t("core.log.save")}
      </button>
    </form>
  );
}

function PlanRow(props: { ctx: ScreenContext; plan: MedicinePlan }) {
  const { ctx, plan } = props;
  const [blocked, setBlocked] = useState<{ next: Instant | null; by: string | null } | null>(null);
  const [reason, setReason] = useState("");
  const tz = ctx.vigil.clock.tzOffsetMin();
  const dose = async (override?: { reason: string }) => {
    const r = await ctx.vigil.logDose({ watchId: ctx.snapshot.watch.id, planId: plan.planId, ...(override ? { override } : {}) });
    if (r.ok) return setBlocked(null);
    if (r.error.code === "dose_blocked") setBlocked({ next: r.error.check.nextAllowedAt, by: r.error.check.lastDose?.caregiver ?? null });
  };
  return (
    <li class="vk-panel dv-plan">
      <strong>{plan.name}</strong> · {ctx.fmt.number(plan.minGap / MS_PER_MINUTE)} {ctx.t("dv.unit.minutes")} · {ctx.t("dv.med.maxShort", { n: ctx.fmt.number(plan.maxPer24h) })}
      <div>
        <button type="button" class="vk-btn vk-primary" onClick={() => void dose()}>
          {ctx.t("dv.med.log")}
        </button>
      </div>
      {blocked ? (
        <div class="dv-blocked" role="alert">
          <p>
            <span class="dv-stop" aria-hidden="true" />
            {ctx.t("dv.med.blocked")}
            {blocked.next !== null ? ` ${ctx.t("dv.med.nextAllowed")}: ${ctx.fmt.absolute(blocked.next, tz)}.` : ""}
            {blocked.by ? ` ${ctx.t("dv.med.lastBy")}: ${blocked.by}.` : ""}
          </p>
          <label>
            {ctx.t("dv.med.reason")} <input value={reason} onInput={(e) => setReason(e.currentTarget.value)} />
          </label>
          <button type="button" class="vk-btn" disabled={reason.trim() === ""} onClick={() => void dose({ reason: reason.trim() })}>
            {ctx.t("dv.med.override")}
          </button>
        </div>
      ) : null}
    </li>
  );
}

export function MedsScreen(ctx: ScreenContext) {
  return (
    <Frame ctx={ctx}>
      <h1>{ctx.t("dv.med.title")}</h1>
      <ul class="dv-plans">
        {ctx.snapshot.plans
          .filter((p) => !p.archived)
          .map((p) => (
            <PlanRow key={p.planId} ctx={ctx} plan={p} />
          ))}
      </ul>
      <PlanForm ctx={ctx} />
    </Frame>
  );
}
