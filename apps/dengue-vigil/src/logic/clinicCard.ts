// Clinic_Card (design 3.5, P-DV-8, P-DV-9). Pure, structured, recorded facts only. No interpretation words.
import { asDuration, effectiveEvents, type Alert, type Formatter, type Instant, type Translate, type WatchSnapshot } from "@vigil/core";
import { hours } from "../data/constants.js";
import { illnessDay } from "../events/illnessDay.js";
import { flaggedSigns } from "./goNow.js";

export interface ClinicCard {
  readonly asOf: Instant;
  readonly day: number | null;
  readonly feverStartAt: Instant | null;
  readonly feverBreakAt: Instant | null;
  readonly lastCheckAt: Instant | null;
  readonly signs: { readonly ids: readonly string[]; readonly unsure: readonly string[]; readonly at: Instant } | null;
  readonly alerts: readonly Alert[];
  readonly lastUrineAt: Instant | null;
  /** Longest gap between consecutive urine events in the last 24 h, including the span from the last one to now. Null with no urine event. */
  readonly longestUrineGapMs: number | null;
  readonly vomit24h: number;
  readonly vomit6h: number;
  readonly bloodSeen: boolean;
}

export function urineStats(urineTimes: readonly number[], now: number): { last: number | null; longestGap: number | null } {
  const from = now - hours(24);
  const ts = urineTimes.filter((t) => t <= now).sort((a, b) => a - b);
  const last = ts.length > 0 ? (ts[ts.length - 1] as number) : null;
  if (last === null) return { last: null, longestGap: null };
  const inWin = ts.filter((t) => t >= from);
  const points = [...inWin, now];
  let longest = 0;
  for (let i = 1; i < points.length; i++) longest = Math.max(longest, (points[i] as number) - (points[i - 1] as number));
  return { last, longestGap: longest };
}

export function buildClinicCard(snap: WatchSnapshot): ClinicCard {
  const now = snap.now;
  const eff = effectiveEvents(snap.events).filter((e) => e.occurredAt <= now);
  const of = (type: string) => eff.filter((e) => e.type === type);
  const start = of("illness_start")[0];
  const brk = of("fever_break")[0];
  const checks = of("sign_check");
  const vomits = of("vomit");
  const urine = urineStats(of("urine").map((e) => e.occurredAt), now);
  return {
    asOf: now,
    day: start ? illnessDay(start.occurredAt, now) : null,
    feverStartAt: start?.occurredAt ?? null,
    feverBreakAt: brk?.occurredAt ?? null,
    lastCheckAt: checks.length > 0 ? (checks[checks.length - 1] as { occurredAt: Instant }).occurredAt : null,
    signs: flaggedSigns(eff),
    alerts: snap.eval.alerts.filter((a) => a.state !== "resolved"),
    lastUrineAt: urine.last as Instant | null,
    longestUrineGapMs: urine.longestGap,
    vomit24h: vomits.filter((e) => now - e.occurredAt <= hours(24)).length,
    vomit6h: vomits.filter((e) => now - e.occurredAt <= hours(6)).length,
    bloodSeen: vomits.some((e) => e.data["blood"] === true && now - e.occurredAt <= hours(24)),
  };
}

/** Plain text for copy and share. One line per recorded fact. */
export function renderClinicText(c: ClinicCard, t: Translate, fmt: Formatter, tzOffsetMin: number): string {
  const at = (i: Instant | null) => (i === null ? t("dv.card.none") : fmt.absolute(i, tzOffsetMin));
  const lines = [
    `${t("dv.card.title")}: ${t("dv.card.asOf")} ${fmt.absolute(c.asOf, tzOffsetMin)}`,
    `${t("dv.card.day")}: ${c.day === null ? t("dv.card.none") : fmt.number(c.day)}`,
    `${t("dv.card.feverStart")}: ${at(c.feverStartAt)}`,
    `${t("dv.card.feverBreak")}: ${at(c.feverBreakAt)}`,
    `${t("dv.home.lastCheck")}: ${at(c.lastCheckAt)}`,
    `${t("dv.card.signs")}: ${c.signs === null ? t("dv.card.none") : c.signs.ids.map((id) => t(`sign.${id}`) + (c.signs?.unsure.includes(id) ? ` (${t("sign.answerUnsure")})` : "")).join(", ") || t("dv.card.none")}`,
    `${t("dv.card.lastUrine")}: ${at(c.lastUrineAt)}`,
    `${t("dv.card.longestGap")}: ${c.longestUrineGapMs === null ? t("dv.card.none") : fmt.duration(asDuration(c.longestUrineGapMs))}`,
    `${t("dv.card.vomit24")}: ${fmt.number(c.vomit24h)}`,
    `${t("dv.card.vomit6")}: ${fmt.number(c.vomit6h)}`,
    `${t("dv.card.blood")}: ${c.bloodSeen ? t("sign.answerYes") : t("dv.card.none")}`,
    `${t("dv.card.alerts")}: ${c.alerts.length === 0 ? t("dv.card.none") : c.alerts.map((a) => t(a.messageKey)).join(" | ")}`,
  ];
  return lines.join("\n");
}
