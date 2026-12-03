// UI v2 Run C1 (U2-C06): P-U2-8 complete versus incomplete check. The `sign_check` fields `no` and `complete`, the
// legacy rule, `lastCompleteCheck`, and the interim Save (implicit No). Runs follow FC_RUNS (1,000 in test:full).
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import {
  asInstant,
  asWatchId,
  effectiveEvents,
  evaluate,
  loadRules,
  validateEvent,
  type EventData,
  type EventId,
  type VigilEvent,
  type WatchSnapshot,
} from "@vigil/core";
import { fcRuns } from "@vigil/core/testing";
import { RULES } from "../src/data/rules.js";
import { ENABLED_SIGN_ITEM_IDS } from "../src/data/warningSigns.js";
import { criticalWatchAt } from "../src/events/criticalWatch.js";
import { EVENT_TYPES } from "../src/events/eventTypes.js";
import { en } from "../src/i18n/en.js";
import { isCompleteCheck, lastCompleteCheck, signCheckData, type SignAnswer } from "../src/logic/checks.js";
import { buildClinicCard } from "../src/logic/clinicCard.js";
import { todayView } from "../src/logic/today.js";

const numRuns = fcRuns();
const MIN = 60_000;
const T0 = 1_800_000_000_000;
const W = asWatchId("w1");
const IDS = ENABLED_SIGN_ITEM_IDS;
let seq = 0;
const ev = (type: string, at: number, data: EventData = {}): VigilEvent => ({
  id: `c${++seq}` as EventId,
  watchId: W,
  type,
  occurredAt: asInstant(at),
  recordedAt: asInstant(at),
  tzOffsetMin: 0,
  caregiver: "c",
  data,
});
const def = EVENT_TYPES.find((d) => d.type === "sign_check");
if (!def) throw new Error("sign_check missing");
const rules = (() => {
  const r = loadRules(RULES, { catalogKeys: new Set(Object.keys(en)) });
  if (!r.ok) throw new Error(JSON.stringify(r.errors));
  return r.rules;
})();
const snap = (events: VigilEvent[], now: number): WatchSnapshot => ({
  watch: { id: W, label: "p", createdAt: asInstant(0), isDemo: false },
  now: asInstant(now),
  events,
  eval: evaluate({ rules, events, watchId: W, now: asInstant(now), caregiverParams: {} }),
  plans: [],
  lastReceived: [],
});

const arbAnswers = fc.dictionary(fc.constantFrom(...IDS), fc.constantFrom<SignAnswer>("yes", "no", "unsure"));
const arbVia = fc.constantFrom<"save" | "tap">("save", "tap");

