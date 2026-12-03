// Checks that a service worker updates cleanly from an old deploy to a new one.
// Usage: node scripts/sw-update-check.mjs before   (visit live URLs, save the profile)
//        node scripts/sw-update-check.mjs after    (reopen the same profile, reload, compare the main script)
import { chromium } from "@playwright/test";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const URLS = {
  wh: "https://witching-hour-production-abcea114.up.railway.app",
  dv: "https://dengue-vigil-production.up.railway.app",
};
const phase = process.argv[2];
const dir = join(tmpdir(), "rd-fg1-sw");
const stateFile = join(dir, "state.json");
mkdirSync(dir, { recursive: true });
const state = phase === "after" ? JSON.parse(readFileSync(stateFile, "utf8")) : {};
let bad = 0;
for (const [k, url] of Object.entries(URLS)) {
  const ctx = await chromium.launchPersistentContext(join(dir, k), { viewport: { width: 390, height: 844 } });
  const page = ctx.pages()[0] ?? (await ctx.newPage());
  await page.goto(url);
  await page.waitForFunction(() => navigator.serviceWorker.controller || navigator.serviceWorker.ready.then(() => true));
  await page.waitForTimeout(1500);
  const main = () => page.evaluate(() => [...document.scripts].map((s) => s.src).find((s) => s.includes("/assets/")) ?? "");
  if (phase === "before") {
    state[k] = await main();
    console.log(k, "old script", state[k]);
  } else {
    // By design the new worker waits; the shell shows an "Update ready" button, and tapping it reloads into the new version.
    await page.reload();
    const btn = page.getByRole("button", { name: /Update ready|নতুন সংস্করণ প্রস্তুত/ });
    const shown = await btn.waitFor({ timeout: 20000 }).then(() => true, () => false);
    const before = await main();
    if (shown) {
      await Promise.all([page.waitForEvent("load", { timeout: 20000 }).catch(() => {}), btn.click()]);
      await page.waitForTimeout(2000);
    }
    const now = await main();
    const ok = shown && before === state[k] && now !== state[k] && now !== "";
    if (!ok) bad++;
    console.log(k, ok ? "UPDATED" : "FAILED", `button=${shown}`, `old=${before}`, `new=${now}`);
    if (ok) await page.screenshot({ path: join(dir, `${k}-updated.png`) });
  }
  await ctx.close();
}
if (phase === "before") writeFileSync(stateFile, JSON.stringify(state));
process.exit(bad ? 1 : 0);
