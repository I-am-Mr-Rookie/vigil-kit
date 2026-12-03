import { asInstant, createVigil, FakeClock, memoryStore, MS_PER_MINUTE, seededIdSource, type WatchSnapshot } from "@vigil/core";
import { fcRuns } from "@vigil/core/testing";
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { config } from "../src/config.js";
import { dayBins } from "../src/domain/bins.js";
import { lastFeed } from "../src/domain/feed.js";
import { handoffLines } from "../src/domain/handoffLines.js";
import { ghostPresence } from "../src/domain/ghost.js";

// Types the apps log without a sheet. Each op is [type, minutes before now, undo it?].
const TYPES = ["wh.feed_left", "wh.feed_right", "wh.diaper_wet", "wh.diaper_dirty", "wh.sleep_start", "wh.sleep_end", "wh.cry_start", "wh.cry_end"] as const;
const NOW = Date.UTC(2026, 11, 3, 0, 0, 0);
const op = fc.tuple(fc.constantFrom(...TYPES), fc.integer({ min: 1, max: 7 * 24 * 60 }), fc.boolean());

/** Logs every op, undoes the flagged ones, and returns the snapshot plus the kept ops. */
async function run(ops: ReadonlyArray<readonly [string, number, boolean]>): Promise<{ s: WatchSnapshot; vigil: Awaited<ReturnType<typeof createVigil>>; kept: Array<readonly [string, number]> }> {
  const clock = new FakeClock(asInstant(NOW), 0);
  const vigil = await createVigil({ config, store: memoryStore(), clock, ids: seededIdSource("v") });
  const w = await vigil.createWatch("w");
  const kept: Array<readonly [string, number]> = [];
  for (const [type, ago, undo] of ops) {
    const r = await vigil.log({ watchId: w.id, type, occurredAt: asInstant(NOW - ago * MS_PER_MINUTE), data: {} });
    if (!r.ok) throw new Error(JSON.stringify(r.error));
    if (undo) expect((await vigil.undo(r.value.id)).ok).toBe(true);
    else kept.push([type, ago]);
  }
  return { s: await vigil.snapshot(w.id), vigil, kept };
}

describe("voided events never count (P-SK-10 at the app level)", () => {
  it("bins, last feed, ghost input and handoff lines equal a model that never saw the voided events", async () => {
    await fc.assert(
      fc.asyncProperty(fc.array(op, { maxLength: 25 }), async (ops) => {
        const a = await run(ops);
        const b = await run(ops.filter((o) => !o[2]).map(([t, m]) => [t, m, false] as const));
        expect(a.kept).toEqual(b.kept);
        const strip = (s: WatchSnapshot): unknown => s.events.map((e) => [e.type, e.occurredAt]);
        expect(strip(a.s)).toEqual(strip(b.s));
        expect(a.s.events.some((e) => e.type === "core.void")).toBe(false);
        expect(dayBins(a.s.events, a.s.now)).toEqual(dayBins(b.s.events, b.s.now));
        expect(lastFeed(a.s.events)?.occurredAt).toEqual(lastFeed(b.s.events)?.occurredAt);
        const g = (s: WatchSnapshot): unknown => {
          const f = lastFeed(s.events);
          return ghostPresence(f === null ? null : s.now - f.occurredAt);
        };
        expect(g(a.s)).toEqual(g(b.s));
        const fmt = { absolute: (n: number) => String(n) } as never;
        const t = ((k: string) => k) as never;
        expect(handoffLines(a.s, fmt, t, 0)).toEqual(handoffLines(b.s, fmt, t, 0));
        expect(a.s.eval.alerts).toEqual(b.s.eval.alerts);
      }),
      { numRuns: fcRuns() },
    );
  });
});
