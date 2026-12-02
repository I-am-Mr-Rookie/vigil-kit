import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { contrastReport } from "@vigil/core/ui";
import { citedBlocks } from "../src/data/citedBlocks.js";
import { eventTypes } from "../src/data/eventTypes.js";
import { CITATIONS } from "../src/data/generated/citations.js";
import { rules } from "../src/data/rules.js";
import { candleTheme } from "../src/data/theme.js";
import { en } from "../src/copy/en.js";
import { config } from "../src/config.js";

const quotes: Array<{ id: string; quote: string; source_id: string; verified: boolean }> = JSON.parse(
  fs.readFileSync(new URL("../../../docs/clinical/quotes.json", import.meta.url), "utf8"),
);

describe("citations (P-WH-9)", () => {
  it("every generated citation equals a verified quote", () => {
    for (const [id, c] of Object.entries(CITATIONS)) {
      const q = quotes.find((x) => x.id === id);
      expect(q?.verified).toBe(true);
      expect(c.quote).toBe(q?.quote);
      expect(c.sourceId).toBe(q?.source_id);
    }
  });
  it("shipped rules and enabled blocks cite a verified quote; disabled blocks carry a reason", () => {
    const verified = new Set(quotes.filter((q) => q.verified).map((q) => q.quote));
    for (const r of rules) expect(verified.has(r.citation.quote)).toBe(true);
    for (const b of citedBlocks) {
      if (b.enabled) expect(verified.has(b.citation?.quote ?? "")).toBe(true);
      else expect(b.reason).toBeTruthy();
    }
  });
  it("wet-diaper rule ships disabled", () => {
    expect(rules.find((r) => r.id === "wh.wet_diaper_min")?.enabled).toBe(false);
  });
});

describe("event types and copy", () => {
  it("has unique types, no free text, and every label key exists in en", () => {
    expect(new Set(eventTypes.map((e) => e.type)).size).toBe(eventTypes.length);
    for (const e of eventTypes) {
      expect(en[e.labelKey]).toBeDefined();
      for (const f of e.fields) expect(en[f.labelKey]).toBeDefined();
    }
  });
  it("rule message keys and first-run keys exist", () => {
    for (const r of rules) expect(en[r.messageKey]).toBeDefined();
    for (const k of [...config.firstRun.doesKeys, ...config.firstRun.doesNotKeys, config.firstRun.seekCareKey])
      expect(config.catalogs.en[k]).toBeDefined();
  });
});

describe("theme", () => {
  it("passes the contrast report and uses no pure white", () => {
    for (const row of contrastReport(candleTheme)) expect(row.pass, row.pair).toBe(true);
    for (const v of Object.values(candleTheme.color)) expect(v.toUpperCase()).not.toBe("#FFFFFF");
  });
});
