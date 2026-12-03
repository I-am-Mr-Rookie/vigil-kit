// UI v2 Run C1 (U2-C03): P-U2-1 ring arc share, P-U2-2 Spark position, P-U2-10 next-check minutes, on the pure
// Today view model. Worked examples from DESIGN-SPEC 5.2 and 12.9 are example tests. Runs follow FC_RUNS.
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { asInstant, asWatchId, type EventData, type EventId, type VigilEvent } from "@vigil/core";
import { fcRuns } from "@vigil/core/testing";
import { INTERVAL_CHOICES_MIN, RING } from "../src/data/constants.js";
import { isCompleteCheck } from "../src/logic/checks.js";
import { arcShare, nextCheckMin, spark, todayView } from "../src/logic/today.js";
import { bn } from "../src/i18n/bn.js";
import { en } from "../src/i18n/en.js";

const numRuns = fcRuns();
const MIN = 60_000;
const T0 = 1_800_000_000_000;
const W = asWatchId("w1");
let seq = 0;
const ev = (type: string, at: number, data: EventData = {}): VigilEvent => ({
  id: `t${++seq}` as EventId,
  watchId: W,
  type,
  occurredAt: asInstant(at),
  recordedAt: asInstant(at),
  tzOffsetMin: 0,
  caregiver: "c",
  data,
});
const complete = (at: number): VigilEvent => ev("sign_check", at, { answers: [], unsure: [], no: ["fatigue"], complete: true });
const interrupted = (at: number): VigilEvent => ev("sign_check", at, { answers: ["fatigue"], unsure: [], no: [], complete: false });

describe("P-U2-1 ring arc share", () => {
  it("examples: interval 60, last check 8:42 pm, now 9:24 pm gives 0.70; due gives 1.0", () => {
    const check = T0;
    expect(arcShare(check, check + 42 * MIN, 60)).toBeCloseTo(0.7, 12);
    expect(arcShare(check, check + 60 * MIN, 60)).toBe(1);
    expect(arcShare(check, check + 300 * MIN, 60)).toBe(1);
    expect(arcShare(check, check, 60)).toBe(0);
    expect(arcShare(check, check + 42 * MIN, null)).toBeNull();
    expect(arcShare(null, check, 60)).toBeNull();
  });

  it("property: equals min(1, minutes / interval), stays in [0, 1], never falls as time passes, is 1 exactly when minutes >= interval", () => {
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 24 * 60 }), fc.nat(3 * 24 * 60 * MIN), fc.nat(3 * 24 * 60 * MIN), (interval, d1, d2) => {
        const [a, b] = d1 <= d2 ? [d1, d2] : [d2, d1];
        const x = arcShare(T0, T0 + a, interval) as number;
        const y = arcShare(T0, T0 + b, interval) as number;
        expect(x).toBeCloseTo(Math.min(1, a / MIN / interval), 12);
        expect(x >= 0 && x <= 1).toBe(true);
        expect(y).toBeGreaterThanOrEqual(x);
        expect(x === 1).toBe(a / MIN >= interval);
      }),
      { numRuns },
    );
  });

  // Histories: a fever break, then complete and interrupted checks at random times; arc measured by a naive scan.
  const history = fc.record({
    breakAt: fc.nat(12 * 60 * MIN),
    checks: fc.array(fc.record({ at: fc.nat(4 * 24 * 60 * MIN), done: fc.boolean() }), { maxLength: 8 }),
    after: fc.nat(4 * 24 * 60 * MIN),
    interval: fc.constantFrom(...INTERVAL_CHOICES_MIN),
  });

  it("property: the view's arc measures from the latest Complete_Check since the watch opened, else the watch start; null with no interval or no watch", () => {
    fc.assert(
      fc.property(history, ({ breakAt, checks, after, interval }) => {
        const brk = ev("fever_break", T0 + breakAt);
        const log = [brk, ...checks.map((c) => (c.done ? complete(T0 + c.at) : interrupted(T0 + c.at)))];
        const now = asInstant(T0 + breakAt + after);
        const ref = log
          .filter((e) => e.type === "sign_check" && isCompleteCheck(e) && e.occurredAt <= now && e.occurredAt >= brk.occurredAt)
          .reduce<number>((m, e) => Math.max(m, e.occurredAt), brk.occurredAt);
        const v = todayView({ events: log, now, intervalMin: interval, mode: "day" });
        expect(v.measureFrom).toBe(ref);
        expect(v.arc).toBeCloseTo(Math.min(1, (now - ref) / MIN / interval), 12);
        expect(todayView({ events: log, now, intervalMin: null, mode: "day" }).arc).toBeNull();
        expect(todayView({ events: log.slice(1), now, intervalMin: interval, mode: "day" }).arc).toBeNull();
      }),
      { numRuns },
    );
  });

  it("property: an interrupted check later than the last Complete_Check does not change the arc", () => {
    fc.assert(
      fc.property(history, fc.nat(24 * 60 * MIN), ({ breakAt, checks, after, interval }, extra) => {
        const log = [ev("fever_break", T0 + breakAt), ...checks.map((c) => (c.done ? complete(T0 + c.at) : interrupted(T0 + c.at)))];
        const now = asInstant(T0 + breakAt + after);
        const before = todayView({ events: log, now, intervalMin: interval, mode: "day" });
        const later = interrupted(Math.min(now, (before.measureFrom ?? now) + extra));
        const withIt = todayView({ events: [...log, later], now, intervalMin: interval, mode: "day" });
        expect(withIt.arc).toBe(before.arc);
        expect(withIt.lastCompleteCheckAt).toBe(before.lastCompleteCheckAt);
      }),
      { numRuns },
    );
  });
});

