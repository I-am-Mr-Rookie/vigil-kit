import { asEventId, asInstant, asWatchId, MS_PER_HOUR, MS_PER_MINUTE, type VigilEvent } from "@vigil/core";
import { fcRuns } from "@vigil/core/testing";
import fc from "fast-check";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ageBand, ageDays, birthDateOf } from "../src/domain/ageBand.js";
import { dayBins } from "../src/domain/bins.js";

const ev = (n: number, type: string, atMin: number, data: VigilEvent["data"] = {}): VigilEvent => ({
  id: asEventId(`e${String(n)}`),
  watchId: asWatchId("w"),
  type,
  occurredAt: asInstant(atMin * MS_PER_MINUTE),
  recordedAt: asInstant(atMin * MS_PER_MINUTE),
  tzOffsetMin: 0,
  caregiver: "",
  data,
});

const NOW_MIN = 7 * 24 * 60;
const NOW = NOW_MIN * MS_PER_MINUTE;

/** Reference model: walk every minute, keep an "open" flag by replaying events up to that minute. */
function reference(events: readonly VigilEvent[], start: string, end: string): number[] {
  const sorted = events.slice().sort((a, b) => a.occurredAt - b.occurredAt);
  const bins = new Array<number>(7).fill(0);
  let open = false;
  let k = 0;
  for (let m = 0; m < NOW_MIN; m++) {
    while (k < sorted.length && (sorted[k]?.occurredAt ?? Infinity) <= m * MS_PER_MINUTE) {
      const e = sorted[k];
      if (e?.type === start) open = true;
      else if (e?.type === end) open = false;
      k++;
    }
    if (open) {
      const i = Math.min(6, Math.floor((NOW_MIN - 1 - m) / (24 * 60)));
      bins[i] = (bins[i] ?? 0) + 1;
    }
  }
  return bins;
}

describe("P-WH-5 day bins", () => {
  const arb = fc.array(
    fc.record({ t: fc.constantFrom("wh.sleep_start", "wh.sleep_end", "wh.cry_start", "wh.cry_end", "wh.diaper_wet"), at: fc.integer({ min: 0, max: NOW_MIN - 1 }) }),
    { maxLength: 30 },
  );
  it("sleep and crying minutes match the minute-by-minute reference", () => {
    fc.assert(
      fc.property(arb, (rows) => {
        const events = rows.map((r, i) => ev(i, r.t, r.at));
        const got = dayBins(events, NOW);
        expect(got.map((b) => b.sleepMin)).toEqual(reference(events.filter((e) => e.type.startsWith("wh.sleep")), "wh.sleep_start", "wh.sleep_end"));
        expect(got.map((b) => b.cryMin)).toEqual(reference(events.filter((e) => e.type.startsWith("wh.cry")), "wh.cry_start", "wh.cry_end"));
      }),
      { numRuns: fcRuns() },
    );
  });
  it("counts each crying start in exactly one bin and never exceeds a day", () => {
    fc.assert(
      fc.property(arb, (rows) => {
        const events = rows.map((r, i) => ev(i, r.t, r.at));
        const got = dayBins(events, NOW);
        expect(got.reduce((n, b) => n + b.cryCount, 0)).toBe(events.filter((e) => e.type === "wh.cry_start").length);
        for (const b of got) expect(b.sleepMin).toBeLessThanOrEqual(24 * 60);
      }),
      { numRuns: fcRuns() },
    );
  });
});

describe("P-WH-5 archived counterexample (seed -1302283137)", () => {
  it("a crying start exactly 7 days before now is counted in the oldest bin", () => {
    const file = new URL("./regressions/wh-bins-cry-start-at-window-edge.json", import.meta.url);
    const { counterexample } = JSON.parse(readFileSync(file, "utf8")) as { counterexample: Array<{ t: string; at: number }> };
    const events = counterexample.map((r, i) => ev(i, r.t, r.at));
    expect(dayBins(events, NOW).map((b) => b.cryCount)).toEqual([0, 0, 0, 0, 0, 0, 1]);
    expect(dayBins([ev(1, "wh.cry_start", NOW_MIN)], NOW)[0]?.cryCount).toBe(1);
  });
});

describe("P-WH-8 age band from a birth date", () => {
  const day = (y: number, m: number, d: number): number => Date.UTC(y, m - 1, d, 12);
  const b = { y: 2026, m: 9, d: 3 };
  it("is under 3 months until the same day three months later", () => {
    expect(ageBand(b, day(2026, 12, 2), 0)).toBe("under3m");
    expect(ageBand(b, day(2026, 12, 3), 0)).toBe("not_under3m");
  });
  it("clamps to the last day of a short month", () => {
    const c = { y: 2026, m: 11, d: 30 };
    expect(ageBand(c, day(2027, 2, 27), 0)).toBe("under3m");
    expect(ageBand(c, day(2027, 2, 28), 0)).toBe("not_under3m");
  });
  it("gives no band for no date or a future date", () => {
    expect(ageBand(null, day(2026, 12, 3), 0)).toBeNull();
    expect(ageBand({ y: 2027, m: 1, d: 1 }, day(2026, 12, 3), 0)).toBeNull();
  });
  it("age in days is never negative for a past date and grows with time", () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 400 }), fc.integer({ min: 0, max: 400 }), (a, extra) => {
        const base = day(2026, 12, 3);
        const born = new Date(base - a * 24 * MS_PER_HOUR);
        const bd = { y: born.getUTCFullYear(), m: born.getUTCMonth() + 1, d: born.getUTCDate() };
        expect(ageDays(bd, base, 0)).toBe(a);
        expect(ageDays(bd, base + extra * 24 * MS_PER_HOUR, 0)).toBe(a + extra);
      }),
      { numRuns: fcRuns() },
    );
  });
  it("reads the latest profile and rejects impossible dates", () => {
    expect(birthDateOf([ev(1, "wh.profile", 1, { birthY: 2026, birthM: 2, birthD: 30 })])).toBeNull();
    const two = [ev(1, "wh.profile", 1, { birthY: 2026, birthM: 9, birthD: 3 }), ev(2, "wh.profile", 2, { birthY: 2026, birthM: 9, birthD: 4 })];
    expect(birthDateOf(two)).toEqual({ y: 2026, m: 9, d: 4 });
  });
});