describe("P-U2-8 sign_check data", () => {
  it("property: no, unsure and answers minus unsure are disjoint; complete only for Save with every item answered; a tap is never complete", () => {
    fc.assert(
      fc.property(arbAnswers, arbVia, (given, via) => {
        const d = signCheckData(given, IDS, via);
        const yes = d.answers.filter((x) => !d.unsure.includes(x));
        const sets = [d.no, d.unsure, yes];
        const all = sets.flat();
        expect(new Set(all).size).toBe(all.length);
        expect(d.unsure.every((x) => d.answers.includes(x))).toBe(true);
        for (const id of IDS) {
          const want = given[id];
          expect(want === undefined ? !all.includes(id) : sets.filter((s) => s.includes(id)).length === 1).toBe(true);
          if (want === "yes") expect(yes).toContain(id);
          if (want === "no") expect(d.no).toContain(id);
          if (want === "unsure") expect(d.unsure).toContain(id);
        }
        expect(d.complete).toBe(via === "save" && IDS.every((id) => given[id] !== undefined));
        if (via === "tap") expect(d.complete).toBe(false);
        // Every result is valid data for the event type.
        expect(validateEvent(def, { ...d }).ok).toBe(true);
      }),
      { numRuns },
    );
  });

  it("the interim Save (implicit No for every item not flagged) is complete and lists the rest as No", () => {
    const given: Record<string, SignAnswer> = {};
    for (const id of IDS) given[id] = id === "fatigue" ? "yes" : id === "thirst" ? "unsure" : "no";
    const d = signCheckData(given, IDS, "save");
    expect(d.complete).toBe(true);
    expect(d.answers).toEqual(IDS.filter((x) => x === "fatigue" || x === "thirst"));
    expect(d.unsure).toEqual(["thirst"]);
    expect(d.no).toHaveLength(IDS.length - 2);
  });

  it("legacy events (no `complete` field) count as complete only when nothing was flagged", () => {
    expect(isCompleteCheck(ev("sign_check", T0, { answers: [], unsure: [] }))).toBe(true);
    expect(isCompleteCheck(ev("sign_check", T0, { answers: ["fatigue"], unsure: [] }))).toBe(false);
    expect(isCompleteCheck(ev("sign_check", T0, { answers: [], unsure: [], no: [], complete: false }))).toBe(false);
    expect(isCompleteCheck(ev("urine", T0))).toBe(false);
  });

  // A log of checks (new and legacy, complete or not), some voided.
  const arbCheck = fc.record({
    at: fc.nat(48 * 60 * MIN),
    kind: fc.constantFrom("complete", "interrupted", "legacyClean", "legacyFlagged"),
    voided: fc.boolean(),
  });
  const build = (cs: readonly { at: number; kind: string; voided: boolean }[]): VigilEvent[] => {
    const out: VigilEvent[] = [];
    for (const c of cs) {
      const data: EventData =
        c.kind === "complete"
          ? { answers: [], unsure: [], no: [...IDS], complete: true }
          : c.kind === "interrupted"
            ? { answers: ["fatigue"], unsure: [], no: [], complete: false }
            : c.kind === "legacyClean"
              ? { answers: [], unsure: [] }
              : { answers: ["fatigue"], unsure: ["fatigue"] };
      const e = ev("sign_check", T0 + c.at, data);
      out.push(e);
      if (c.voided) out.push(ev("core.void", T0 + c.at + 1, { target: e.id }));
    }
    return out;
  };

  it("property: lastCompleteCheck equals a reference scan over unvoided Complete_Checks", () => {
    fc.assert(
      fc.property(fc.array(arbCheck, { maxLength: 10 }), fc.nat(60 * 60 * MIN), (cs, nowOff) => {
        const log = build(cs);
        const now = asInstant(T0 + nowOff);
        const voided = new Set(log.filter((e) => e.type === "core.void").map((e) => e.data["target"]));
        const ref = log
          .filter((e) => e.type === "sign_check" && !voided.has(e.id) && e.occurredAt <= now)
          .filter((e) => (e.data["complete"] === undefined ? (e.data["answers"] as unknown[]).length === 0 : e.data["complete"] === true))
          .reduce<number | null>((m, e) => (m === null || e.occurredAt >= m ? e.occurredAt : m), null);
        expect(lastCompleteCheck(log, now)?.occurredAt ?? null).toBe(ref);
      }),
      { numRuns },
    );
  });

  it("property: interrupted checks never change the ring or Last check, and always stay in the log and on the clinic card", () => {
    fc.assert(
      fc.property(fc.array(arbCheck, { maxLength: 8 }), fc.nat(48 * 60 * MIN), fc.nat(60 * 60 * MIN), (cs, extraAt, nowOff) => {
        const base = [ev("fever_break", T0), ...build(cs)];
        const now = asInstant(T0 + nowOff);
        const extra = ev("sign_check", Math.min(now, T0 + extraAt), { answers: ["fatigue"], unsure: [], no: [], complete: false });
        const withIt = [...base, extra];
        for (const interval of [30, 60, 240]) {
          const a = todayView({ events: base, now, intervalMin: interval, mode: "day" });
          const b = todayView({ events: withIt, now, intervalMin: interval, mode: "day" });
          expect(b.arc).toBe(a.arc);
          expect(b.lastCompleteCheckAt).toBe(a.lastCompleteCheckAt);
        }
        const wa = criticalWatchAt(base, now, null);
        const wb = criticalWatchAt(withIt, now, null);
        expect(wa.status === "open" && wb.status === "open" && wa.lastCheckAt === wb.lastCheckAt).toBe(true);
        // Log list: the interrupted check is an effective event with its answers and time.
        expect(effectiveEvents(withIt).some((e) => e.id === extra.id && e.data["answers"] !== undefined)).toBe(true);
        // Clinic card: it reads the latest check, complete or not, with its answers and time.
        const later = effectiveEvents(withIt).filter((e) => e.type === "sign_check" && e.occurredAt <= now);
        const latest = later[later.length - 1];
        const card = buildClinicCard(snap(withIt, now));
        if (latest?.id === extra.id) {
          expect(card.lastCheckAt).toBe(extra.occurredAt);
          expect(card.signs).toEqual({ ids: ["fatigue"], unsure: [], at: extra.occurredAt });
        }
      }),
      { numRuns },
    );
  });
});
