import fc from "fast-check";
import { describe, expect, it } from "vitest";
import {
  asInstant, asWatchId, canonicalJson, decodeBundle, encodeBundle, exportBundle, planImport, mergeLogs, compareEvents,
  type Watch,
} from "../src/index.js";
import { arbEvents, fcRuns, TEST_WATCH } from "../testing/index.js";

const watch: Watch = { id: TEST_WATCH, label: "w", createdAt: asInstant(0), isDemo: false };
const make = (events: Parameters<typeof exportBundle>[0]["watches"][number]["events"]) =>
  exportBundle({ app: "a1", watches: [{ watch, events }], exporter: "c0", now: asInstant(9) });

describe("canonicalJson (SK-40)", () => {
  it("sorts keys, drops whitespace, rejects non-finite", () => {
    expect(canonicalJson({ b: 1, a: [true, null, { z: 1, y: "x" }] })).toBe('{"a":[true,null,{"y":"x","z":1}],"b":1}');
    expect(() => canonicalJson(Number.NaN)).toThrow();
  });
});

describe("P-SK-2 bundle round trip (SK-41)", () => {
  it("decode(encode(export(x))) equals x", async () => {
    await fc.assert(
      fc.asyncProperty(arbEvents(["t0", "t1"], 12), async (events) => {
        const b = await make(events);
        const r = await decodeBundle(encodeBundle(b));
        expect(r.ok).toBe(true);
        if (!r.ok) return;
        expect(r.bundle).toEqual(b);
        expect(r.bundle.watches[0]?.events).toEqual([...events].sort(compareEvents));
        const plan = planImport([{ watchId: TEST_WATCH, events }], r.bundle);
        expect(plan.perWatch[0]?.added).toEqual([]);
        expect(mergeLogs(events, r.bundle.watches[0]?.events ?? []).added).toBe(0);
      }),
      { numRuns: fcRuns() },
    );
  });
  it("rejects tampering, bad schema and junk", async () => {
    await fc.assert(
      fc.asyncProperty(arbEvents(["t0"], 6).filter((e) => e.length > 0), fc.nat(), async (events, k) => {
        const text = encodeBundle(await make(events));
        const i = k % text.length;
        const ch = text.charAt(i);
        const mutated = text.slice(0, i) + (ch === "x" ? "y" : "x") + text.slice(i + 1);
        const r = await decodeBundle(mutated);
        expect(r.ok).toBe(false);
      }),
      { numRuns: fcRuns() },
    );
    const good = encodeBundle(await make([]));
    expect(await decodeBundle("nope")).toMatchObject({ ok: false, code: "malformed" });
    expect(await decodeBundle(good.replace('"schema":1', '"schema":2'))).toMatchObject({ ok: false, code: "schema_unsupported" });
    expect(await decodeBundle(good.replace('"exporter":"c0"', '"exporter":"c1"'))).toMatchObject({ ok: false, code: "integrity" });
    expect(asWatchId("w0")).toBe(TEST_WATCH);
  });
});
