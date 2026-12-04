// UI v2 Run C1 revised evidence (UI2-05R, DV revision R2): Dengue Vigil Today in the new look, into
// docs/design/ui-v2/compare/run-c1r/. Names: {app}-{screen}-{width}x{height}-{lang}-{theme}[-state].png.
// Usage: serve the DV build on PORT=4172 (node tools/serve/server.mjs apps/dengue-vigil/dist), then:
//   node tools/e2e/shots-run-c1.mjs [dvUrl]
// Demo state, as in the reference PNGs: Rahim, illness day 5 (fever started Sun 03:00), the fever came down Tue 8:40 pm,
// checks every 60 min, last check 3:10 am, now Thu 3:52 am (31 h 12 m). The past state is 52 h 20 m (Fri 1:00 am).
// The clock is faked in Asia/Dhaka; the theme is chosen in Settings so day shots stay day at night hours.
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

const DV = process.argv[2] ?? "http://localhost:4172/";
const dir = fileURLToPath(new URL("../../docs/design/ui-v2/compare/run-c1r/", import.meta.url));
mkdirSync(dir, { recursive: true });
const S = { width: 360, height: 640 };
const M = { width: 390, height: 844 };
const START = "2026-11-29T03:00:00+06:00"; // Sunday, illness day 1
const hms = (h, m, s) => ((h * 60 + m) * 60 + s) * 1000;
const browser = await chromium.launch();

async function open(viewport, locale = "en-US") {
  const ctx = await browser.newContext({ viewport, locale, colorScheme: "light", timezoneId: "Asia/Dhaka", deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  await page.clock.install({ time: new Date(START) });
  await page.goto(`${DV}watch/`);
  await page.locator(".vk-frame").waitFor();
  return { ctx, page };
}
const shot = async (page, name) => {
  await page.evaluate(() => globalThis.document.fonts.ready.then(() => globalThis.scrollTo(0, 0)));
  await page.clock.fastForward(2_000); // let the arc and Spark entrances finish
  await page.screenshot({ path: `${dir}${name}.png` });
};
/** Closes the undo toast and the offline-ready notice. */
async function clearToasts(page) {
  await page.clock.fastForward(11_000);
  // Only the offline-ready notice (no countdown ring). Never press Undo.
  const notice = page.locator(".vk-toast:not(:has(circle)) button");
  if (await notice.count()) await notice.first().click().catch(() => undefined);
}
async function theme(page, choice) {
  await page.locator('[data-dock="more"]').click();
  await page.locator('[data-row="settings"]').click();
  await page.locator("fieldset.vk-field").last().locator("button").nth(choice === "day" ? 0 : 1).click();
}
async function rename(page, name) {
  await page.locator("button.dv-circle").click();
  await page.locator("main input").first().fill(name);
  await page.locator("main input").first().locator("xpath=following::button[1]").click();
}
/** First run, the name Rahim, a child, illness started now (Sunday 3 am); then the clock runs to the fever break. */
async function setup(page, { mode = "day", brk = true, interval = true } = {}) {
  await page.locator("main section.vk-panel > .vk-primary").click();
  await rename(page, "Rahim");
  await theme(page, mode);
  await page.locator('[data-dock="home"]').click();
  await page.locator(".dv-setup .dv-tile").first().click();
  await page.locator(".dv-grid .dv-tile").first().click();
  await clearToasts(page);
  if (!brk) return;
  await page.clock.fastForward(hms(65, 40, 0)); // Tue 8:40 pm
  await page.locator(".dv-hero .dv-primary").click();
  await page.locator(".dv-confirm .vk-primary").click();
  await page.locator(".dv-wbox").waitFor();
  if (interval) await page.locator(".dv-hero .vk-pill").nth(1).click(); // every 60 min
  await clearToasts(page);
}
async function check(page) {
  await page.locator('[data-dock="signs"]').click();
  await page.locator(".dv-check .dv-cta").click();
  await page.locator('[data-dock="home"]').click();
  await clearToasts(page);
}

// 1. English day, open: 31 h 12 m, last check 42 min ago. At 390 x 844 and 360 x 640.
for (const [vp, size] of [[M, "390x844"], [S, "360x640"]]) {
  const { ctx, page } = await open(vp);
  await setup(page);
  await page.clock.fastForward(hms(30, 18, 0)); // Thu 3:10 am, with the toast wait above
  await check(page);
  await page.clock.fastForward(hms(0, 41, 30));
  await shot(page, `dv-today-${size}-en-day`);
  await ctx.close();
}

// 2. Bangla day, check due: the last check 60 min ago or more.
{
  const { ctx, page } = await open(M, "bn-BD");
  await setup(page);
  await page.clock.fastForward(hms(30, 18, 0));
  await check(page);
  await page.clock.fastForward(hms(1, 12, 0));
  await shot(page, "dv-today-390x844-bn-day-due");
  await ctx.close();
}

// 3. English night, past 48 h: 52 h 20 m, last check 15 min ago.
{
  const { ctx, page } = await open(M);
  await setup(page, { mode: "night" });
  await page.clock.fastForward(hms(52, 3, 0));
  await check(page);
  await page.clock.fastForward(hms(0, 14, 30));
  await shot(page, "dv-today-390x844-en-night-past");
  await ctx.close();
}

// 4. English day, before the fever break: illness day 4.
{
  const { ctx, page } = await open(M);
  await setup(page, { brk: false });
  await page.clock.fastForward(hms(72, 0, 0));
  await shot(page, "dv-today-390x844-en-day-before");
  await ctx.close();
}
await browser.close();
console.log(`shots-run-c1: wrote ${dir}`);
