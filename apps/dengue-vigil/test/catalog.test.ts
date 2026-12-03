// P-DV-10 catalog completeness and draft flag, P-DV-13 digits, P-DV-2 forbidden words on watch keys.
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { makeFormatter, makeTranslator, missingKeys, pendingReview } from "@vigil/core";
import { fcRuns } from "@vigil/core/testing";
import { CITATIONS } from "../src/data/citations.js";
import { BN_OFFICIAL } from "../src/data/warningSigns.js";
import { bn } from "../src/i18n/bn.js";
import { en } from "../src/i18n/en.js";

const FORBIDDEN = /\b(safe|safely|normal|fine|nothing to worry|no need|likely|unlikely|mg|ml|recover(ed|y) is|all clear)\b/i;
// dengue-vigil R3.4 requires the label "not a safe-after time" on the 24 h and 48 h marks (Q-001); it is the one allowed use of "safe".
const REQUIRED_LABEL = "not a safe-after time";
const DOSE = /\d\s?(mg|ml|mcg)\b/i;

describe("catalogs", () => {
  it("bn has every en key and none extra", () => {
    expect(missingKeys({ en, bn })).toEqual([]);
    expect(Object.keys(bn).sort()).toEqual(Object.keys(en).sort());
  });
  it("bn is draft, except the four IEDCR items, which equal their verified official quote", () => {
    const official = Object.fromEntries(Object.entries(BN_OFFICIAL).map(([id, q]) => [`sign.${id}`, CITATIONS[q]?.quote]));
    for (const [k, e] of Object.entries(bn)) {
      if (k in official) {
        expect(e.status, k).toBe("source-verbatim");
        expect(e.text, k).toBe(official[k]);
        expect(e.text.length, k).toBeGreaterThan(0);
      } else expect(e.status, k).toBe("draft");
    }
  });  it("pendingReview is true when a draft clinical key is shown", () => {
    expect(pendingReview({ en, bn }, "bn", ["help.button"])).toBe(true);
  });
  it("no forbidden word, dose unit or em dash in app words (quotes excluded)", () => {
    for (const [k, e] of Object.entries(en)) {
      if (e.status === "source-verbatim") continue;
      expect(e.text.replace(REQUIRED_LABEL, ""), k).not.toMatch(FORBIDDEN);
      expect(e.text, k).not.toMatch(DOSE);
      expect(e.text, k).not.toContain("\u2014");
    }
    for (const [k, e] of Object.entries(bn)) expect(e.text, k).not.toContain("\u2014");
  });
  it("watch keys carry no reassurance", () => {
    for (const k of Object.keys(en).filter((x) => x.startsWith("dv.watch.") || x.startsWith("dv.break."))) {
      expect(en[k]?.text, k).not.toMatch(FORBIDDEN);
    }
  });
});

describe("P-DV-13 digits", () => {
  const BN = "\u09E6\u09E7\u09E8\u09E9\u09EA\u09EB\u09EC\u09ED\u09EE\u09EF";
  const t = makeTranslator("bn", { en, bn }, () => undefined);
  it("Bangla digits convert back to the same integer; western stays western", () => {
    const native = makeFormatter("bn", "native", t);
    const western = makeFormatter("bn", "western", t);
    fc.assert(
      fc.property(fc.nat(1_000_000), (n) => {
        const back = [...native.number(n)].map((c) => (BN.includes(c) ? String(BN.indexOf(c)) : c)).join("");
        expect(back).toBe(String(n));
        expect(western.number(n)).toBe(String(n));
      }),
      { numRuns: fcRuns() },
    );
  });
});
