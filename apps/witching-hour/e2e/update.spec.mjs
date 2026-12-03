/* global URL, setTimeout, process, navigator */
// SK-UPD: a new service worker arriving while a sheet is open must not close the sheet or show the update button until the sheet closes.
// Serves build A, opens the bottle sheet, swaps to build B (changed sw.js) and asks the browser to check for an update.
import { test, expect } from "@playwright/test";
import { spawn } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { startApp } from "../../../tools/e2e/helpers.mjs";

const root = fileURLToPath(new URL("../../..", import.meta.url));
const PORT = "4183";
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

test("an update waits for the open sheet to close", async ({ browser }) => {
  test.skip(process.env.E2E_LIVE === "1" || !!process.env.E2E_WH_URL, "needs the local build");
  const tmp = mkdtempSync(join(tmpdir(), "upd-"));
  const a = join(tmp, "a");
  const b = join(tmp, "b");
  const dist = join(root, "apps/witching-hour/dist");
  cpSync(dist, a, { recursive: true });
  cpSync(dist, b, { recursive: true });
  const swB = join(b, "sw.js");
  writeFileSync(swB, readFileSync(swB, "utf8").replace(/const CACHE = "([^"]+)"/, 'const CACHE = "$1-next"'));
  const serve = (dir) => spawn(process.execPath, [join(root, "tools/serve/server.mjs"), dir], { env: { ...process.env, PORT }, stdio: "ignore" });
  let srv = serve(a);
  const ctx = await browser.newContext({ baseURL: `http://localhost:${PORT}/`, serviceWorkers: "allow", viewport: { width: 390, height: 844 } });
  try {
    await wait(800);
    const page = await ctx.newPage();
    await page.goto("./");
    await startApp(page);
    await page.reload();
    await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
    await page.getByRole("button", { name: "Bottle" }).click();
    const sheet = page.locator(".vk-sheet");
    await expect(sheet).toBeVisible();

    srv.kill();
    await wait(500);
    srv = serve(b);
    await wait(800);
    await page.evaluate(async () => (await navigator.serviceWorker.getRegistration())?.update());
    await page.waitForFunction(async () => (await navigator.serviceWorker.getRegistration())?.waiting != null, undefined, { timeout: 15_000 });
    await wait(500);
    const update = page.getByRole("button", { name: "Update ready" });
    await expect(sheet).toBeVisible();
    await expect(update).toHaveCount(0);

    await page.getByRole("button", { name: "Cancel" }).click();
    await expect(update).toBeVisible();
  } finally {
    srv.kill();
    await ctx.close();
  }
});
