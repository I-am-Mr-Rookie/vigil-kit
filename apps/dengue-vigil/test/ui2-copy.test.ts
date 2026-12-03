// S1 (Koushik's decision 2026-12-03): the Bangla draft of dv.today.window avoids the R15.3 forbidden word
// (safe, in Bangla নিরাপদ). The line is DRAFT for Koushik's Bangla review; the English line is unchanged.
import fs from "node:fs";
import { describe, expect, it } from "vitest";

const NEW_BN = "২৪ ও ৪৮ ঘণ্টা: সাধারণ সময়সীমা (CDC), এর পরেও ঝুঁকি থাকতে পারে।";
const OLD_BN_TAIL = "এর পরে নিরাপদ বলে ধরে নেবেন না।";
const SAFE_BN = "নিরাপদ";
const EN = "24 h and 48 h: typical window (CDC), not a safe-after time.";
// The Kiro review log keeps the old line as history, so it is cut off before the checks.
const read = (p: string): string => fs.readFileSync(new URL(`../../../${p}`, import.meta.url), "utf8").split("## Kiro review log")[0] ?? "";

describe("dv.today.window Bangla draft (S1, R15.3)", () => {
  it("has no forbidden word, no em dash, no lost characters", () => {
    expect(NEW_BN).not.toContain(SAFE_BN);
    expect(NEW_BN).not.toContain("\u2014");
    expect(NEW_BN).not.toMatch(/\uFFFD|\?{2,}/);
  });

  it("the spec files carry the new line in both places and no longer carry the old one", () => {
    for (const p of ["docs/design/ui-v2/DESIGN-SPEC.md", ".kiro/specs/ui-v2/requirements.md"]) {
      const text = read(p);
      expect(text.split(NEW_BN).length - 1, p).toBe(2);
      expect(text, p).not.toContain(OLD_BN_TAIL);
      expect(text, p).toContain(EN);
      expect(text, p).not.toMatch(/\uFFFD/);
    }
  });

  it("the tasks file no longer asks to list নিরাপদ, and R59.4 (the exception) is gone", () => {
    expect(read(".kiro/specs/ui-v2/tasks.md")).not.toContain("list " + SAFE_BN);
    expect(read(".kiro/specs/ui-v2/requirements.md")).not.toContain("inside a negation, mirroring the English exception");
  });
});
