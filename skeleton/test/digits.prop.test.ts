// @vitest-environment happy-dom
import fc from "fast-check";
import { h, render } from "preact";
import { describe, expect, it } from "vitest";
import { DIGIT_BOX_EM, Digits, digitCells, graphemes, truncateGraphemes } from "../ui/index.js";

const RUNS = Number(process.env["FC_RUNS"] ?? 50);
const BN = "\u09E6\u09E7\u09E8\u09E9\u09EA\u09EB\u09EC\u09ED\u09EE\u09EF";
const bnDigit = fc.integer({ min: 0, max: 9 }).map((i) => BN[i] ?? "\u09E6");
const sep = fc.constantFrom(":", " ", ".", "/");

// Pattern of a string: digits become "d", everything else stays.
const pattern = (s: string): string => digitCells(s).map((c) => (c.digit ? "d" : c.text)).join("");

describe("Digits (P-U2-7)", () => {
  it("box width is 0.62em", () => {
    expect(DIGIT_BOX_EM).toBe(0.62);
  });

  it("11:11 and 88:88 in Bangla digits give the same cell layout", () => {
    const a = digitCells("\u09E7\u09E7:\u09E7\u09E7");
    const b = digitCells("\u09EE\u09EE:\u09EE\u09EE");
    expect(a.map((c) => c.digit)).toEqual(b.map((c) => c.digit));
    expect(a.filter((c) => c.digit)).toHaveLength(4);
  });

  it("property: same pattern of digits and separators gives the same layout, whatever the digits", () => {
    fc.assert(
      fc.property(fc.array(fc.tuple(bnDigit, sep), { minLength: 1, maxLength: 8 }), fc.array(bnDigit, { minLength: 8, maxLength: 8 }), (parts, other) => {
        const a = parts.map(([d, s]) => d + s).join("");
        const b = parts.map(([, s], i) => (other[i] ?? "\u09E6") + s).join("");
        expect(pattern(a)).toBe(pattern(b));
        expect(digitCells(a).map((c) => c.digit)).toEqual(digitCells(b).map((c) => c.digit));
      }),
      { numRuns: RUNS },
    );
  });

  it("renders one box per digit and keeps the text as one run", () => {
    const root = document.createElement("div");
    render(h(Digits, { text: "\u09E7\u09E7:\u09E7\u09E7 \u0998" }), root);
    expect(root.querySelectorAll(".vk-digit")).toHaveLength(4);
    expect(root.textContent).toBe("\u09E7\u09E7:\u09E7\u09E7 \u0998");
  });

  it("a Latin-only string is left as plain text", () => {
    const root = document.createElement("div");
    render(h(Digits, { text: "31:12" }), root);
    expect(root.querySelectorAll(".vk-digit")).toHaveLength(0);
    expect(root.textContent).toBe("31:12");
  });

  it("never splits a grapheme cluster when truncating Bangla", () => {
    // ক্ষ (ka + virama + ssa) and a vowel sign stay whole.
    const word = "\u0995\u09CD\u09B7\u09C1\u09A6\u09CD\u09B0";
    const parts = graphemes(word);
    expect(parts.length).toBeLessThan([...word].length);
    for (let n = 0; n <= parts.length; n++) {
      const cut = truncateGraphemes(word, n).replace("\u2026", "");
      expect(parts.join("").startsWith(cut)).toBe(true);
      expect(graphemes(cut).join("")).toBe(cut);
      expect([...cut].length === 0 || parts.slice(0, n).join("") === cut).toBe(true);
    }
    expect(truncateGraphemes(word, parts.length)).toBe(word);
  });
});
