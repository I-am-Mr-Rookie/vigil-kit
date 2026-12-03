// Runs the e2e suite against the live Railway URLs listed in docs/demo/LIVE-URLS.md (or E2E_WH_URL / E2E_DV_URL).
import { spawnSync } from "node:child_process";
const r = spawnSync("npx", ["playwright", "test", "-c", "tools/e2e/playwright.config.mjs", ...process.argv.slice(2)], {
  stdio: "inherit",
  shell: true,
  env: { ...process.env, E2E_LIVE: "1" },
});
process.exit(r.status ?? 1);
