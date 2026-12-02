import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { asDuration, asInstant, makeFormatter, MS_PER_HOUR, MS_PER_MINUTE, type Translate } from "../src/index.js";
import { arbInstant, fcRuns } from "../testing/index.js";

const noCatalog: Translate = (key) => key;
const mins = (n: number) => asDuration(n * MS_PER_MINUTE);

describe("time formatting (SK-16)", () => {
  it("English relative and duration use fallbacks when the catalog lacks the keys", () => {
    const f = makeFormatter("en", "western", noCatalog);
    const now = asInstant(10 * MS_PER_HOUR);
    expect(f.relative(asInstant(now - 30_000), now)).toBe("just now");
    expect(f.relative(asInstant(now - 42 * MS_PER_MINUTE), now)).toBe("42 min ago");
    expect(f.relative(asInstant(now - 135 * MS_PER_MINUTE), now)).toBe("2 h 15 min ago");
    expect(f.relative(asInstant(now + 5), now)).toBe("just now");
    expect(f.duration(mins(59))).toBe("59 min");
    expect(f.duration(mins(61))).toBe("1 h 1 min");
    expect(f.duration(asDuration(0))).toBe("0 min");
  });

  it("the app catalog wins over fallbacks", () => {
    const t: Translate = (key, p) => (key === "core.time.minAgo" ? `vor ${String(p?.["n"])} Min` : key);
    const f = makeFormatter("en", "western", t);
    expect(f.relative(asInstant(0), asInstant(5 * MS_PER_MINUTE))).toBe("vor 5 Min");
  });

  it("Bangla uses Bangla digits when native, Western digits when asked", () => {
    const now = asInstant(5 * MS_PER_HOUR);
    const at = asInstant(now - 42 * MS_PER_MINUTE);
    expect(makeFormatter("bn", "native", noCatalog).relative(at, now)).toBe("৪২ মিনিট আগে");
    expect(makeFormatter("bn", "western", noCatalog).relative(at, now)).toBe("42 মিনিট আগে");
    expect(makeFormatter("bn", "native", noCatalog).number(1907)).toBe("১৯০৭");
    expect(makeFormatter("en", "native", noCatalog).number(1907)).toBe("1907");
  });

  it("absolute shows the date and time at the given offset", () => {
    const f = makeFormatter("en", "western", noCatalog);
    const at = asInstant(Date.UTC(2026, 11, 3, 21, 5));
    expect(f.absolute(at, 0)).toBe("2026-12-03 21:05");
    expect(f.absolute(at, 360)).toBe("2026-12-04 03:05");
    expect(f.absolute(at, -90)).toBe("2026-12-03 19:35");
    expect(makeFormatter("bn", "native", noCatalog).absolute(at, 0)).toBe("২০২৬-১২-০৩ ২১:০৫");
  });

  it("P-SK-9 (formatting-only part): relative and duration ignore the offset; absolute maps back to the same instant", () => {
    const f = makeFormatter("en", "western", noCatalog);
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
