// fast-check arbitraries for property tests. Neutral data only: types "t0".."tN", no app vocabulary.
// Times stay inside a bounded span so shrinking is fast, with heavy tails near round boundaries so edges are hit.
import fc from "fast-check";
import { MS_PER_HOUR, MS_PER_MINUTE } from "../src/constants.js";
import {
  asDuration,
  asEventId,
  asInstant,
  asWatchId,
  type Duration,
  type EventData,
  type Instant,
  type VigilEvent,
  type WatchId,
} from "../src/model/types.js";
import type { MedicinePlanData } from "../src/dose/guard.js";
import type { RuleSpec, Severity } from "../src/rules/types.js";
import { VOID_TARGET_FIELD } from "../src/internal.js";

/** Generic bounded test span in ms (not a clinical value), so shrinking stays fast. */
const SPAN_MS = 60 * 24 * MS_PER_HOUR;
export const TEST_WATCH: WatchId = asWatchId("w0");

/** An instant within the bounded test span (SPAN_MS); often a round minute or hour, and often equal to a neighbour (ties). */
export const arbInstant: fc.Arbitrary<Instant> = fc
  .oneof(
    { weight: 3, arbitrary: fc.integer({ min: 0, max: SPAN_MS }) },
    { weight: 3, arbitrary: fc.integer({ min: 0, max: SPAN_MS / MS_PER_MINUTE }).map((m) => m * MS_PER_MINUTE) },
    { weight: 2, arbitrary: fc.integer({ min: 0, max: SPAN_MS / MS_PER_HOUR }).map((h) => h * MS_PER_HOUR) },
    { weight: 1, arbitrary: fc.constantFrom(0, 1, MS_PER_MINUTE, MS_PER_HOUR) },
  )
  .map(asInstant);

/** A duration with a heavy tail around round values (exact minute, hour, and one ms either side). */
export const arbDuration: fc.Arbitrary<Duration> = fc
  .oneof(
    fc.integer({ min: 0, max: 48 * MS_PER_HOUR }),
    fc.integer({ min: 1, max: 48 }).map((h) => h * MS_PER_HOUR),
    fc.integer({ min: 1, max: 600 }).map((m) => m * MS_PER_MINUTE),
    fc.tuple(fc.integer({ min: 1, max: 48 }), fc.constantFrom(-1, 0, 1)).map(([h, d]) => h * MS_PER_HOUR + d),
  )
  .map(asDuration);

export const arbTypeIds = (n: number): readonly string[] => Array.from({ length: n }, (_, i) => `t${String(i)}`);

const arbData: fc.Arbitrary<EventData> = fc.record(
  { n: fc.integer({ min: 0, max: 9 }), k: fc.constantFrom("a", "b") },
  { requiredKeys: [] },
);

/** Unique ids; `where` data from {n, k}; ties on occurredAt are common. Voids only via `arbVoids`. */
export function arbEvents(typeIds: readonly string[], maxN: number): fc.Arbitrary<VigilEvent[]> {
  const one = fc.record({
    type: fc.constantFrom(...typeIds),
    occurredAt: arbInstant,
    lag: fc.constantFrom(0, 0, MS_PER_MINUTE, MS_PER_HOUR),
    tz: fc.integer({ min: -720, max: 840 }),
    caregiver: fc.constantFrom("c0", "c1", "c2"),
    data: arbData,
  });
  return fc.array(one, { maxLength: maxN }).map((rows) =>
    rows.map(
      (r, i): VigilEvent => ({
        id: asEventId(`e${String(i)}`),
        watchId: TEST_WATCH,
        type: r.type,
        occurredAt: r.occurredAt,
        recordedAt: asInstant(r.occurredAt + r.lag),
        tzOffsetMin: r.tz,
        caregiver: r.caregiver,
        data: r.data,
      }),
    ),
  );
}

