// P-U2-12 (data side), U2-A07: every DV item in the U2-R1.3 list maps to a path of at most 2 taps through the dock and
// the More sheet, starting on Today. The e2e (e2e/ui2-reach.spec.mjs) taps the same paths in a browser.
import { describe, expect, it } from "vitest";
import { dockProblems } from "@vigil/core/ui";
import { config } from "../src/config.js";

/** Taps from Today. "dock:<id>" taps a dock item; "more:<id>" taps a row of the More sheet (after "dock:more"). */
export const REACH: Readonly<Record<string, readonly string[]>> = {
  temperature: [],
  urine: [],
  vomit: [],
  "vomit with blood": [],
  "fever break": [],
  "warning-sign check": ["dock:signs"],
  "medicine dose and override": ["dock:more", "more:meds"],
  "clinic card": ["dock:more", "more:card"],
  "patient picker": [],
  "patient setup": [],
  "patient rename and remove": ["dock:more", "more:people"],
  "handoff summary": ["dock:more", "more:handoff"],
  transfer: ["dock:more", "more:transfer"],
  "settings: language": [],
  "settings: theme": ["dock:more", "more:settings"],
  "settings: digits": ["dock:more", "more:settings"],
  "settings: check interval": [],
  "about and sources": ["dock:more", "more:about"],
  "log tab (temperature, urine, vomit, fever break)": ["dock:log"],
};

describe("U2-A07 Dengue Vigil dock and More", () => {
  const ui = config.ui;
  it("has a frame config with a valid dock and More list", () => {
    expect(ui).toBeDefined();
    const tabs = ["home", ...(config.screens.extraTabs ?? []).map((x) => x.id)];
    expect(dockProblems(ui?.dock ?? [], tabs, ui?.more ?? [])).toEqual([]);
    expect(ui?.dock.map((d) => d.labelKey)).toEqual(["dv.nav.today", "dv.nav.check", "dv.nav.log", "dv.nav.more"]);
    expect(ui?.urgent).toEqual({ variant: "filled", glyph: "hospital", bilingual: true });
  });
  it("dock words in Bangla are the DESIGN-SPEC drafts", async () => {
    const { bn } = await import("../src/i18n/bn.js");
    expect(["dv.nav.today", "dv.nav.check", "dv.nav.log", "dv.nav.more"].map((k) => bn[k]?.text)).toEqual(["আজ", "লক্ষণ", "লিখুন", "আরও"]);
    expect(["dv.nav.today", "dv.nav.check", "dv.nav.log", "dv.nav.more"].every((k) => bn[k]?.status === "draft")).toBe(true);
  });
  it("every listed item is at most 2 taps, and every step exists", () => {
    const dock = new Set(ui?.dock.map((d) => d.id));
    const more = new Set(ui?.more.map((r) => r.id));
    for (const [name, path] of Object.entries(REACH)) {
      expect(path.length, name).toBeLessThanOrEqual(2);
      path.forEach((step, i) => {
        const [kind, id] = step.split(":");
        if (kind === "dock") expect(dock.has(id ?? ""), `${name}: ${step}`).toBe(true);
        else {
          expect(kind, name).toBe("more");
          expect(path[i - 1], `${name}: More is opened first`).toBe("dock:more");
          expect(more.has(id ?? ""), `${name}: ${step}`).toBe(true);
        }
      });
    }
  });
  it("Settings, Handoff and Transfer are reached through More (skeleton R11.6)", () => {
    const targets = ui?.more.map((r) => (r.target.kind === "core" ? r.target.id : null));
    for (const id of ["settings", "handoff", "transfer"]) expect(targets).toContain(id);
  });
});
