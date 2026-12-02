// Reference model for the rule engine (P-SK-5): deliberately simple and slow. Nested loops, no shared helpers with the engine.
// It restates the episode semantics of design 3.4 from scratch and returns only id, state, firedAt, resolvedAt.
import type { Instant, VigilEvent, WatchId } from "../src/model/types.js";
import type { CaregiverParams, LoadedRules, RuleSpec } from "../src/rules/types.js";
import { MS_PER_MINUTE } from "../src/constants.js";

export interface RefAlert {
  readonly id: string;
  readonly state: "open" | "acknowledged" | "resolved";
  readonly firedAt: number;
  readonly resolvedAt: number | null;
}

type Sel = { type: string; where?: ReadonlyArray<{ field: string; equals: unknown }> };

const same = (a: unknown, b: unknown): boolean => JSON.stringify(a ?? null) === JSON.stringify(b);

function selects(e: VigilEvent, s: Sel): boolean {
  if (e.type !== s.type) return false;
  for (const w of s.where ?? []) if (!same(e.data[w.field], w.equals)) return false;
  return true;
}

export function referenceEvaluate(input: {
  rules: LoadedRules;
  events: readonly VigilEvent[];
  watchId: WatchId;
  now: Instant;
  caregiverParams: CaregiverParams;
}): RefAlert[] {
  const now = input.now as number;
  const mine = input.events.filter((e) => e.watchId === input.watchId);
  // Effective events: drop voids and their targets (loop, no set).
  const live = mine
    .filter((e) => e.type !== "core.void" && !mine.some((v) => v.type === "core.void" && v.data["target"] === e.id))
    .sort((a, b) => a.occurredAt - b.occurredAt || a.recordedAt - b.recordedAt || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  const at = (e: VigilEvent): number => (e.occurredAt > now ? now : e.occurredAt);
  const out: RefAlert[] = [];

  const push = (r: RuleSpec, key: string, firedAt: number, resolvedAt: number | null): void => {
    if (firedAt > now) return;
    const id = `${r.id}|${input.watchId}|${key}`;
    const done = resolvedAt !== null && resolvedAt <= now;
    const acked = live.some((e) => e.type === "core.ack" && e.data["alertId"] === id);
    out.push({
      id,
      state: done ? "resolved" : acked ? "acknowledged" : "open",
      firedAt,
      resolvedAt: done ? resolvedAt : null,
    });
  };

  const param = (p: { kind: "fixed"; value: number } | { kind: "caregiver"; key: string }): number | null => {
    if (p.kind === "fixed") return p.value;
    const v = input.caregiverParams[p.key];
    return v === undefined || !Number.isFinite(v) || v < 0 ? null : v * MS_PER_MINUTE;
  };

  for (const r of input.rules.all) {
    if (!r.enabled) continue;
    if (r.kind === "elapsed") {
      const after = param(r.after);
      if (after === null) continue;
      const sels: Sel[] = "type" in r.event ? [r.event] : [...r.event];
      const q = live.filter((e) => sels.some((s) => selects(e, s)));
      for (let i = 0; i < q.length; i++) {
        const e = q[i] as VigilEvent;
        const fired = at(e) + after;
        let res: number | null = null;
        for (let j = 0; j < q.length; j++) if (j === i + 1) res = at(q[j] as VigilEvent);
        if (res === null || res > fired) push(r, e.id, fired, res);
      }
    } else if (r.kind === "interval") {
      const gap = param(r.minGap);
      if (gap === null) continue;
      const q = live.filter((e) => selects(e, r.event));
      for (let i = 1; i < q.length; i++) {
        const e = q[i] as VigilEvent;
        const p = q[i - 1] as VigilEvent;
        if (at(e) - at(p) < gap) push(r, e.id, at(e), null);
      }
    } else if (r.kind === "count") {
      const ats = live.filter((e) => selects(e, r.event)).map(at);
      if (ats.length === 0) continue;
      const holds = (t: number): boolean => {
        let c = 0;
        for (const a of ats) if (a > t - r.window && a <= t) c++;
        return r.op === "gte" ? c >= r.n : c <= r.n;
      };
      const probes: number[] = [];
      for (const a of ats) for (const t of [a, a + r.window]) if (t <= now && !probes.includes(t)) probes.push(t);
      probes.sort((x, y) => x - y);
      for (let i = 0; i < probes.length; i++) {
        const t = probes[i] as number;
        if (!holds(t) || (i > 0 && holds(probes[i - 1] as number))) continue;
        let res: number | null = null;
        for (let j = i + 1; j < probes.length && res === null; j++) if (!holds(probes[j] as number)) res = probes[j] as number;
        push(r, String(t), t, res);
      }
    } else if (r.kind === "threshold" || r.kind === "checklist") {
      const q = live.filter((e) => selects(e, r.event) && (r.kind !== "threshold" || typeof e.data[r.field] === "number"));
      const meets = (e: VigilEvent): boolean => {
        if (r.kind === "threshold") {
          const v = e.data[r.field] as number;
          return r.op === "gte" ? v >= r.value : r.op === "lte" ? v <= r.value : v === r.value;
        }
        const raw = e.data[r.field ?? "answers"];
        let hits = 0;
        for (const id of r.itemIds) {
          let hit = false;
          if ((r.answers ?? "bool") === "bool") hit = Array.isArray(raw) && raw.some((x) => x === id);
          else if (typeof raw === "object" && raw !== null && !Array.isArray(raw)) {
            const a = (raw as Record<string, unknown>)[id];
            hit = (a === "yes" || a === "unsure") && (r.match ?? ["yes"]).some((m) => m === a);
          }
          if (hit) hits++;
        }
        return r.op === "any" ? hits > 0 : r.itemIds.length > 0 && hits === r.itemIds.length;
      };
      for (let i = 0; i < q.length; i++) {
        const e = q[i] as VigilEvent;
        if (!meets(e) || (i > 0 && meets(q[i - 1] as VigilEvent))) continue;
        let res: number | null = null;
        for (let j = i + 1; j < q.length && res === null; j++) if (!meets(q[j] as VigilEvent)) res = at(q[j] as VigilEvent);
        push(r, e.id, at(e), res);
      }
    } else {
      const anchors = live.filter((e) => selects(e, r.anchor));
      const a = anchors[anchors.length - 1];
      if (a === undefined) continue;
      for (const p of r.phases) {
        if (p.alertSeverity === undefined) continue;
        push(r, `${p.id}|${a.id}`, at(a) + p.from, p.to === null ? null : at(a) + p.to);
      }
    }
  }
  return out.sort((x, y) => (x.id < y.id ? -1 : x.id > y.id ? 1 : 0));
}

/** Brute-force dose check (P-SK-7): is a dose at `t` allowed, given dose times, a gap and a max per 24 h (all in ms / count)? */
export function referenceDoseAllowed(doses: readonly number[], t: number, gap: number, max: number, windowMs: number): boolean {
  for (const d of doses) if (Math.abs(t - d) < gap) return false;
  const all = [...doses, t];
  for (const s of all) {
    if (s < t || s >= t + windowMs) continue;
    let c = 0;
    for (const x of all) if (x > s - windowMs && x <= s) c++;
    if (c > max) return false;
  }
  return true;
}