describe("P-U2-2 Spark position", () => {
  it("example (DV revision R2): arc 0.70 gives (16.3, 127.2) on the circle r88 around (100, 100)", () => {
    const p = spark(0.7, "day");
    expect(Math.abs((p?.x ?? 0) - 16.3)).toBeLessThanOrEqual(0.1);
    expect(Math.abs((p?.y ?? 0) - 127.2)).toBeLessThanOrEqual(0.1);
  });
  it("property: always on the circle r88 around (100, 100); none at night or with no arc", () => {
    fc.assert(
      fc.property(fc.double({ min: 0, max: 1, noNaN: true }), (a) => {
        const p = spark(a, "day");
        expect(p).not.toBeNull();
        expect(Math.abs(Math.hypot((p?.x ?? 0) - RING.cx, (p?.y ?? 0) - RING.cy) - RING.r)).toBeLessThanOrEqual(1e-9);
        expect(spark(a, "night")).toBeNull();
      }),
      { numRuns },
    );
    expect(spark(null, "day")).toBeNull();
  });
});

describe("P-U2-10 next-check minutes", () => {
  it("example: interval 60, 42 min since the check gives 18; at 60 min it is 0 (due)", () => {
    expect(nextCheckMin(T0, T0 + 42 * MIN, 60)).toBe(18);
    expect(nextCheckMin(T0, T0 + 60 * MIN, 60)).toBe(0);
    expect(nextCheckMin(T0, T0 + 42 * MIN, null)).toBeNull();
  });
  it("property: max(0, ceil(interval - minutes)); the card is due exactly when it is 0, which is exactly when the arc is full", () => {
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 24 * 60 }), fc.nat(3 * 24 * 60 * MIN), (interval, d) => {
        const n = nextCheckMin(T0, T0 + d, interval) as number;
        expect(n).toBe(Math.max(0, Math.ceil(interval - d / MIN)));
        expect(n === 0).toBe(arcShare(T0, T0 + d, interval) === 1);
        const v = todayView({ events: [ev("fever_break", T0)], now: asInstant(T0 + d), intervalMin: interval, mode: "night" });
        expect(v.nextCheckMin).toBe(n);
        expect(v.phase === "due").toBe(n === 0);
        expect(v.bati).toBe(n === 0 ? "holding" : "lit");
      }),
      { numRuns },
    );
  });
});

describe("ring states (DESIGN-SPEC 5.2)", () => {
  it("before the watch: track only, no arc, no glow, no Spark; Bati dozing", () => {
    const v = todayView({ events: [], now: asInstant(T0), intervalMin: 60, mode: "day" });
    expect([v.phase, v.arc, v.glow, v.spark, v.bati]).toEqual(["before", null, false, null, "dozing"]);
  });
  it("watch open with no interval: glow, no arc, no Spark", () => {
    const v = todayView({ events: [ev("fever_break", T0)], now: asInstant(T0 + 5 * MIN), intervalMin: null, mode: "day" });
    expect([v.phase, v.arc, v.glow, v.spark, v.bati]).toEqual(["open-no-interval", null, true, null, "lit"]);
  });
  it("interval chips keep INTERVAL_CHOICES_MIN", () => {
    expect([...INTERVAL_CHOICES_MIN]).toEqual([30, 60, 120, 180, 240]);
  });
});

describe("new copy (U2-R59, R15.3)", () => {
  const KEYS = ["dv.check.complete", "dv.watch.chooseInterval", "dv.today.nextCheck", "dv.today.lastCheckLine", "dv.today.everyLine", "dv.ring.label", "dv.today.since", "dv.today.checkNow", "dv.today.nextShort", "dv.today.lastShort", "dv.today.draft"];
  const NEVER = /\b(safe|safely|normal|well|fine|all clear|recovered|likely|unlikely|risk|score|diagnos\w*)\b/i;
  it("each key is in English and in Bangla as a DRAFT; no forbidden word, em dash or lost character", () => {
    for (const k of KEYS) {
      expect(en[k]?.text, k).toBeTruthy();
      expect(bn[k]?.status, k).toBe("draft");
      expect(en[k]?.text, k).not.toMatch(NEVER);
      for (const s of [en[k]?.text ?? "", bn[k]?.text ?? ""]) expect(s, k).not.toMatch(/\u2014|\uFFFD|\?{2,}/);
      expect(bn[k]?.text, k).not.toContain("\u09A8\u09BF\u09B0\u09BE\u09AA\u09A6");
    }
  });
});