/** Void events for a random subset of `events` (earlier, later, and unknown targets all occur). */
export function arbVoids(events: readonly VigilEvent[]): fc.Arbitrary<VigilEvent[]> {
  const targets = [...events.map((e) => e.id as string), "missing"];
  return fc.array(fc.constantFrom(...targets), { maxLength: events.length + 1 }).map((ids) =>
    [...new Set(ids)].map(
      (t, i): VigilEvent => ({
        id: asEventId(`v${String(i)}`),
        watchId: TEST_WATCH,
        type: "core.void",
        occurredAt: asInstant(0),
        recordedAt: asInstant(i),
        tzOffsetMin: 0,
        caregiver: "c0",
        data: { [VOID_TARGET_FIELD]: t },
      }),
    ),
  );
}

export function arbShuffleOf<T>(items: readonly T[]): fc.Arbitrary<T[]> {
  return fc.shuffledSubarray([...items], { minLength: items.length, maxLength: items.length });
}

/** A probe time list plus events, for projection and rule properties. */
export function arbTimeline(typeIds: readonly string[], maxN: number): fc.Arbitrary<{ events: VigilEvent[]; probes: Instant[] }> {
  return fc.record({
    events: arbEvents(typeIds, maxN),
    probes: fc.array(arbInstant, { minLength: 1, maxLength: 6 }),
  });
}

const arbSelector = fc.constantFrom(...arbTypeIds(3)).map((type) => ({ type }));
const citation = {
  sourceId: "src-test",
  sourceName: "Test source",
  locator: "p. 1",
  quote: "test quote",
  quoteLang: "en",
  derivation: "test derivation",
  accessed: "2026-01-01",
  url: "https://example.test/",
  verified: true,
} as const;

export type RuleKind = RuleSpec["kind"];

/** A well-formed neutral rule of one kind. Messages are `m.<id>`; the citation is complete and verified. */
export function arbRuleSpec(kind: RuleKind): fc.Arbitrary<RuleSpec> {
  const base = fc.record({ id: fc.stringMatching(/^r[0-9]{1,3}$/), severity: fc.constantFrom<Severity[]>("info", "due", "urgent") });
  switch (kind) {
    case "elapsed":
      return fc.tuple(base, arbSelector, arbDuration).map(([b, event, d]) => ({
        ...b, enabled: true, messageKey: `m.${b.id}`, citation, kind: "elapsed", event, after: { kind: "fixed", value: d },
      }));
    case "interval":
      return fc.tuple(base, arbSelector, arbDuration).map(([b, event, d]) => ({
        ...b, enabled: true, messageKey: `m.${b.id}`, citation, kind: "interval", event, minGap: { kind: "fixed", value: d },
      }));
    case "count":
      return fc.tuple(base, arbSelector, arbDuration, fc.constantFrom<Array<"gte" | "lte">>("gte", "lte"), fc.integer({ min: 0, max: 5 })).map(
        ([b, event, window, op, n]) => ({
          ...b, enabled: true, messageKey: `m.${b.id}`, citation, kind: "count", event, window, op, n,
        }),
      );
    case "threshold":
      return fc.tuple(base, arbSelector, fc.constantFrom<Array<"gte" | "lte" | "eq">>("gte", "lte", "eq"), fc.integer({ min: 0, max: 9 })).map(
        ([b, event, op, value]) => ({
          ...b, enabled: true, messageKey: `m.${b.id}`, citation, kind: "threshold", event, field: "n", op, value,
        }),
      );
    case "checklist":
      return fc.tuple(base, arbSelector, fc.constantFrom<Array<"any" | "all">>("any", "all")).map(([b, event, op]) => ({
        ...b, enabled: true, messageKey: `m.${b.id}`, citation, kind: "checklist", event, itemIds: ["i0", "i1"], op,
      }));
    case "phase":
      return fc.tuple(base, arbSelector, arbDuration).map(([b, anchor, d]) => ({
        ...b, enabled: true, messageKey: `m.${b.id}`, citation, kind: "phase", anchor,
        phases: [{ id: "p0", from: asDuration(0), to: d }, { id: "p1", from: d, to: null }],
      }));
  }
}

/** Plan data from the caregiver: integer gap in minutes >= 1 and integer max >= 1. */
export const arbPlan = (): fc.Arbitrary<MedicinePlanData> =>
  fc.record({
  planId: fc.constantFrom("p0", "p1"),
  name: fc.constantFrom("unit a", "unit b"),
  minGapMin: fc.integer({ min: 1, max: 600 }),
  maxPer24h: fc.integer({ min: 1, max: 12 }),
});
