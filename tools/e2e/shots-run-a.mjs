// UI v2 Run A evidence: screenshots of the built apps in the new frame, into docs/design/ui-v2/compare/run-a/.
// Usage: serve both builds (PORT=4171 WH, PORT=4172 DV, see tools/e2e/playwright.config.mjs), then:
//   node tools/e2e/shots-run-a.mjs [whUrl] [dvUrl]
// Names: {app}-{screen}-{width}x{height}-{lang}-{theme}.png
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

const WH = process.argv[2] ?? "http://localhost:4171/";
const DV = process.argv[3] ?? "http://localhost:4172/";
const dir = fileURLToPath(new URL("../../docs/design/ui-v2/compare/run-a/", import.meta.url));
mkdirSync(dir, { recursive: true });
const S = { width: 360, height: 640 };
const M = { width: 390, height: 844 };
const browser = await chromium.launch();

async function open(base, viewport, opts = {}) {
  const ctx = await browser.newContext({ viewport, locale: opts.locale ?? "en-US", colorScheme: opts.scheme ?? "light", timezoneId: "Asia/Dhaka" });
  const page = await ctx.newPage();
  await page.goto(base);
  await page.locator(".vk-frame").waitFor();
  return { ctx, page };
}
const shot = (page, name) => page.screenshot({ path: `${dir}${name}.png` });
const settle = (page) => page.waitForTimeout(450); // let the T5 sheet rise finish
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

// Dengue Vigil, English, day: Today at both sizes, More, toast.
for (const [size, vp] of [["360x640", S], ["390x844", M]]) {
  const { ctx, page } = await open(DV, vp);
  await dvSetup(page, "en");
  await page.evaluate(() => window.scrollTo(0, 0));
  await shot(page, `dv-today-${size}-en-day`);
  if (size === "390x844") {
    await page.locator('[data-dock="more"]').click();
    await settle(page);
    await shot(page, `dv-more-${size}-en-day`);
    await page.keyboard.press("Escape");
    await settle(page);
    await page.locator('[data-dock="log"]').click();
    await page.locator(".dv-actions button").first().click();
    await page.locator(".vk-toast").waitFor();
    await page.waitForTimeout(1500);
    await shot(page, `dv-toast-${size}-en-day`);
  }
  await ctx.close();
}
// Dengue Vigil, Bangla, day, 360 x 640.
{
  const { ctx, page } = await open(DV, S, { locale: "bn-BD" });
  await dvSetup(page, "bn");
  await page.evaluate(() => window.scrollTo(0, 0));
  await shot(page, "dv-today-360x640-bn-day");
  await ctx.close();
}
// Dengue Vigil, English, night, 390 x 844 (the device asks for dark).
{
  const { ctx, page } = await open(DV, M, { scheme: "dark" });
  await dvSetup(page, "en");
  await page.evaluate(() => window.scrollTo(0, 0));
  await shot(page, "dv-today-390x844-en-night");
  await ctx.close();
}
// Witching Hour (one candlelit theme, English only): Tonight at both sizes, More, toast.
for (const [size, vp] of [["360x640", S], ["390x844", M]]) {
  const { ctx, page } = await open(WH, vp);
  await page.locator("main section.vk-panel > .vk-primary").click();
  await page.locator('[data-dock="home"]').waitFor();
  // The offline-ready notice arrives once the service worker is ready; close it for the screen shot.
  await page.locator(".vk-toast").waitFor({ timeout: 8000 }).catch(() => undefined);
  if (await page.locator(".vk-toast button").count()) await page.locator(".vk-toast button").click();
  await shot(page, `wh-tonight-${size}-en-night`);
  if (size === "390x844") {
    await page.locator('[data-dock="more"]').click();
    await settle(page);
    await shot(page, `wh-more-${size}-en-night`);
    await page.keyboard.press("Escape");
    await settle(page);
    await page.getByRole("button", { name: "Wet diaper" }).click();
    await page.locator(".vk-toast").waitFor();
    await page.waitForTimeout(1500);
    await shot(page, `wh-toast-${size}-en-night`);
  }
  await ctx.close();
}
await browser.close();
console.log(`screenshots in ${dir}`);
