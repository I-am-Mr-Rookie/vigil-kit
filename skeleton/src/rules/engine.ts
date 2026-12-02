import { MS_PER_MINUTE } from "../constants.js";
import { ACK_ALERT_FIELD, matchesSelector } from "../internal.js";
import { effectiveEvents } from "../log/eventLog.js";
import {
  asDuration,
  asEventId,
  asInstant,
  type EventId,
  type Instant,
  type JsonValue,
  type VigilEvent,
  type WatchId,
} from "../model/types.js";
import { doseAlerts } from "../dose/alerts.js";
import type {
  Alert,
  CaregiverParams,
  EvalResult,
  EventSelector,
  LoadedRules,
  Param,
  PhaseState,
  RuleSpec,
  Severity,
} from "./types.js";

/** One period during which a rule's condition holds. Times are already clamped to `now` or earlier. */
export interface Episode {
  readonly key: string;
  readonly firedAt: number;
  /** Null while still holding. A value in the future of `now` is stored as null. */
  readonly resolvedAt: number | null;
  readonly cause: readonly EventId[];
  readonly severity?: Severity;
}

const RANK: Record<Severity, number> = { info: 0, due: 1, urgent: 2 };

type Selectors = EventSelector | readonly EventSelector[];
const pick = (events: readonly VigilEvent[], s: Selectors): VigilEvent[] => {
  const list: readonly EventSelector[] = "type" in s ? [s] : s;
  return events.filter((e) => list.some((x) => matchesSelector(e, x)));
};

/** Maximal runs of qualifying events that meet a test. A run opens at its first event and closes at the next event that does not meet. */
function runs(
  evs: readonly VigilEvent[],
  at: (e: VigilEvent) => number,
  hit: (e: VigilEvent) => readonly string[] | null,
): Episode[] {
  const out: Episode[] = [];
  let first: VigilEvent | null = null;
  let last: readonly EventId[] = [];
  for (const e of evs) {
    const h = hit(e);
    if (h !== null) {
      first ??= e;
      last = [e.id, ...h.map(asEventId)];
    } else if (first !== null) {
      out.push({ key: first.id, firedAt: at(first), resolvedAt: at(e), cause: last });
      first = null;
    }
  }
  if (first !== null) out.push({ key: first.id, firedAt: at(first), resolvedAt: null, cause: last });
  return out;
}

function countEpisodes(ats: readonly number[], window: number, op: "gte" | "lte", n: number, now: number): Episode[] {
  if (ats.length === 0) return [];
  const cands = [...new Set(ats.flatMap((a) => [a, a + window]))].filter((t) => t <= now).sort((a, b) => a - b);
  const upper = (t: number): number => {
    let lo = 0;
    let hi = ats.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if ((ats[mid] ?? 0) <= t) lo = mid + 1;
      else hi = mid;
    }
    return lo;
  };
  const holds = (t: number): boolean => {
    const c = upper(t) - upper(t - window);
    return op === "gte" ? c >= n : c <= n;
  };
  const out: Episode[] = [];
  let start: number | null = null;
  for (const t of cands) {
    if (holds(t)) start ??= t;
    else if (start !== null) {
      out.push({ key: String(start), firedAt: start, resolvedAt: t, cause: [] });
      start = null;
    }
  }
  if (start !== null) out.push({ key: String(start), firedAt: start, resolvedAt: null, cause: [] });
  return out;
}

function checklistHit(r: Extract<RuleSpec, { kind: "checklist" }>, e: VigilEvent): readonly string[] | null {
  const v: JsonValue | undefined = e.data[r.field ?? "answers"];
  const match = r.match ?? ["yes"];
  const isHit = (id: string): boolean => {
    if ((r.answers ?? "bool") === "bool") return Array.isArray(v) && v.includes(id);
    if (typeof v !== "object" || v === null || Array.isArray(v)) return false;
    const a = (v as { readonly [k: string]: JsonValue })[id];
    return a === "yes" || a === "unsure" ? match.includes(a) : false;
  };
  const hits = r.itemIds.filter(isHit);
  const ok = r.op === "any" ? hits.length > 0 : r.itemIds.length > 0 && hits.length === r.itemIds.length;
  return ok ? hits : null;
}

/** Duration in ms, or the missing caregiver key. Caregiver values are minutes. */
function bind(p: Param<number>, params: CaregiverParams): number | { missing: string } {
  if (p.kind === "fixed") return p.value;
  const v = params[p.key];
  return v === undefined || !Number.isFinite(v) || v < 0 ? { missing: p.key } : v * MS_PER_MINUTE;
}

