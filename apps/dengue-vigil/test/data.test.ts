import { describe, expect, it } from "vitest";
import { missingKeys } from "@vigil/core";
import { contrastReport } from "@vigil/core/ui";
import { config } from "../src/config.js";
import { CITATIONS } from "../src/data/citations.js";
import { DISABLED_RULE_IDS } from "../src/data/disabled.js";
import { RULES } from "../src/data/rules.js";
import { SIGN_RULES } from "../src/data/warningSigns.js";
import { en } from "../src/i18n/en.js";
import { bn } from "../src/i18n/bn.js";
import { dayTheme, nightTheme } from "../src/theme.js";

describe("Dengue Vigil data", () => {
  it("every enabled rule cites a verified, non-empty quote", () => {
    for (const r of RULES.filter((x) => x.enabled)) {
      expect(r.citation.verified, r.id).toBe(true);
      expect(r.citation.quote.length, r.id).toBeGreaterThan(0);
    }
  });

  it("each warning-sign text equals its own verified quote, verbatim", () => {
    for (const s of SIGN_RULES) {
      expect(en[s.textKey]?.text, s.id).toBe(CITATIONS[s.quoteId]?.quote);
      expect(en[s.textKey]?.status, s.id).toBe("source-verbatim");
    }
  });

  it("disabled register equals the rules with enabled: false", () => {
    expect(RULES.filter((r) => !r.enabled).map((r) => r.id).sort()).toEqual([...DISABLED_RULE_IDS].sort());
  });

  it("every rule message key exists in both catalogs", () => {
    for (const r of RULES) {
      expect(en[r.messageKey], r.id).toBeDefined();
      expect(bn[r.messageKey], r.id).toBeDefined();
    }
  });

  it("catalogs have the same keys and every Bangla entry is a draft", () => {
    expect(missingKeys(config.catalogs)).toEqual([]);
    for (const [k, e] of Object.entries(bn)) expect(e.status, k).toBe("draft");
  });

  it("urine rule is enabled only because Q-017 is verified, and no caregiver parameter has a default", () => {
    expect(CITATIONS["Q-017"]?.verified).toBe(true);
    expect(RULES.find((r) => r.id === "dv.urine.gap")?.enabled).toBe(true);
    for (const p of config.caregiverParams) expect(p).not.toHaveProperty("default");
  });

  it("both themes pass WCAG AA on every pair", () => {
    for (const t of [nightTheme, dayTheme]) for (const c of contrastReport(t)) expect(c.pass, `${t.id} ${c.pair} ${c.ratio}`).toBe(true);
  });
});
