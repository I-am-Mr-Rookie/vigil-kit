import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { autoTheme, localMinutes } from "../ui/theme.js";
import { resolveTheme } from "../ui/ThemeSwitch.js";

const RUNS = Number(process.env["FC_RUNS"] ?? 50);
const at = (h: number, m: number): number => h * 60 + m;

// P-U2-11: night when the device prefers dark, or the local time is from 18:00 up to 06:00.
describe("auto theme (P-U2-11)", () => {
  it("worked examples", () => {
    expect(autoTheme(false, at(17, 59))).toBe("day");
    expect(autoTheme(false, at(18, 0))).toBe("night");
    expect(autoTheme(false, at(5, 59))).toBe("night");
    expect(autoTheme(false, at(6, 0))).toBe("day");
    expect(autoTheme(false, at(0, 0))).toBe("night");
    expect(autoTheme(false, at(12, 0))).toBe("day");
  });

  it("property: matches the interval definition for every minute and both scheme values", () => {
    fc.assert(
      fc.property(fc.boolean(), fc.integer({ min: 0, max: 1439 }), (dark, m) => {
        const night = dark || (m >= 1080 && m < 1440) || (m >= 0 && m < 360);
        expect(autoTheme(dark, m)).toBe(night ? "night" : "day");
      }),
      { numRuns: RUNS },
    );
  });

  it("a dark device scheme is night at any time", () => {
    for (let m = 0; m < 1440; m++) expect(autoTheme(true, m)).toBe("night");
  });

  it("local minutes follow the injected offset, also across midnight and before 1970", () => {
    expect(localMinutes(0, 0)).toBe(0);
    expect(localMinutes(0, 360)).toBe(360);
    expect(localMinutes(0, -60)).toBe(1380);
    expect(localMinutes(-60_000, 0)).toBe(1439);
    fc.assert(
      fc.property(fc.integer({ min: -1e13, max: 1e13 }), fc.integer({ min: -720, max: 840 }), (ms, tz) => {
        const m = localMinutes(ms, tz);
        expect(m).toBeGreaterThanOrEqual(0);
        expect(m).toBeLessThan(1440);
      }),
      { numRuns: RUNS },
    );
  });

  it("a saved Day or Night ignores the device and the time; Auto follows them", () => {
    expect(resolveTheme("day", true, at(23, 0))).toBe("day");
    expect(resolveTheme("night", false, at(12, 0))).toBe("night");
    expect(resolveTheme("auto", false, at(12, 0))).toBe("day");
    expect(resolveTheme("auto", true, at(12, 0))).toBe("night");
  });
});
