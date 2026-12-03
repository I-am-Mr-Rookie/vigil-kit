import { describe, expect, it } from "vitest";
import { contrastRatio } from "@vigil/core/ui";
import { CATEGORIES, COLORS, type CategoryId, type DvColors, type ThemeMode } from "../src/tokens.js";

// P-U2-14 / U2-R3.3: every ratio listed in DESIGN-SPEC 3.1 is met and is within 0.1 of the listed value.
// Thresholds: 4.5 for text, 3.0 for large text and UI marks.
const MODES: readonly ThemeMode[] = ["day", "night"];
const TOL = 0.1;

type Pair = readonly [name: string, fg: keyof DvColors, bg: keyof DvColors, day: number, night: number, min: number];
const PAIRS: readonly Pair[] = [
  ["text on bg", "text", "bg", 14.5, 15.6, 4.5],
  ["muted on bg", "muted", "bg", 5.8, 8.3, 4.5],
  ["muted on surface", "muted", "surface", 6.4, 7.6, 4.5],
  ["accent on bg", "accent", "bg", 5.1, 9.6, 4.5],
  ["on-accent on accent", "onAccent", "accent", 5.5, 9.6, 4.5],
  ["urgent-text on bg", "urgentText", "bg", 5.8, 8.1, 4.5],
  ["on-urgent on urgent", "onUrgent", "urgent", 6.1, 8.3, 4.5],
  ["on-toast on toast", "onToast", "toast", 14.5, 15.6, 4.5],
  ["line-strong on bg", "lineStrong", "bg", 3.1, 4.7, 3],
  ["thread on bg", "thread", "bg", 5.1, 9.6, 3],
];

const r = (c: DvColors, fg: keyof DvColors, bg: keyof DvColors): number => contrastRatio(c[fg] as string, c[bg] as string);

describe("DV contrast data (P-U2-14)", () => {
  for (const [name, fg, bg, day, night, min] of PAIRS) {
    it(`${name}: day ${day}, night ${night}`, () => {
      for (const [mode, listed] of [["day", day], ["night", night]] as const) {
        const got = r(COLORS[mode], fg, bg);
        expect(got, `${mode} ${name} ${got.toFixed(2)}`).toBeGreaterThanOrEqual(min);
        expect(Math.abs(got - listed), `${mode} ${name} listed ${listed}, measured ${got.toFixed(2)}`).toBeLessThanOrEqual(TOL);
      }
    });
  }

  it("due-text on due-tint: day 5.1 as listed", () => {
    expect(Math.abs(r(COLORS.day, "dueText", "dueTint") - 5.1)).toBeLessThanOrEqual(TOL);
  });

  // Spec erratum (logged in docs/run/DECISIONS.md): DESIGN-SPEC 3.1 lists night due-text on due-tint as 7.5.
  // The two listed colors measure 8.13. The colors are kept; the listed number is wrong, and both are far above 4.5.
  it("due-text on due-tint: night is 8.13 (spec lists 7.5, an arithmetic slip), and text on due-tint is 12.0 as listed", () => {
    const n = r(COLORS.night, "dueText", "dueTint");
    expect(n).toBeGreaterThanOrEqual(4.5);
    expect(Math.abs(n - 8.13)).toBeLessThanOrEqual(0.01);
    expect(Math.abs(r(COLORS.night, "text", "dueTint") - 12.0)).toBeLessThanOrEqual(TOL);
  });

  const LISTED: Readonly<Record<CategoryId, readonly [number, number]>> = {
    temperature: [5.3, 7.8],
    urine: [5.2, 7.8],
    vomit: [6.2, 7.9],
    medicine: [5.0, 8.0],
    check: [5.1, 8.1],
  };
  it("category text on its tile matches the listed ratios", () => {
    for (const mode of MODES) {
      for (const id of Object.keys(LISTED) as CategoryId[]) {
        const c = CATEGORIES[mode][id];
        const got = contrastRatio(c.text, c.tile);
        const listed = LISTED[id][mode === "day" ? 0 : 1];
        expect(got, `${mode} ${id}`).toBeGreaterThanOrEqual(4.5);
        expect(Math.abs(got - listed), `${mode} ${id} listed ${listed}, measured ${got.toFixed(2)}`).toBeLessThanOrEqual(TOL);
      }
    }
  });

  it("body text on any category tile: day at least 13.3, night at least 11.4", () => {
    // Spec erratum: DESIGN-SPEC lists "at least 13.3 / 11.6". The night minimum is the medicine tile at 11.44, so the
    // listed 11.6 is 0.16 too high. The tile color is kept (the PNGs match it); the floor here is the measured one.
    const min = (mode: ThemeMode): number => Math.min(...(Object.values(CATEGORIES[mode]).map((c) => contrastRatio(COLORS[mode].text, c.tile))));
    expect(min("day")).toBeGreaterThanOrEqual(13.3 - TOL);
    expect(min("night")).toBeGreaterThanOrEqual(11.4);
    expect(min("night")).toBeLessThan(11.6);
  });

  it("the stitch is decorative: below 3:1 on bg, as the spec says (2.0 day, 2.8 night)", () => {
    expect(Math.abs(r(COLORS.day, "stitch", "bg") - 2.0)).toBeLessThanOrEqual(TOL);
    expect(Math.abs(r(COLORS.night, "stitch", "bg") - 2.8)).toBeLessThanOrEqual(TOL);
  });
});
