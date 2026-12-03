// UI v2 Run C (U2-C08): P-U2-9. Nothing changes colour at 24 h or 48 h, and the watch shows open while an unvoided
// Fever_Break exists, at any elapsed time. Checked on the pure Today view model and, as a static guard, on today.tsx.
// Runs follow FC_RUNS (1,000 in the full suite).
import fs from "node:fs";
import path from "node:path";
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { asInstant, asWatchId, type EventData, type EventId, type VigilEvent } from "@vigil/core";
import { fcRuns } from "@vigil/core/testing";
import { INTERVAL_CHOICES_MIN } from "../src/data/constants.js";
import { criticalWatchAt } from "../src/events/criticalWatch.js";
import { todayView } from "../src/logic/today.js";

const numRuns = fcRuns();
let cases = 0; // counts generated cases, so a run that silently used fewer than FC_RUNS fails
const MIN = 60_000;
const HOUR = 60 * MIN;
const T0 = 1_800_000_000_000;
const W = asWatchId("w1");
let seq = 0;
const ev = (type: string, at: number, data: EventData = {}): VigilEvent => ({
  id: `p9-${++seq}` as EventId,
  watchId: W,
  type,
  occurredAt: asInstant(at),
  recordedAt: asInstant(at),
  tzOffsetMin: 0,
  caregiver: "c",
  data,
});

describe("P-U2-9 the watch stays open while an unvoided Fever_Break exists", () => {
  const history = fc.record({
    breaks: fc.array(fc.record({ at: fc.nat(6 * HOUR), voided: fc.boolean() }), { maxLength: 4 }),
    noise: fc.array(fc.record({ type: fc.constantFrom("urine", "vomit", "temperature", "sign_check"), at: fc.nat(10 * 24 * HOUR) }), { maxLength: 8 }),
    after: fc.nat(10 * 24 * HOUR),
    interval: fc.option(fc.constantFrom(...INTERVAL_CHOICES_MIN), { nil: null }),
  });

  it("property: open exactly while some Fever_Break is not voided, at any elapsed time (past 48 h too); time never closes it", () => {
    cases = 0;
    fc.assert(
      fc.property(history, ({ breaks, noise, after, interval }) => {
        cases++;
        const bs = breaks.map((b) => ev("fever_break", T0 + b.at));
        const log: VigilEvent[] = [
          ...bs,
          ...noise.map((n) => ev(n.type, T0 + n.at, n.type === "sign_check" ? { answers: [], unsure: [], no: [], complete: false } : {})),
          ...bs.flatMap((b, i) => (breaks[i]?.voided ? [ev("core.void", b.occurredAt + 1, { target: b.id })] : [])),
        ];
        const now = asInstant(T0 + 6 * HOUR + after);
        const anyOpen = breaks.some((b) => !b.voided);
        const v = todayView({ events: log, now, intervalMin: interval, mode: "day" });
        expect(v.phase !== "before").toBe(anyOpen);
        expect(criticalWatchAt(log, now, null).status === "open").toBe(anyOpen);
        if (anyOpen) {
          expect(v.elapsedMs).not.toBeNull();
          expect(v.glow).toBe(true);
          // Later time never closes it, however far past 48 h.
          expect(todayView({ events: log, now: asInstant(now + 30 * 24 * HOUR), intervalMin: interval, mode: "day" }).phase).not.toBe("before");
        }
      }),
      { numRuns },
    );
    expect(cases).toBe(numRuns);
  });

  it("example: a watch at 52 h 20 m is open; voiding its only Fever_Break closes it", () => {
    const b = ev("fever_break", T0);
    const now = asInstant(T0 + 52 * HOUR + 20 * MIN);
    expect(todayView({ events: [b], now, intervalMin: 60, mode: "night" }).phase).not.toBe("before");
    expect(todayView({ events: [b, ev("core.void", T0 + HOUR, { target: b.id })], now, intervalMin: 60, mode: "night" }).phase).toBe("before");
  });
});

describe("P-U2-9 nothing the view draws with changes at 24 h or 48 h", () => {
  // Same check state, always after the break (last complete check d minutes before now), different elapsed time: only the elapsed numbers may differ.
  const drawn = (v: ReturnType<typeof todayView>) => ({ phase: v.phase, arc: v.arc, spark: v.spark, glow: v.glow, bati: v.bati, next: v.nextCheckMin, interval: v.intervalMin });
  it("property: elapsed below 24 h, between, and past 48 h give the same phase, arc, Spark, glow and Bati", () => {
    cases = 0;
    fc.assert(
      fc.property(
        fc.constantFrom(...INTERVAL_CHOICES_MIN),
        fc.integer({ min: 0, max: 59 }),
        fc.double({ min: 1, max: 23.9, noNaN: true }),
        fc.double({ min: 24, max: 47.9, noNaN: true }),
        fc.double({ min: 48, max: 240, noNaN: true }),
        fc.constantFrom("day" as const, "night" as const),
        (interval, sinceCheckMin, e1, e2, e3, mode) => {
          cases++;
          const views = [e1, e2, e3].map((e) => {
            const now = T0 + Math.round(e * HOUR) + 100 * HOUR;
            const check = ev("sign_check", now - sinceCheckMin * MIN, { answers: [], unsure: [], no: ["a"], complete: true });
            return todayView({ events: [ev("fever_break", now - Math.round(e * HOUR)), check], now: asInstant(now), intervalMin: interval, mode });
          });
          const [a, b, c] = views.map(drawn);
          expect(b).toEqual(a);
          expect(c).toEqual(a);
        },
      ),
      { numRuns },
    );
    expect(cases).toBe(numRuns);
  });

  it("static: today.tsx never ties a computed class, style, fill or stroke to a 24 h or 48 h comparison", () => {
    const src = fs.readFileSync(path.resolve(import.meta.dirname, "../src/screens/today.tsx"), "utf8");
    for (const line of src.split("\n")) {
      if (!/\b(24|48)\s*\*\s*MS_PER_HOUR\b|\bh24\b|\bh48\b/.test(line)) continue;
      expect(line, line).not.toMatch(/class=\{|style=|fill=|stroke=|data-state=|--dv-/);
    }
  });
});
