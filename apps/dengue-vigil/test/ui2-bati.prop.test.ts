// UI v2 Run C1 revised (U2-C04): Bati sizes, states and fills (DV-REVISION 5). P-U2-3 is retired by U2-R3a.
import fs from "node:fs";
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { asInstant, asWatchId, type EventId, type VigilEvent } from "@vigil/core";
import { fcRuns } from "@vigil/core/testing";
import { batiSize, batiState, todayView } from "../src/logic/today.js";

const numRuns = fcRuns();
const H = 3_600_000;
const T0 = 1_800_000_000_000;
const brk: VigilEvent = {
  id: "b1" as EventId,
  watchId: asWatchId("w"),
  type: "fever_break",
  occurredAt: asInstant(T0),
  recordedAt: asInstant(T0),
  tzOffsetMin: 0,
  caregiver: "c",
  data: {},
};

describe("Bati (DV-REVISION 5)", () => {
  it("sizes: round(0.56 x 184) = 103 in the ring, 92 at 164 wide, 150 on the saved screen", () => {
    expect(batiSize("ring")).toEqual({ w: 103, h: 103 });
    expect(batiSize("ringNarrow")).toEqual({ w: 92, h: 92 });
    expect(batiSize("saved")).toEqual({ w: 150, h: 150 });
  });
  it("states: dozing before the watch, holding the clinic card when a check is due, lit otherwise", () => {
    expect(batiState("before")).toBe("dozing");
    expect(batiState("due")).toBe("holding");
    expect(batiState("open")).toBe("lit");
    expect(batiState("open-no-interval")).toBe("lit");
  });
  it("fills are only ink, cut, flame and flameCore, and no drawing reads elapsed time", () => {
    const src = fs.readFileSync(new URL("../src/screens/today.tsx", import.meta.url), "utf8");
    const bati = src.slice(src.indexOf("export function Bati"), src.indexOf("/** \"30 min\""));
    const paints = [...bati.matchAll(/(?:fill|stroke)="([^"]+)"/g)].map((m) => m[1] as string).filter((v) => v !== "none");
    expect(paints.length).toBeGreaterThan(0);
    for (const p of paints) expect(["var(--dv-text)", "var(--dv-cut)", "var(--dv-flame)", "var(--dv-flame-core)"], p).toContain(p);
    expect(bati).not.toMatch(/elapsed|sinceMs|markers|h24|h48|Date\.now/);
  });
  it("property: with a watch open and no interval, Bati is lit at every elapsed time (24 h and 48 h included)", () => {
    fc.assert(
      fc.property(fc.nat(300 * H), (d) => {
        expect(todayView({ events: [brk], now: asInstant(T0 + d), intervalMin: null, mode: "day" }).bati).toBe("lit");
      }),
      { numRuns },
    );
  });
  it("the hourglass motif and its icon id are gone", () => {
    for (const f of ["../src/screens/screens.tsx", "../src/appCss.ts", "../src/events/eventTypes.ts"]) {
      expect(fs.readFileSync(new URL(f, import.meta.url), "utf8"), f).not.toMatch(/hourglass/i);
    }
  });
});