/** Pure. See design 3.4. Events of other watches are ignored. */
export function evaluateRules(input: {
  rules: LoadedRules;
  events: readonly VigilEvent[];
  watchId: WatchId;
  now: Instant;
  caregiverParams: CaregiverParams;
}): EvalResult {
  const { watchId, now } = input;
  const evs = effectiveEvents(input.events.filter((e) => e.watchId === watchId));
  const at = (e: VigilEvent): number => Math.min(e.occurredAt, now);

  const acks = new Map<string, VigilEvent>();
  for (const e of evs) {
    const id = e.type === "core.ack" ? e.data[ACK_ALERT_FIELD] : undefined;
    if (typeof id === "string" && !acks.has(id)) acks.set(id, e);
  }

  const alerts: Alert[] = [];
  const phases: PhaseState[] = [];
  const needsInput: { ruleId: string; key: string }[] = [];

  const emit = (r: { id: string; severity: Severity; messageKey: string; citation: RuleSpec["citation"] }, ep: Episode): void => {
    if (ep.firedAt > now) return;
    const id = `${r.id}|${watchId}|${ep.key}`;
    const ack = acks.get(id);
    const resolved = ep.resolvedAt !== null && ep.resolvedAt <= now;
    alerts.push({
      id,
      ruleId: r.id,
      watchId,
      severity: ep.severity ?? r.severity,
      messageKey: r.messageKey,
      citation: r.citation,
      state: resolved ? "resolved" : ack !== undefined ? "acknowledged" : "open",
      firedAt: asInstant(ep.firedAt),
      resolvedAt: resolved && ep.resolvedAt !== null ? asInstant(ep.resolvedAt) : null,
      acknowledgedBy: ack?.caregiver ?? null,
      acknowledgedAt: ack === undefined ? null : asInstant(ack.occurredAt),
      cause: ep.cause,
    });
  };

  for (const r of input.rules.all) {
    if (!r.enabled) continue;
    switch (r.kind) {
      case "elapsed": {
        const after = bind(r.after, input.caregiverParams);
        if (typeof after === "object") {
          needsInput.push({ ruleId: r.id, key: after.missing });
          break;
        }
        const q = pick(evs, r.event);
        q.forEach((e, i) => {
          const firedAt = at(e) + after;
          const next = q[i + 1];
          const resolvedAt = next === undefined ? null : at(next);
          if (resolvedAt === null || resolvedAt > firedAt) emit(r, { key: e.id, firedAt, resolvedAt, cause: [e.id] });
        });
        break;
      }
      case "interval": {
        const gap = bind(r.minGap, input.caregiverParams);
        if (typeof gap === "object") {
          needsInput.push({ ruleId: r.id, key: gap.missing });
          break;
        }
        const q = pick(evs, r.event);
        q.forEach((e, i) => {
          const prev = q[i - 1];
          if (prev !== undefined && at(e) - at(prev) < gap) {
            emit(r, { key: e.id, firedAt: at(e), resolvedAt: null, cause: [prev.id, e.id] });
          }
        });
        break;
      }
      case "count": {
        const ats = pick(evs, r.event).map(at);
        for (const ep of countEpisodes(ats, r.window, r.op, r.n, now)) {
          const inWin = pick(evs, r.event).filter((e) => at(e) > ep.firedAt - r.window && at(e) <= ep.firedAt);
          emit(r, { ...ep, cause: inWin.map((e) => e.id) });
        }
        break;
      }
      case "threshold": {
        const num = (e: VigilEvent): number | null => {
          const v = e.data[r.field];
          return typeof v === "number" ? v : null;
        };
        const q = pick(evs, r.event).filter((e) => num(e) !== null);
        const hit = (e: VigilEvent): readonly string[] | null => {
          const v = num(e);
          if (v === null) return null;
          const ok = r.op === "gte" ? v >= r.value : r.op === "lte" ? v <= r.value : v === r.value;
          return ok ? [] : null;
        };
        for (const ep of runs(q, at, hit)) emit(r, ep);
        break;
      }
      case "checklist": {
        for (const ep of runs(pick(evs, r.event), at, (e) => checklistHit(r, e))) emit(r, ep);
        break;
      }
      case "phase": {
        const anchor = pick(evs, r.anchor).at(-1);
        if (anchor === undefined) {
          phases.push({ ruleId: r.id, phaseId: null, anchorEventId: null, sinceAnchor: null, phaseStartedAt: null, phaseEndsAt: null });
          break;
        }
        const since = now - at(anchor);
        const cur = r.phases.find((p) => since >= p.from && (p.to === null || since < p.to));
        phases.push({
          ruleId: r.id,
          phaseId: cur?.id ?? null,
          anchorEventId: anchor.id,
          sinceAnchor: asDuration(since),
          phaseStartedAt: cur === undefined ? null : asInstant(at(anchor) + cur.from),
          phaseEndsAt: cur === undefined || cur.to === null ? null : asInstant(at(anchor) + cur.to),
        });
        for (const p of r.phases) {
          if (p.alertSeverity === undefined) continue;
          emit(r, {
            key: `${p.id}|${anchor.id}`,
            firedAt: at(anchor) + p.from,
            resolvedAt: p.to === null ? null : at(anchor) + p.to,
            cause: [anchor.id],
            severity: p.alertSeverity,
          });
        }
        break;
      }
    }
  }

  alerts.push(...doseAlerts({ events: evs, watchId, now, acks }));
  alerts.sort(
    (a, b) =>
      RANK[b.severity] - RANK[a.severity] || b.firedAt - a.firedAt || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0),
  );
  return { alerts, phases, needsInput };
}
