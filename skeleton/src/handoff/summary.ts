import type { Translate } from "../i18n/catalog.js";
import { checkDose, plansOf, type MedicinePlan } from "../dose/guard.js";
import { effectiveEvents } from "../log/eventLog.js";
import { asInstant, type Instant, type VigilEvent, type WatchId } from "../model/types.js";
import { evaluate, type Alert, type CaregiverParams, type LoadedRules, type PhaseState } from "../rules/types.js";
import type { Formatter } from "../time/format.js";

export interface HandoffSummary {
  readonly watchId: WatchId;
  readonly asOf: Instant;
  readonly periodStart: Instant;
  readonly periodEnd: Instant;
  readonly lastByType: ReadonlyArray<{ type: string; event: VigilEvent }>;
  readonly counts: ReadonlyArray<{ type: string; count: number }>;
  readonly plans: ReadonlyArray<{ plan: MedicinePlan; lastDose: VigilEvent | null; nextAllowedAt: Instant | null }>;
  readonly overrides: readonly VigilEvent[];
  /** Every open or acknowledged alert, regardless of period. */
  readonly alerts: readonly Alert[];
  readonly phases: readonly PhaseState[];
  /** Lines from the app's `handoffExtras`, set by the facade. */
  readonly extraLines?: readonly string[];
  /** Other watched people with open or acknowledged alerts. Set by the facade when `shell.subjects` is on. */
  readonly others?: ReadonlyArray<{ watchId: WatchId; label: string; alerts: readonly Alert[] }>;
}

const isApp = (e: VigilEvent): boolean => !e.type.startsWith("core.");
const byKey =
  <T>(key: (x: T) => string) =>
  (a: T, b: T): number =>
    key(a) < key(b) ? -1 : key(a) > key(b) ? 1 : 0;

/**
 * Pure. Default periodStart: the latest "core.handoff" periodEnd, else the earliest event, else now
 * (the facade passes the watch creation time when there is no earlier handoff).
 */
export function buildHandoff(input: {
  rules: LoadedRules;
  events: readonly VigilEvent[];
  watchId: WatchId;
  now: Instant;
  caregiverParams: CaregiverParams;
  periodStart?: Instant;
}): HandoffSummary {
  const { now } = input;
  const mine = input.events.filter((e) => e.watchId === input.watchId);
  const eff = effectiveEvents(mine).filter((e) => e.occurredAt <= now);
  const lastHandoff = eff
    .filter((e) => e.type === "core.handoff")
    .map((e) => e.data["periodEnd"])
    .filter((v): v is number => typeof v === "number");
  const periodStart =
    input.periodStart ?? asInstant(lastHandoff.length > 0 ? Math.max(...lastHandoff) : (eff[0]?.occurredAt ?? now));
  const inPeriod = eff.filter((e) => e.occurredAt >= periodStart);
  const last = new Map<string, VigilEvent>();
  for (const e of eff) if (isApp(e)) last.set(e.type, e);
  const count = new Map<string, number>();
  for (const e of inPeriod) if (isApp(e)) count.set(e.type, (count.get(e.type) ?? 0) + 1);
  const result = evaluate({ rules: input.rules, events: mine, watchId: input.watchId, now, caregiverParams: input.caregiverParams });
  return {
    watchId: input.watchId,
    asOf: now,
    periodStart,
    periodEnd: now,
    lastByType: [...last].map(([type, event]) => ({ type, event })).sort(byKey((x) => x.type)),
    counts: [...count].map(([type, n]) => ({ type, count: n })).sort(byKey((x) => x.type)),
    plans: plansOf(mine)
      .filter((p) => !p.archived)
      .map((plan) => {
        const c = checkDose({ plan, events: mine, proposedAt: now });
        return { plan, lastDose: c.lastDose, nextAllowedAt: c.nextAllowedAt };
      }),
    overrides: inPeriod.filter((e) => e.type === "core.dose" && typeof e.data["override"] === "object"),
    alerts: result.alerts.filter((a) => a.state === "open" || a.state === "acknowledged"),
    phases: result.phases,
  };
}

/**
 * Plain text for copy and share. One line per alert, always, whatever the length of the rest (R6.2).
 * Keys used: core.handoff.* and core.sev.*; event type labels come from the key `type.<type>`.
 */
export function renderHandoffText(s: HandoffSummary, fmt: Formatter, t: Translate, opts: { tzOffsetMin: number }): string {
  const at = (i: Instant): string => fmt.absolute(i, opts.tzOffsetMin);
  const lines: string[] = [t("core.handoff.title"), `${t("core.handoff.period")}: ${at(s.periodStart)} - ${at(s.periodEnd)}`];
  lines.push("", t("core.handoff.alerts"));
  if (s.alerts.length === 0) lines.push(t("core.handoff.none"));
  for (const a of s.alerts) {
    const seen = a.state === "acknowledged" ? ` (${t("core.alert.acked")})` : "";
    lines.push(`- ${t(`core.sev.${a.severity}`)}: ${t(a.messageKey)}${seen}, ${at(a.firedAt)}`);
  }
  for (const o of s.others ?? []) {
    lines.push("", `${t("core.handoff.others")}: ${o.label}`);
    for (const a of o.alerts) {
      const seen = a.state === "acknowledged" ? ` (${t("core.alert.acked")})` : "";
      lines.push(`- ${t(`core.sev.${a.severity}`)}: ${t(a.messageKey)}${seen}, ${at(a.firedAt)}`);
    }
  }
  if (s.plans.length > 0) lines.push("", t("core.handoff.plans"));
  for (const p of s.plans) {
    const last = p.lastDose === null ? t("core.handoff.none") : `${t("core.handoff.last")} ${at(p.lastDose.occurredAt)}`;
    const next = p.nextAllowedAt === null ? "" : `, ${t("core.handoff.next")} ${at(p.nextAllowedAt)}`;
    lines.push(`- ${p.plan.name}: ${last}${next}`);
  }
  if (s.overrides.length > 0) lines.push("", t("core.handoff.overrides"));
  for (const o of s.overrides) lines.push(`- ${at(o.occurredAt)}`);
  if (s.lastByType.length > 0) lines.push("", t("core.handoff.last"));
  for (const l of s.lastByType) lines.push(`- ${t(`type.${l.type}`)}: ${fmt.relative(l.event.occurredAt, s.asOf)}`);
  if (s.counts.length > 0) lines.push("", t("core.handoff.counts"));
  for (const c of s.counts) lines.push(`- ${t(`type.${c.type}`)}: ${fmt.number(c.count)}`);
  if (s.extraLines !== undefined && s.extraLines.length > 0) lines.push("", ...s.extraLines);
  return lines.join("\n");
}
