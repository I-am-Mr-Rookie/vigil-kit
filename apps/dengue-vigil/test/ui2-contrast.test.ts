import { describe, expect, it } from "vitest";
import { contrastRatio } from "@vigil/core/ui";
import { COLORS, type DvColors, type ThemeMode } from "../src/tokens.js";

// P-U2-14 / U2-R3.3 (DV revision R2): every pair in DV-REVISION.md section 1 is met and within 0.05 of the listed value.
// Thresholds: 4.5 for text. The hero at night is a gradient: its lightest stop is the first hex value in the token.
const TOL = 0.05;
const hex = (v: string): string => /#[0-9A-Fa-f]{6}/.exec(v)?.[0] ?? v;

type Key = keyof DvColors;
type Pair = readonly [name: string, fg: Key, bg: Key, day: number, night: number, min: number];
const PAIRS: readonly Pair[] = [
  ["ink on page", "text", "bg", 16.16, 18.77, 4.5],
  ["ink on card", "text", "surface", 18.42, 15.21, 4.5],
  ["ink2 on page", "muted", "bg", 4.65, 8.37, 4.5],
  ["ink2 on card", "muted", "surface", 5.3, 6.78, 4.5],
  ["ink2 on hero", "muted", "hero", 5.3, 4.95, 4.5],
  ["btnInk on btn", "btnInk", "btn", 18.42, 16.14, 4.5],
  ["white on red", "onUrgent", "urgent", 4.98, 4.77, 4.5],
  ["ink on chip", "text", "chip", 14.5, 12.46, 4.5],
  ["ink on tabOn", "text", "dockOn", 15.74, 10.13, 4.5],
];

const r = (c: DvColors, fg: Key, bg: Key): number => contrastRatio(hex(c[fg]), hex(c[bg]));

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

  it("night Go header: redInk (urgentText) on redSoft (urgentTint) is 7.66", () => {
    expect(Math.abs(r(COLORS.night, "urgentText", "urgentTint") - 7.66)).toBeLessThanOrEqual(TOL);
  });

  it("ink3 is decorative only: about 2.06 on the card by day and 2.30 at night", () => {
    expect(Math.abs(contrastRatio(COLORS.day.ink3, COLORS.day.surface) - 2.06)).toBeLessThanOrEqual(0.1);
    expect(Math.abs(contrastRatio(COLORS.night.ink3, COLORS.night.surface) - 2.3)).toBeLessThanOrEqual(0.1);
  });

  it("red text on the page reads at 4.5 or more in both themes", () => {
    for (const mode of ["day", "night"] as ThemeMode[]) expect(r(COLORS[mode], "urgentText", "bg")).toBeGreaterThanOrEqual(4.5);
  });
});
