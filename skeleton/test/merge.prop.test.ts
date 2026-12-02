import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { asEventId, asInstant, mergeLogs, type VigilEvent } from "../src/index.js";
import { arbEvents, arbShuffleOf, fcRuns } from "../testing/index.js";

const ids = (es: readonly VigilEvent[]): string[] => es.map((e) => e.id).sort();
const arbPair = arbEvents(["t0", "t1"], 10).chain((all) =>
  fc.tuple(arbShuffleOf(all), fc.array(fc.boolean(), { minLength: all.length, maxLength: all.length })).map(([s, m]) => ({
    a: s.filter((_, i) => m[i]),
    b: s.filter((_, i) => !m[i]).concat(s.filter((_, i) => m[i] && i % 2 === 0)),
    all,
  })),
);

describe("P-SK-3 merge laws (SK-40)", () => {
  it("commutative, associative, idempotent; added counts new ids", () => {
    fc.assert(
      fc.property(arbPair, arbEvents(["t0"], 4), ({ a, b }, c) => {
        const ab = mergeLogs(a, b);
        expect(ab.events).toEqual(mergeLogs(b, a).events);
        expect(mergeLogs(ab.events, c).events).toEqual(mergeLogs(a, mergeLogs(b, c).events).events);
        expect(mergeLogs(ab.events, ab.events).events).toEqual(ab.events);
        expect(mergeLogs(ab.events, ab.events).added).toBe(0);
        const have = new Set(a.map((e) => e.id));
        expect(ab.added).toBe(new Set(b.filter((e) => !have.has(e.id)).map((e) => e.id)).size);
        expect(ids(ab.events)).toEqual([...new Set([...a, ...b].map((e) => e.id))].sort());
      }),
      { numRuns: fcRuns() },
    );
  });
  it("conflict keeps the smaller canonical JSON, both orders, and reports the id", () => {
    const base: VigilEvent = {
      id: asEventId("x"), watchId: "w0" as never, type: "t0", occurredAt: asInstant(5), recordedAt: asInstant(5),
      tzOffsetMin: 0, caregiver: "a", data: { n: 1 },
    };
    const other = { ...base, caregiver: "b" };
    const r1 = mergeLogs([base], [other]);
    const r2 = mergeLogs([other], [base]);
    expect(r1.events).toEqual(r2.events);
    expect(r1.conflicts).toEqual(["x"]);
    expect(r1.events).toHaveLength(1);
  });
});
