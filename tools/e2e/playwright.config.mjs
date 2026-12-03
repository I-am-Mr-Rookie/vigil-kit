// Playwright config. Local: serves both built apps from tools/serve. Live: set E2E_LIVE=1 (URLs from docs/demo/LIVE-URLS.md)
// or E2E_WH_URL / E2E_DV_URL. Tests under tools/e2e/specs run on both apps; apps/*/e2e specs run on their own project.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { defineConfig } from "@playwright/test";

const live = process.env.E2E_LIVE === "1";
function liveUrl(name) {
  const text = readFileSync(fileURLToPath(new URL("../../docs/demo/LIVE-URLS.md", import.meta.url)), "utf8");
  const m = new RegExp(`\\|\\s*${name}\\s*\\|\\s*(https://\\S+)`).exec(text);
  if (!m) throw new Error(`no live URL for ${name} in docs/demo/LIVE-URLS.md`);
  return m[1];
}
const APPS = [
  { id: "witching-hour", name: "Witching Hour", port: 4171, env: "E2E_WH_URL" },
  { id: "dengue-vigil", name: "Dengue Vigil", port: 4172, env: "E2E_DV_URL" },
];
const urlOf = (a) => process.env[a.env] ?? (live ? liveUrl(a.name) : `http://localhost:${a.port}`);
const only = process.env.E2E_APP; // optional: run one app id
const apps = APPS.filter((a) => !only || a.id === only);
const local = !live && !APPS.some((a) => process.env[a.env]);

export default defineConfig({
  testDir: "../..",
  testMatch: ["tools/e2e/specs/**/*.spec.mjs", "apps/*/e2e/**/*.spec.{mjs,ts}"],
  timeout: 60_000,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"]],
  use: { browserName: process.env.E2E_BROWSER ?? "chromium", // E2E_BROWSER=webkit for the iOS Safari approximation. Users are in Bangladesh. Override with E2E_TZ.
    timezoneId: process.env.E2E_TZ ?? "Asia/Dhaka", serviceWorkers: "allow", viewport: { width: 390, height: 844 } },
  projects: apps.map((a) => ({
    name: a.id,
    // apps/<id>/e2e specs belong to that app only; shared specs run on every app.
    testIgnore: ["**/.worktrees/**", "**/node_modules/**", ...APPS.filter((o) => o.id !== a.id).map((o) => `**/apps/${o.id}/e2e/**`)],
    use: { baseURL: urlOf(a) + "/" },
    metadata: { appId: a.id },
  })),
  webServer: local
    ? apps.map((a) => ({
        command: `node tools/serve/server.mjs apps/${a.id}/dist`,
        url: `http://localhost:${a.port}/healthz`,
        cwd: fileURLToPath(new URL("../..", import.meta.url)),
        env: { PORT: String(a.port) },
        reuseExistingServer: !process.env.CI,
      }))
    : undefined,
});





