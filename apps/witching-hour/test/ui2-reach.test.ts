// P-U2-12 (data side), U2-A08: every WH item in the U2-R1.3 list maps to a path of at most 2 taps through the dock and
// the More sheet, starting on Tonight. The e2e (e2e/ui2-reach.spec.mjs) taps the same paths in a browser.
import { describe, expect, it } from "vitest";
import { dockProblems } from "@vigil/core/ui";
import { config } from "../src/config.js";

/** Taps from Tonight. "dock:<id>" taps a dock item; "more:<id>" a More row. Feed done and Woke are on Tonight while they apply (WH-REVISION 7). */
export const REACH: Readonly<Record<string, readonly string[]>> = {
  "feed left": [],
  "feed right": [],
  bottle: [],
  "feed done": [],
  "wet diaper": [],
  "dirty diaper": [],
  "sleep starts": [],
  woke: [],
  crying: ["dock:more", "more:crying"],
  "calm again": ["dock:more", "more:crying"],
  temperature: ["dock:more", "more:temp"],
  "medicine dose and override": ["dock:medicine"],
  plan: ["dock:medicine"],
  handoff: ["dock:more", "more:guard"],
  transfer: ["dock:more", "more:transfer"],
  "birth date": ["dock:more", "more:settings"],
  about: ["dock:more", "more:about"],
  demo: [],
  "night log": ["dock:night"],
};

describe("U2-A08 Witching Hour dock and More", () => {
  const ui = config.ui;
  it("has a frame config with a valid dock and More list", () => {
    expect(ui).toBeDefined();
    const tabs = ["home", ...(config.screens.extraTabs ?? []).map((x) => x.id)];
    expect(dockProblems(ui?.dock ?? [], tabs, ui?.more ?? [])).toEqual([]);
    expect(ui?.dock.map((d) => d.labelKey)).toEqual(["wh.nav.tonight", "wh.nav.night", "wh.nav.medicine", "wh.nav.more"]);
    expect(ui?.urgent.variant).toBe("filled");
    expect(ui?.dockPlacement).toBe("above");
  });
  it("every listed item is at most 2 taps, and every step exists", () => {
    const dock = new Set(ui?.dock.map((d) => d.id));
    const more = new Set(ui?.more.map((r) => r.id));
    for (const [name, path] of Object.entries(REACH)) {
      expect(path.length, name).toBeLessThanOrEqual(2);
      path.forEach((step, i) => {
        const [kind, id] = step.split(":");
        if (kind === "dock") expect(dock.has(id ?? ""), `${name}: ${step}`).toBe(true);
        else if (kind === "more") {
          expect(path[i - 1], `${name}: More is opened first`).toBe("dock:more");
          expect(more.has(id ?? ""), `${name}: ${step}`).toBe(true);
        } else throw new Error(`${name}: unknown step ${step}`);
      });
    }
  });
  it("Settings, Handoff and Transfer are reached through More (skeleton R11.6)", () => {
    const t = ui?.more.map((r) => (r.target.kind === "core" ? r.target.id : r.target.kind === "tab" ? r.target.id : null));
    for (const id of ["settings", "handoff", "transfer"]) expect(t).toContain(id);
  });
});
