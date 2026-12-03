import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { CATEGORIES, COLORS } from "../src/tokens.js";

// P-U2-15 / U2-R3.5, U2-R3.6: no pure white anywhere in the app; red only where DESIGN-SPEC 3.1 allows it.
const SRC = path.resolve(import.meta.dirname, "../src");
const files = (dir: string): string[] =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? files(path.join(dir, d.name)) : /\.(ts|tsx|css|json)$/.test(d.name) ? [path.join(dir, d.name)] : []));
const strip = (s: string): string => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

describe("DV colors (P-U2-15)", () => {
  it("no token is pure white", () => {
    const all = [...Object.values(COLORS.day), ...Object.values(COLORS.night), ...Object.values(CATEGORIES.day).flatMap((c) => [c.text, c.tile]), ...Object.values(CATEGORIES.night).flatMap((c) => [c.text, c.tile])];
    for (const v of all) expect(v.toUpperCase()).not.toMatch(/^#(FFF|FFFFFF)$/);
    expect(COLORS.day.surface).toBe("#FFFDF6");
  });

  it("no source file contains #FFF, #FFFFFF, white or rgb(255 255 255)", () => {
    for (const f of files(SRC)) {
      const text = strip(fs.readFileSync(f, "utf8"));
      expect(text, f).not.toMatch(/#fff(fff)?\b(?![0-9a-f])/i);
      expect(text, f).not.toMatch(/\bcolor\s*:\s*white\b|:\s*white\b|"white"|rgb\(\s*255[ ,]+255[ ,]+255/i);
    }
  });

  // Red tokens are drawn from the urgent family only; no category color is red, and CSS uses --vk-urgent / --dv-urgent
  // only in these selectors (the hospital action, urgent alerts, the help panel, the sign "Yes" answer, the double-dose
  // block). Run C narrows the sign answer and the block. Adding a new use needs a spec change.
  it("red is used only by allowed selectors in the app CSS", () => {
    // Read as text: appCss.ts imports font files through build aliases that unit tests do not load.
    const appCss = fs.readFileSync(path.join(SRC, "appCss.ts"), "utf8");
    const ALLOWED = /urgent|help|hospital|tel:|dv-blocked|dv-stop|dv-opt-yes|dv-signs|dv-red-tint|alert|role="alert"|dv-form/;
    const rules = appCss.split("}").filter((r) => /--vk-urgent|--dv-urgent|--dv-red-tint/.test(r));
    expect(rules.length).toBeGreaterThan(0);
    for (const r of rules) {
      const sel = r.split("{")[0] ?? "";
      if (sel.trim() === "" || sel.includes("--dv-i-")) continue;
      expect(sel, `red in "${sel.trim()}"`).toMatch(ALLOWED);
    }
  });

  it("category colors are not in the red family", () => {
    for (const mode of ["day", "night"] as const) {
      for (const [id, c] of Object.entries(CATEGORIES[mode])) {
        const [r, g, b] = [1, 3, 5].map((i) => parseInt(c.text.slice(i, i + 2), 16)) as [number, number, number];
        expect(r > 170 && g < 90 && b < 90, `${mode} ${id}`).toBe(false);
      }
    }
  });
});
