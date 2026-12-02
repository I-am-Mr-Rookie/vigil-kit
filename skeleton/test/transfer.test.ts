import { describe, expect, it } from "vitest";
import { coreCatalogs } from "../src/i18n/core.js";
import {
  asInstant,
  createVigil,
  seededIdSource,
  type AppConfig,
  type EventTypeDef,
  type Vigil,
} from "../src/index.js";
import { FakeClock, memoryStore } from "../testing/index.js";

const def: EventTypeDef = { type: "t0", labelKey: "k", iconId: "i", quickLog: false, fields: [] };

async function boot(appId: string, label: string, extras?: AppConfig["handoffExtras"]) {
  const partial: Pick<AppConfig, "appId" | "eventTypes" | "rules" | "caregiverParams" | "catalogs" | "defaultLang"> &
    Partial<Pick<AppConfig, "handoffExtras">> = {
    appId,
    eventTypes: [def],
    rules: [],
    caregiverParams: [],
    catalogs: coreCatalogs,
    defaultLang: "en",
    ...(extras === undefined ? {} : { handoffExtras: extras }),
  };
  const store = memoryStore();
  const clock = new FakeClock(asInstant(1_000_000));
  const v: Vigil = await createVigil({ config: partial as AppConfig, store, clock, ids: seededIdSource(label) });
  await store.setMeta("caregiver", label);
  const w = await v.createWatch("w");
  return { v, store, clock, w };
}

describe("file transfer and handoff in the facade (SK-41, SK-42)", () => {
  it("imports a bundle, is idempotent, tracks lastReceived, and refuses tampering and other apps", async () => {
    const a = await boot("app1", "ann");
    await a.v.log({ watchId: a.w.id, type: "t0", data: {} });
    const bundle = await a.v.exportBundle([a.w.id]);
    const text = JSON.stringify(bundle);

    const b = await boot("app1", "bob");
    const r = await b.v.importBundle(text);
    expect(r).toMatchObject({ ok: true, added: 1 });
    expect((await b.v.importBundle(text)).added).toBe(0);
    expect((await b.v.snapshot(a.w.id)).events).toHaveLength(1);
    expect((await b.v.lastReceivedFrom(a.w.id)).map((x) => x.caregiver)).toEqual(["ann"]);

    const c = await boot("app1", "cy");
    const before = await c.store.watches();
    const bad = await c.v.importBundle(text.replace('"exporter":"ann"', '"exporter":"eve"'));
    expect(bad).toMatchObject({ ok: false, error: { code: "integrity" } });
    expect(await c.store.watches()).toEqual(before);
    const other = await boot("other", "dee");
    expect(await other.v.importBundle(text)).toMatchObject({ error: { code: "wrong_app" } });
  });

  it("handoff survives an extras hook that throws, and confirmHandoff moves the next period", async () => {
    const a = await boot("app1", "ann", () => {
      throw new Error("boom");
    });
    await a.v.log({ watchId: a.w.id, type: "t0", data: {} });
    const h = await a.v.handoff(a.w.id);
    expect(h.counts).toEqual([{ type: "t0", count: 1 }]);
    expect(h.extraLines).toBeUndefined();
    expect((await a.v.confirmHandoff(h)).ok).toBe(true);
  });
});

