// Counterexample archive (SK-44, P-SK-18). A failing property writes its shrunk input to a JSON file;
// `replayAll` runs every archived file as a plain test against the registered predicate.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import fc from "fast-check";

export type Predicate<T> = (value: T) => void | Promise<void>;
export interface Archived {
  readonly name: string;
  readonly seed: number;
  readonly path: string | null;
  readonly counterexample: unknown;
}

const registry = new Map<string, Predicate<never>>();

/** Default archive folder; tests may point `VIGIL_REGRESSION_DIR` elsewhere. */
export const regressionDir = (): string =>
  process.env["VIGIL_REGRESSION_DIR"] ?? join(import.meta.dirname, "..", "test", "regressions");

/** Registers `pred` under `name` so archived files can be replayed. */
export function registerRegression<T>(name: string, pred: Predicate<T>): void {
  registry.set(name, pred as Predicate<never>);
}

/**
 * Runs the property. On failure: writes `<dir>/<name>.json`, then throws with the seed and shrunk counterexample.
 * Inputs must be JSON-safe (plain data), which every skeleton arbitrary is.
 */
export async function runArchived<T>(name: string, arb: fc.Arbitrary<T>, pred: Predicate<T>, runs: number): Promise<void> {
  registerRegression(name, pred);
  const r = await fc.check(fc.asyncProperty(arb, async (v) => pred(v)), { numRuns: runs });
  if (!r.failed) return;
  const entry: Archived = { name, seed: r.seed, path: r.counterexamplePath, counterexample: r.counterexample?.[0] ?? null };
  mkdirSync(regressionDir(), { recursive: true });
  writeFileSync(join(regressionDir(), `${name}.json`), `${JSON.stringify(entry, null, 2)}\n`);
  throw new Error(`property ${name} failed. seed=${String(r.seed)} counterexample=${JSON.stringify(entry.counterexample)}`);
}

/** Replays every archived file. Returns the names replayed. Throws on the first one that fails or has no registered property. */
export async function replayAll(dir: string = regressionDir()): Promise<string[]> {
  let files: string[] = [];
  try {
    files = readdirSync(dir).filter((f) => f.endsWith(".json"));
  } catch {
    return [];
  }
  for (const f of files) {
    const entry = JSON.parse(readFileSync(join(dir, f), "utf8")) as Archived;
    const pred = registry.get(entry.name);
    if (pred === undefined) throw new Error(`regression ${entry.name}: no registered property`);
    await (pred as Predicate<unknown>)(entry.counterexample);
  }
  return files;
}
