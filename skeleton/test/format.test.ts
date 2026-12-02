import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { asInstant, makeFormatter, MS_PER_MINUTE, type Translate } from "../src/index.js";
import { arbInstant, fcRuns } from "../testing/index.js";

// Formatter is owned by SK-C (SK-51). These tests cover the SK-16 acceptance: offsets, digit style, P-SK-9 formatting part.
const t: Translate = (key, p) => (key === "core.time.ago" ? `${String(p?.["d"])} ago` : key);

describe("time formatting (SK-16)", () => {
  it("absolute applies the offset to the date and time", () => {
    const f = makeFormatter("en", "western", t);
    const at = asInstant(Date.UTC(2026, 11, 3, 21, 5));
    expect(f.absolute(at, 0)).toBe("2026-12-03 21:05");
    expect(f.absolute(at, 360)).toBe("2026-12-04 03:05");
    expect(f.absolute(at, -90)).toBe("2026-12-03 19:35");
  });

  it("Bangla native digits only for bn; Western digits when asked", () => {
    const at = asInstant(Date.UTC(2026, 11, 3, 21, 5));
    expect(makeFormatter("bn", "native", t).absolute(at, 0)).toBe("২০২৬-১২-০৩ ২১:০৫");
    expect(makeFormatter("bn", "western", t).absolute(at, 0)).toBe("2026-12-03 21:05");
    expect(makeFormatter("en", "native", t).number(1907)).toBe("1907");
    expect(makeFormatter("bn", "native", t).number(1907)).toBe("১৯০৭");
  });

  it("P-SK-9 (formatting-only part): absolute maps back to the same minute for any offset", () => {
    const f = makeFormatter("en", "western", t);
    fc.assert(
      fc.property(arbInstant, fc.integer({ min: -720, max: 840 }), (at, tz) => {
        const m = /^(\d+)-(\d\d)-(\d\d) (\d\d):(\d\d)$/.exec(f.absolute(at, tz));
        expect(m).not.toBeNull();
        const [, y, mo, d, h, mi] = (m ?? []).map(Number);
        const back = Date.UTC(y ?? 0, (mo ?? 1) - 1, d, h, mi) - tz * MS_PER_MINUTE;
        expect(back).toBe(Math.floor(at / MS_PER_MINUTE) * MS_PER_MINUTE);
      }),
      { numRuns: fcRuns() },
    );
  });
});
