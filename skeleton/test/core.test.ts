import fc from "fast-check";
import { describe, expect, it } from "vitest";
import {
  asDuration,
  asEventId,
  asInstant,
  asWatchId,
  compareEvents,
  FakeClock,
  makeTranslator,
  missingKeys,
  type VigilEvent,
} from "../src/index.js";
import { fcRuns } from "../testing/index.js";

const mk = (id: string, occurredAt: number, recordedAt: number): VigilEvent => ({
  id: asEventId(id),
  watchId: asWatchId("w"),
  type: "t0",
  occurredAt: asInstant(occurredAt),
  recordedAt: asInstant(recordedAt),
  tzOffsetMin: 0,
  caregiver: "c",
  data: {},
});

describe("core smoke", () => {
  it("compareEvents is a total order consistent under shuffling (sorting is permutation-stable)", () => {
    const arb = fc.array(
      fc.record({ id: fc.string({ minLength: 1, maxLength: 4 }), o: fc.nat(5), r: fc.nat(5) }),
      { maxLength: 12 },
    );
    fc.assert(
      fc.property(arb, (rows) => {
        const uniq = [...new Map(rows.map((r) => [r.id, r])).values()];
        const evs = uniq.map((r) => mk(r.id, r.o, r.r));
        const a = [...evs].sort(compareEvents).map((e) => e.id);
        const b = [...evs].reverse().sort(compareEvents).map((e) => e.id);
        expect(a).toEqual(b);
      }),
      { numRuns: fcRuns() },
    );
  });

  it("FakeClock advances", () => {
    const c = new FakeClock(asInstant(10));
    c.advance(asDuration(5));
    expect(c.now()).toBe(15);
  });

  it("translator reports missing keys", () => {
    const missing: string[] = [];
    const t = makeTranslator("en", { en: {}, bn: {} }, (k) => missing.push(k));
    expect(t("x")).toBe("x");
    expect(missing).toEqual(["x"]);
    expect(missingKeys({ en: { a: { text: "a", status: "draft" } }, bn: {} })).toEqual([{ lang: "bn", key: "a" }]);
  });
});
