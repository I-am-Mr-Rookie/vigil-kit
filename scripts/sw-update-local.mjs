// Local check of the in-tab update path: serve build A, open it, swap to build B (sw.js changed) on the same port,
// reload the open tab, expect the "Update ready" button, tap it, expect the page to run under the new worker.
// Usage: node scripts/sw-update-local.mjs apps/witching-hour/dist
import { chromium } from "@playwright/test";
import { spawn } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const src = process.argv[2];
const tmp = mkdtempSync(join(tmpdir(), "swu-"));
const a = join(tmp, "a");
const b = join(tmp, "b");
cpSync(src, a, { recursive: true });
cpSync(src, b, { recursive: true });
const swB = join(b, "sw.js");
writeFileSync(swB, readFileSync(swB, "utf8").replace(/const CACHE = "([^"]+)"/, 'const CACHE = "$1-next"'));
const PORT = "4199";
const serve = (dir) => spawn(process.execPath, ["tools/serve/server.mjs", dir], { env: { ...process.env, PORT }, stdio: "ignore" });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

let srv = serve(a);
await wait(800);
const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(`http://localhost:${PORT}/`);
await page.evaluate(() => navigator.serviceWorker.ready);
await page.reload();
await wait(1000);
const cacheOf = () => page.evaluate(() => caches.keys());
console.log("A caches", await cacheOf());
srv.kill();
await wait(500);
srv = serve(b);
await wait(800);
await page.reload();
const btn = page.getByRole("button", { name: /Update ready|নতুন সংস্করণ প্রস্তুত/ });
const shownFirstRun = await btn.waitFor({ timeout: 10000 }).then(() => true, () => false);
let shown = shownFirstRun;
if (!shown) {
  // The button may live in the app bar, which appears after Start.
  await page.getByRole("button", { name: /^(Start|শুরু করুন)/ }).first().click().catch(() => {});
  shown = await btn.waitFor({ timeout: 10000 }).then(() => true, () => false);
}
let ok = false;
if (shown) {
  await Promise.all([page.waitForEvent("load", { timeout: 15000 }).catch(() => {}), btn.click()]);
  await wait(1500);
  const keys = await cacheOf();
  ok = keys.some((k) => k.endsWith("-next")) && !keys.some((k) => k.startsWith("vigil-") && !k.endsWith("-next"));
  console.log("B caches", keys);
}
console.log(src, `button on first run=${shownFirstRun}`, `button=${shown}`, ok ? "UPDATED" : "FAILED");
await browser.close();
srv.kill();
process.exit(ok ? 0 : 1);
