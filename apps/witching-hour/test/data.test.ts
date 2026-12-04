import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ESLint } from "eslint";
import { loadRules, validateEvent } from "@vigil/core";
import { describe, expect, it } from "vitest";
import { contrastReport } from "@vigil/core/ui";
import { citedBlocks } from "../src/data/citedBlocks.js";
import { eventTypes } from "../src/data/eventTypes.js";
import { CITATIONS } from "../src/data/generated/citations.js";
import { rules } from "../src/data/rules.js";
import { dayTheme, nightTheme } from "../src/data/theme.js";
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
  // WH-REVISION 1: #FFFFFF is allowed in WH day on the same terms as DV day (the card); night never uses it.
  it("passes the contrast report in both themes; pure white only as the day card", () => {
    for (const th of [nightTheme, dayTheme]) for (const row of contrastReport(th)) expect(row.pass, th.id + " " + row.pair).toBe(true);
    for (const v of Object.values(nightTheme.color)) expect(v.toUpperCase()).not.toBe("#FFFFFF");
    for (const [k, v] of Object.entries(dayTheme.color)) if (v.toUpperCase() === "#FFFFFF") expect(k).toBe("surface");
  });
});

describe("loadRules (WH-06)", () => {
  it("accepts the shipped rules", () => {
    const r = loadRules(rules, { catalogKeys: new Set(Object.keys(config.catalogs.en)) });
    expect(r.ok).toBe(true);
  });
});

describe("event type validation (WH-03)", () => {
  const def = (type: string) => eventTypes.find((e) => e.type === type);
  it("accepts a sample and rejects a bad value", () => {
    const temp = def("wh.temp");
    const bottle = def("wh.feed_bottle");
    if (!temp || !bottle) throw new Error("missing type");
    expect(validateEvent(temp, { tenthsC: 385, method: "ear", ageBand: "under3m" }).ok).toBe(true);
    expect(validateEvent(temp, { tenthsC: 99999, method: "ear", ageBand: "under3m" }).ok).toBe(false);
    expect(validateEvent(temp, { tenthsC: 385, method: "ear" }).ok).toBe(false);
    expect(validateEvent(bottle, { amount: 90, unit: "ml" }).ok).toBe(true);
    expect(validateEvent(bottle, { amount: 0, unit: "ml" }).ok).toBe(false);
  });
  it("has no free-text field", () => {
    for (const e of eventTypes) for (const f of e.fields) expect(["count", "value", "choice", "flag", "checklist"]).toContain(f.kind);
  });
});

describe("citation build step (WH-05)", () => {
  it("fails when a referenced quote is not verified", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "wh-cit-"));
    const bad = quotes.map((q) => (q.id === "Q-010" ? { ...q, verified: false } : q));
    fs.writeFileSync(path.join(dir, "q.json"), JSON.stringify(bad));
    const run = () =>
      execFileSync(process.execPath, [
        fileURLToPath(new URL("../scripts/gen-citations.mjs", import.meta.url)),
        `--quotes=${path.join(dir, "q.json")}`,
        `--out=${path.join(dir, "out.ts")}`,
      ], { stdio: "pipe" });
    expect(run).toThrow(/not verified/);
    expect(fs.existsSync(path.join(dir, "out.ts"))).toBe(false);
  });
});

describe("import boundary (WH-02)", () => {
  it("rejects a planted import from the other app and from skeleton internals", async () => {
    const eslint = new ESLint({ cwd: fileURLToPath(new URL("../../../", import.meta.url)) });
    const file = fileURLToPath(new URL("../src/planted.ts", import.meta.url));
    for (const src of ['import "../../../apps/dengue-vigil/src/config";', 'import "../../../skeleton/src/index";']) {
      const [res] = await eslint.lintText(src + "\n", { filePath: file });
      expect(res?.messages.some((m) => m.ruleId === "no-restricted-imports")).toBe(true);
    }
  });
});