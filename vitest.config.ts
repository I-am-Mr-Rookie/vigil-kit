import { defineConfig } from "vitest/config";

// Fast mode: few generated cases per property. Full mode: 1,000 (tech steering).
export default defineConfig(({ mode }) => ({
  esbuild: { jsx: "automatic", jsxImportSource: "preact" },
  test: {
    testTimeout: 30_000,
    include: ["skeleton/test/**/*.test.ts", "apps/*/test/**/*.test.ts", "tools/**/*.test.ts"],
    env: { FC_RUNS: mode === "full" ? "1000" : "50" },
  },
}));