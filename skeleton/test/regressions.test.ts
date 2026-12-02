import { mkdtempSync, existsSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { replayAll, runArchived } from "../testing/regress.js";

describe("P-SK-18 counterexample archive (SK-44)", () => {
  it("a failing property writes a JSON file with seed and shrunk input, and the file replays", async () => {
    const dir = mkdtempSync(join(tmpdir(), "vigil-reg-"));
    process.env["VIGIL_REGRESSION_DIR"] = dir;
    try {
      const planted = (n: number): void => {
        if (n >= 7) throw new Error("planted bug");
      };
      await expect(runArchived("planted", fc.integer({ min: 0, max: 100 }), planted, 200)).rejects.toThrow(/seed=/);
      const file = join(dir, "planted.json");
      expect(existsSync(file)).toBe(true);
      expect(JSON.parse(readFileSync(file, "utf8"))).toMatchObject({ name: "planted", counterexample: 7 });
      // replay: the planted bug still fails on the archived input
      await expect(replayAll(dir)).rejects.toThrow("planted bug");
      // a fixed predicate passes on the same file
      await runArchived("planted", fc.integer({ min: 0, max: 6 }), () => undefined, 5);
      expect(await replayAll(dir)).toEqual(["planted.json"]);
    } finally {
      delete process.env["VIGIL_REGRESSION_DIR"];
    }
  });

  it("every file in test/regressions replays (none yet is fine)", async () => {
    await replayAll();
  });
});
