// UI v2 Run B evidence: Dengue Vigil in the new tokens, fonts and themes, into docs/design/ui-v2/compare/run-b/.
// Usage: serve the DV build (PORT=4172, see tools/e2e/playwright.config.mjs), then: node tools/e2e/shots-run-b.mjs [dvUrl]
// Names: {app}-{screen}-{width}x{height}-{lang}-{theme}.png. The day shots fake the time to noon, so Auto picks day.
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

const DV = process.argv[2] ?? "http://localhost:4172/";
const dir = fileURLToPath(new URL("../../docs/design/ui-v2/compare/run-b/", import.meta.url));
mkdirSync(dir, { recursive: true });
const S = { width: 360, height: 640 };
const M = { width: 390, height: 844 };
const NOON = new Date("2026-12-03T12:00:00+06:00");
const browser = await chromium.launch();

async function open(base, viewport, opts = {}) {
  const ctx = await browser.newContext({ viewport, locale: opts.locale ?? "en-US", colorScheme: opts.scheme ?? "light", timezoneId: "Asia/Dhaka" });
  const page = await ctx.newPage();
  if (opts.noon) await page.clock.install({ time: NOON });
  await page.goto(base);
  await page.locator(".vk-frame").waitFor();
  return { ctx, page };
}
const shot = (page, name) => page.screenshot({ path: `${dir}${name}.png` });
const settle = (page) => page.waitForTimeout(450);
const fonts = (page) => page.evaluate(() => document.fonts.ready.then(() => true));
/** Waits out the undo window (10 s) and closes the offline-ready notice, for shots of the screen alone. */
async function clearToasts(page) {
  const undo = page.locator(".vk-toast:has(.vk-toast-ring)");
  const notice = page.locator(".vk-toast:not(:has(.vk-toast-ring))");
  await undo.waitFor({ timeout: 3000 }).catch(() => undefined);
  await undo.waitFor({ state: "detached", timeout: 15_000 });
  await notice.waitFor({ timeout: 8000 }).catch(() => undefined);
  if (await notice.count()) await notice.locator("button").click();
  await page.locator(".vk-toast").waitFor({ state: "detached" });
}

/** DV: first run, a child, fever started today, fever came down. Returns on Today. */
async function dvSetup(page, lang) {
  await page.locator("main section.vk-panel > .vk-primary").click();
  if (lang === "bn") {
    await page.locator('.dv-lang button[lang="bn"]').click();
  }
  await page.locator(".dv-setup .dv-tile").first().click();
  await page.locator(".dv-grid .dv-tile").first().click();
  await page.locator(".dv-watch .dv-cta").click();
  await page.locator(".dv-confirm .vk-primary").click();
  await page.locator(".dv-elapsed").waitFor();
  await clearToasts(page);
}


// English, day: Today at 390 x 844 and the More sheet.
{
  const { ctx, page } = await open(DV, M, { noon: true });
  await dvSetup(page, "en");
  await page.evaluate(() => window.scrollTo(0, 0));
  await fonts(page);
  await shot(page, "dv-today-390x844-en-day");
  await page.locator('[data-dock="more"]').click();
  await settle(page);
  await shot(page, "dv-more-390x844-en-day");
  await ctx.close();
}
// English, night: the device asks for dark.
{
  const { ctx, page } = await open(DV, M, { scheme: "dark" });
  await dvSetup(page, "en");
  await page.evaluate(() => window.scrollTo(0, 0));
  await fonts(page);
  await shot(page, "dv-today-390x844-en-night");
  await ctx.close();
}
// Bangla, day, 390 x 844.
{
  const { ctx, page } = await open(DV, M, { locale: "bn-BD", noon: true });
  await dvSetup(page, "bn");
  await page.evaluate(() => window.scrollTo(0, 0));
  await fonts(page);
  await shot(page, "dv-today-390x844-bn-day");
  await ctx.close();
}
// Bangla, night, 360 x 640.
{
  const { ctx, page } = await open(DV, S, { locale: "bn-BD", scheme: "dark" });
  await dvSetup(page, "bn");
  await page.evaluate(() => window.scrollTo(0, 0));
  await fonts(page);
  await shot(page, "dv-today-360x640-bn-night");
  await ctx.close();
}
await browser.close();