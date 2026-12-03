import "fake-indexeddb/auto";
import { describe, expect, it } from "vitest";
import {
  asEventId,
  asInstant,
  asWatchId,
  memoryStore,
  openIdbStore,
  type EventStore,
  type VigilEvent,
} from "../src/index.js";

const w = asWatchId("w1");
const ev = (id: string, at: number, data: VigilEvent["data"] = {}): VigilEvent => ({
  id: asEventId(id),
  watchId: w,
  type: "t0",
  occurredAt: asInstant(at),
  recordedAt: asInstant(at),
  tzOffsetMin: 0,
  caregiver: "c",
  data,
});

let n = 0;
const makers: ReadonlyArray<readonly [string, () => Promise<EventStore>]> = [
  ["memory", () => Promise.resolve(memoryStore())],
  ["indexeddb", () => openIdbStore(`contract-${String(n++)}`, [])],
];

describe.each(makers)("EventStore contract: %s (SK-12)", (_name, open) => {
  it("append is ordered by compareEvents, idempotent on identical content", async () => {
    const s = await open();
    await s.append([ev("b", 5), ev("a", 5), ev("c", 1)]);
    await s.append([ev("a", 5)]);
    expect((await s.eventsOf(w)).map((e) => e.id)).toEqual(["c", "a", "b"]);
  });

  it("a conflicting id rejects the whole batch and changes nothing (atomic)", async () => {
    const s = await open();
    await s.append([ev("a", 1)]);
    await expect(s.append([ev("z", 2), ev("a", 1, { x: 1 })])).rejects.toThrow();
    expect((await s.eventsOf(w)).map((e) => e.id)).toEqual(["a"]);
  });

  it("deleteWatch removes that watch, its events and its meta, and nothing else", async () => {
    const s = await open();
    const other = asWatchId("w2");
    await s.putWatch({ id: w, watchId: w, label: "a", createdAt: asInstant(1), isDemo: false } as never);
    await s.putWatch({ id: other, watchId: other, label: "b", createdAt: asInstant(1), isDemo: false } as never);
    await s.append([ev("a", 1), { ...ev("b", 2), watchId: other }]);
    await s.setMeta(`params:${w}`, { k: 1 });
    await s.setMeta(`params:${other}`, { k: 2 });
    await s.deleteWatch(w);
    expect((await s.watches()).map((x) => x.id)).toEqual([other]);
    expect(await s.eventsOf(w)).toEqual([]);
    expect((await s.eventsOf(other)).length).toBe(1);
    expect(await s.getMeta(`params:${w}`)).toBeNull();
    expect(await s.getMeta(`params:${other}`)).toEqual({ k: 2 });
  });

  it("stored events are copies: mutating a result does not change the store", async () => {
    const s = await open();
    await s.append([ev("a", 1, { k: "v" })]);
    const got = (await s.eventsOf(w))[0];
    expect(got).toBeDefined();
    (got as { data: Record<string, unknown> }).data["k"] = "changed";
    expect((await s.eventsOf(w))[0]?.data).toEqual({ k: "v" });
  });

  it("meta, watches, subscribe, deleteAll", async () => {
    const s = await open();
    let pings = 0;
    const off = s.subscribe(() => {
      pings++;
    });
    expect(await s.getMeta("x")).toBeNull();
    await s.setMeta("x", { a: [1, "b"] });
    expect(await s.getMeta("x")).toEqual({ a: [1, "b"] });
    await s.putWatch({ id: w, label: "L", createdAt: asInstant(1), isDemo: false });
    await s.append([ev("a", 1)]);
    expect((await s.watches()).map((x) => x.label)).toEqual(["L"]);
    off();
    const before = pings;
    await s.append([ev("b", 2)]);
    expect(pings).toBe(before);
    expect(before).toBeGreaterThanOrEqual(3);
    await s.deleteAll();
    expect(await s.watches()).toEqual([]);
    expect(await s.eventsOf(w)).toEqual([]);
    expect(await s.getMeta("x")).toBeNull();
  });
});

describe("IndexedDB store specifics (SK-12)", () => {
  it("reopening the same database keeps every event (R1.7)", async () => {
    const a = await openIdbStore("reopen", []);
    await a.append([ev("a", 1), ev("b", 2)]);
    await a.setMeta("m", 7);
    const b = await openIdbStore("reopen", []);
    expect((await b.eventsOf(w)).map((e) => e.id)).toEqual(["a", "b"]);
    expect(await b.getMeta("m")).toBe(7);
  });

  it("runs migrations once, in order, with fromVersion", async () => {
    const seen: number[] = [];
    const ms = [
      { to: 3, run: (tx: { fromVersion: number }) => seen.push(30 + tx.fromVersion) },
      { to: 2, run: (tx: { fromVersion: number }) => seen.push(20 + tx.fromVersion) },
    ];
    const s = await openIdbStore("mig", ms);
    expect(s.schemaVersion).toBe(3);
    await openIdbStore("mig", ms);
    expect(seen).toEqual([20, 30]);
  });
});
