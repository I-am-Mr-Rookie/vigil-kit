// @vigil/core/testing: dev-only helpers. fast-check arbitraries and the reference model land with the property tasks.
export { FakeClock } from "../src/time/clock.js";

/** Generated cases per property: 50 in fast mode, 1,000 in full mode (set by vitest.config.ts). */
export function fcRuns(): number {
  return Number(process.env["FC_RUNS"] ?? "50");
}

export * from "./arb.js";
export { memoryStore } from "../src/storage/store.js";
