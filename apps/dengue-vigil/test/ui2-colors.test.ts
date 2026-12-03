import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { COLORS } from "../src/tokens.js";

// P-U2-15 / U2-R3.5, U2-R3.6 (DV revision R2): pure white only for the DV day tokens U2-R3.6 allows; red only where DV-REVISION allows it.
const SRC = path.resolve(import.meta.dirname, "../src");
const files = (dir: string): string[] =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? files(path.join(dir, d.name)) : /\.(ts|tsx|css|json)$/.test(d.name) ? [path.join(dir, d.name)] : []));
const strip = (s: string): string => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

describe("DV colors (P-U2-15)", () => {
  it("no token is pure white, except the DV day tokens U2-R3.6 allows (surface, hero, dock, btnInk, onUrgent, cut)", () => {
    const ALLOWED = new Set(["surface", "hero", "dock", "btnInk", "onUrgent", "cut"]);
    for (const mode of ["day", "night"] as const) {
      for (const [k, v] of Object.entries(COLORS[mode])) {
        if (/^#(FFF|FFFFFF)$/i.test(v)) expect(mode === "day" && ALLOWED.has(k), mode + " " + k).toBe(true);
      }
    }
    expect(COLORS.day.surface).toBe("#FFFFFF");
  });

  it("no source file contains #FFF, #FFFFFF, white or rgb(255 255 255), except tokens.ts", () => {
    for (const f of files(SRC).filter((x) => path.basename(x) !== "tokens.ts")) {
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

});
