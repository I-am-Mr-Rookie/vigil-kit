// UI v2 Run C1 revised (U2-C05): P-U2-4 timeline scale and P-U2-19 timeline degrades (DV-REVISION 4). Runs follow FC_RUNS.
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { fcRuns } from "@vigil/core/testing";
import { timelinePos, timelineSpan, timelineView } from "../src/logic/today.js";

const numRuns = fcRuns();
const all = (): boolean => true;
// Percentage points. The spec lists 52.3 h as 74.6 (the exact value is 74.65), hence the 0.051 tolerance below.
const pct = (v: number | null): number => (v ?? 0) * 100;

describe("P-U2-4 timeline scale", () => {
  it("examples: e = 31.2 gives S 60, 24 h 40%, 48 h 80%, now 52%; e = 52.3 gives S 64.3, 37.3%, 74.6%, 81.3%", () => {
    const a = timelineView(31.2, all);
    expect(a.span).toBe(60);
    for (const [got, want] of [[pct(a.m24), 40], [pct(a.m48), 80], [pct(a.now), 52]] as const) expect(Math.abs(got - want)).toBeLessThanOrEqual(1e-9);
    const b = timelineView(52.3, all);
    expect(Math.abs(b.span - 64.3)).toBeLessThanOrEqual(0.05);
    expect(Math.abs(pct(b.m24) - 37.3)).toBeLessThanOrEqual(0.051);
    expect(Math.abs(pct(b.m48) - 74.6)).toBeLessThanOrEqual(0.051);
    expect(Math.abs(pct(b.now) - 81.3)).toBeLessThanOrEqual(0.051);
  });

  it("property: S = max(60, e + 12); now is below 1 and never decreases; the 24 h and 48 h marks never move right", () => {
    fc.assert(
      fc.property(fc.double({ min: 0, max: 2000, noNaN: true }), fc.double({ min: 0, max: 2000, noNaN: true }), (x, y) => {
        const [lo, hi] = x <= y ? [x, y] : [y, x];
        const a = timelineView(lo, all);
        const b = timelineView(hi, all);
        expect(a.span).toBe(Math.max(60, lo + 12));
        expect(timelineSpan(lo)).toBe(a.span);
        expect(a.now).toBeCloseTo(timelinePos(lo, a.span), 12);
        expect(a.now).toBeLessThan(1);
        expect(b.now).toBeGreaterThanOrEqual(a.now - 1e-12);
        expect(b.m24 ?? 0).toBeLessThanOrEqual((a.m24 ?? 0) + 1e-12);
        expect(b.m48 ?? 0).toBeLessThanOrEqual((a.m48 ?? 0) + 1e-12);
      }),
      { numRuns },
    );
  });
});

describe("P-U2-19 timeline degrades", () => {
  it("with Q-001 unverified there are no 24 h or 48 h marks, no label line, and the quote is Q-004", () => {
    fc.assert(
      fc.property(fc.double({ min: 0, max: 2000, noNaN: true }), (e) => {
        const v = timelineView(e, (id) => id !== "Q-001");
        expect([v.m24, v.m48, v.label, v.quoteId]).toEqual([null, null, false, "Q-004"]);
        expect(v.now).toBeLessThan(1);
      }),
      { numRuns },
    );
  });
  it("with Q-001 verified the marks, the label line and Q-001 are there", () => {
    const v = timelineView(31.2, all);
    expect([v.m24 !== null, v.m48 !== null, v.label, v.quoteId]).toEqual([true, true, true, "Q-001"]);
  });
});
