import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { contrastRatio } from "@vigil/core/ui";
import { COLORS, type ThemeMode, type WhColors } from "../src/tokens.js";

// P-U2-14 / U2-R7.5 (WH-REVISION 1): the DV pairs for WH, plus the WH-only pairs. Tolerance 0.05 against the listed value.
// The night hero is a gradient: its lightest stop is the first hex value in the token.
const TOL = 0.05;
const hex = (v: string): string => /#[0-9A-Fa-f]{6}/.exec(v)?.[0] ?? v;
type Key = keyof WhColors;
type Pair = readonly [name: string, fg: Key, bg: Key, day: number | null, night: number | null];
const r = (c: WhColors, fg: Key, bg: Key): number => contrastRatio(hex(c[fg]), hex(c[bg]));

// null means "not listed for this theme": only the 4.5 minimum applies.
const PAIRS: readonly Pair[] = [
  ["ink on page", "text", "bg", 16.16, 18.77],
  ["ink on card", "text", "surface", 18.42, 15.21],
  ["ink2 on page", "muted", "bg", 4.65, null],
  ["ink2 on card", "muted", "surface", 5.3, null],
  ["ink2 on hero", "muted", "hero", 5.3, null],
  ["btnInk on btn", "btnInk", "btn", 18.42, 16.14],
  ["white on red", "onUrgent", "urgent", 4.98, 4.77],
  ["ink on chip", "text", "chip", 14.5, 12.46],
  ["ink on tabOn", "text", "dockOn", 15.74, 10.13],
];

describe("WH contrast data (P-U2-14)", () => {
  for (const [name, fg, bg, day, night] of PAIRS) {
    it(`${name} reads at 4.5 or more in both themes`, () => {
      for (const [mode, listed] of [["day", day], ["night", night]] as const) {
        const got = r(COLORS[mode], fg, bg);
        expect(got, `${mode} ${name} ${got.toFixed(2)}`).toBeGreaterThanOrEqual(4.5);
        if (listed !== null) expect(Math.abs(got - listed), `${mode} ${name} listed ${listed}, measured ${got.toFixed(2)}`).toBeLessThanOrEqual(TOL);
      }
    });
  }

  it("night: redInk (urgentText) on redSoft (urgentTint) is 7.66", () => {
    expect(Math.abs(r(COLORS.night, "urgentText", "urgentTint") - 7.66)).toBeLessThanOrEqual(TOL);
  });

  it("feedText on the card by day is 5.23, and feed on the card at night is 9.54", () => {
    expect(Math.abs(r(COLORS.day, "feedText", "surface") - 5.23)).toBeLessThanOrEqual(TOL);
    expect(Math.abs(r(COLORS.night, "feed", "surface") - 9.54)).toBeLessThanOrEqual(TOL);
    expect(r(COLORS.night, "feedText", "hero")).toBeGreaterThanOrEqual(4.5);
  });

  it("the icon ink on the feed, diaper and sleep circles is 10.33, 10.80 and 8.70", () => {
    for (const mode of ["day", "night"] as ThemeMode[]) {
      expect(Math.abs(r(COLORS[mode], "onCat", "feed") - 10.33)).toBeLessThanOrEqual(TOL);
      expect(Math.abs(r(COLORS[mode], "onCat", "diaper") - 10.8)).toBeLessThanOrEqual(TOL);
      expect(Math.abs(r(COLORS[mode], "onCat", "sleep") - 8.7)).toBeLessThanOrEqual(TOL);
    }
  });

  it("the warning card text reads at 4.5 or more on the card in both themes", () => {
    for (const mode of ["day", "night"] as ThemeMode[]) expect(r(COLORS[mode], "warnInk", "surface")).toBeGreaterThanOrEqual(4.5);
  });
});

describe("WH colors (P-U2-15)", () => {
  it("pure white appears only in day, for the card, hero, dock, button ink, text on red and the dial edge", () => {
    const ALLOWED = new Set(["surface", "hero", "dock", "btnInk", "onUrgent", "edge"]);
    for (const mode of ["day", "night"] as ThemeMode[]) {
      for (const [k, v] of Object.entries(COLORS[mode])) {
        if (/^#(FFF|FFFFFF)$/i.test(v)) expect(mode === "day" && ALLOWED.has(k), `${mode} ${k}`).toBe(true);
      }
    }
  });

  it("no source file other than tokens.ts contains #FFF, #FFFFFF or white", () => {
    const SRC = path.resolve(import.meta.dirname, "../src");
    const files = (dir: string): string[] =>
      fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? files(path.join(dir, d.name)) : /\.(ts|tsx|css|json)$/.test(d.name) ? [path.join(dir, d.name)] : []));
    const strip = (s: string): string => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
    for (const f of files(SRC).filter((x) => path.basename(x) !== "tokens.ts")) {
      const text = strip(fs.readFileSync(f, "utf8"));
      expect(text, f).not.toMatch(/#fff(fff)?\b(?![0-9a-f])/i);
      expect(text, f).not.toMatch(/\bcolor\s*:\s*white\b|:\s*white\b|"white"|rgb\(\s*255[ ,]+255[ ,]+255/i);
    }
  });

  it("the theme maps urgent to the red family only", () => {
    expect(COLORS.day.urgent).toBe("#D32F2F");
    expect(COLORS.night.urgent).toBe("#D4382D");
  });
});
