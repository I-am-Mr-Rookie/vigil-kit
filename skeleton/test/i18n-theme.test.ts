import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { asDuration, asInstant, makeTranslator, missingKeys, pendingReview, type Catalogs } from "../src/index.js";
import { coreCatalogs, withCore } from "../src/i18n/core.js";
import { loadLangPrefs, saveDigits, saveLang, type MetaStore } from "../src/i18n/prefs.js";
import { makeFormatter } from "../src/time/format.js";
import { contrastReport, contrastRatio, neutralTheme } from "../ui/theme.js";
import { fcRuns } from "../testing/index.js";

const memMeta = (): MetaStore & { data: Map<string, unknown> } => {
  const data = new Map<string, unknown>();
  return {
    data,
    getMeta: <T,>(k: string) => Promise.resolve((data.get(k) ?? null) as T | null),
    setMeta: (k, v) => {
      data.set(k, v);
      return Promise.resolve();
    },
  };
};

describe("SK-50 catalogs (P-SK-20)", () => {
  it("core catalogs have the same keys in both languages", () => {
    expect(missingKeys(coreCatalogs)).toEqual([]);
  });
  it("missingKeys finds keys present in one language only", () => {
    const c: Catalogs = { en: { a: { text: "a", status: "reviewed" } }, bn: {} };
    expect(missingKeys(c)).toEqual([{ lang: "bn", key: "a" }]);
  });
  it("pendingReview is true iff a shown clinical key is draft", () => {
    const c: Catalogs = {
      en: {},
      bn: {
        x: { text: "x", status: "draft", clinical: true },
        y: { text: "y", status: "draft" },
        z: { text: "z", status: "source-verbatim", clinical: true },
      },
    };
    expect(pendingReview(c, "bn", ["x"])).toBe(true);
    expect(pendingReview(c, "bn", ["y", "z"])).toBe(false);
    expect(pendingReview(c, "bn", [])).toBe(false);
  });
  it("withCore lets the app override core text", () => {
    const m = withCore({ en: { "core.ok": { text: "Fine", status: "reviewed" } }, bn: {} });
    expect(m.en["core.ok"]?.text).toBe("Fine");
    expect(m.bn["core.ok"]).toBeDefined();
  });
  it("translator reports a missing key and returns it", () => {
    const seen: string[] = [];
    const t = makeTranslator("en", coreCatalogs, (k) => seen.push(k));
    expect(t("nope")).toBe("nope");
    expect(seen).toEqual(["nope"]);
    expect(t("core.time.ago", { d: "5 min" })).toBe("5 min ago");
  });
  it("language and digit style persist through meta", async () => {
    const s = memMeta();
    expect(await loadLangPrefs(s, "en")).toEqual({ lang: "en", digits: "native" });
    await saveLang(s, "bn");
    await saveDigits(s, "western");
    expect(await loadLangPrefs(s, "en")).toEqual({ lang: "bn", digits: "western" });
    s.data.set("core.lang", "xx");
    expect((await loadLangPrefs(s, "en")).lang).toBe("en");
  });
});

describe("SK-51 formatter", () => {
  const en = makeFormatter("en", "native", makeTranslator("en", coreCatalogs, () => undefined));
  const bn = makeFormatter("bn", "native", makeTranslator("bn", coreCatalogs, () => undefined));
  const bnW = makeFormatter("bn", "western", makeTranslator("bn", coreCatalogs, () => undefined));
  it("formats durations", () => {
    expect(en.duration(asDuration(125 * 60_000))).toBe("2 h 05 min");
    expect(en.duration(asDuration(42 * 60_000))).toBe("42 min");
  });
  it("uses Bangla digits when native, Western when asked", () => {
    expect(bn.number(1234)).toBe("\u09E7\u09E8\u09E9\u09EA");
    expect(bnW.number(1234)).toBe("1234");
    expect(en.number(1234)).toBe("1234");
  });
  it("relative and absolute times", () => {
    expect(en.relative(asInstant(0), asInstant(42 * 60_000))).toBe("42 min ago");
    expect(en.relative(asInstant(10_000), asInstant(0))).toBe("just now");
    expect(en.relative(asInstant(60 * 60_000), asInstant(0))).toBe("in 1 h 00 min");
    expect(en.absolute(asInstant(0), 360)).toBe("1970-01-01 06:00");
  });
  it("native digits leave no ASCII digit in a bn number (property)", () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 1_000_000 }), (n) => !/[0-9]/.test(bn.number(n))),
      { numRuns: fcRuns() },
    );
  });
});

describe("SK-60 theme (P-SK-21)", () => {
  it("contrast of black on white is 21", () => {
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 5);
  });
  it("neutral theme passes AA on every pair", () => {
    const r = contrastReport(neutralTheme);
    expect(r.length).toBeGreaterThan(0);
    expect(r.filter((x) => !x.pass)).toEqual([]);
  });
  it("a low-contrast or non-hex colour fails", () => {
    const bad = { ...neutralTheme, color: { ...neutralTheme.color, text: "#222428" } };
    expect(contrastReport(bad).some((x) => x.pair === "text/bg" && !x.pass)).toBe(true);
    const nonHex = { ...neutralTheme, color: { ...neutralTheme.color, text: "red" } };
    expect(contrastReport(nonHex).some((x) => !x.pass)).toBe(true);
  });
});
