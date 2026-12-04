// Demo-kit screenshots from the live URLs at 390x844 and 1280x800 into docs/demo/screens/live-*.png.
// Usage: node tools/e2e/shots-live.mjs
import { chromium } from "@playwright/test";
import { fileURLToPath } from "node:url";
import { langButtons, navButtons, openSettings } from "./helpers.mjs";

const WH = "https://witching-hour-production-abcea114.up.railway.app/";
const DV = "https://dengue-vigil-production.up.railway.app/";
const out = (n) => fileURLToPath(new URL(`../../docs/demo/screens/live-${n}.png`, import.meta.url));
const SIZES = [
  ["390x844", { width: 390, height: 844 }],
  ["1280x800", { width: 1280, height: 800 }],
];
const start = (page) => page.locator("main section.vk-panel > .vk-primary").click();

const browser = await chromium.launch();
for (const [label, viewport] of SIZES) {
  // Witching Hour: first run, then the demo night on every tab.
  let ctx = await browser.newContext({ viewport, reducedMotion: "reduce" });
  let page = await ctx.newPage();
  await page.goto(WH);
  await page.locator(".vk-frame").waitFor();
  await page.screenshot({ path: out(`wh-firstrun-${label}`) });
  await page.goto(`${WH}?demo=1`);
  await page.getByText(/Demo night\./).waitFor();
  const whTabs = await navButtons(page).count();
  for (let i = 0; i < whTabs; i++) {
    await navButtons(page).nth(i).click();
    await page.waitForTimeout(300);
    await page.screenshot({ path: out(`wh-tab${i + 1}-${label}`) });
  }
  await ctx.close();

  // Dengue Vigil: per language, first run, set up a patient on day 1, then every tab.
  for (const [lng, idx] of [["bn", 1], ["en", 0]]) {
    ctx = await browser.newContext({ viewport, reducedMotion: "reduce" });
    page = await ctx.newPage();
    await page.goto(`${DV}watch/`);
    await page.locator(".vk-frame").waitFor();
    await start(page);
    await openSettings(page);
    await langButtons(page).nth(idx).click();
    await page.reload();
    await page.locator(".vk-frame").waitFor();
    await navButtons(page).first().click();
    await page.locator(".dv-actions button, main button").first().waitFor();
    await page.screenshot({ path: out(`dv-${lng}-setup-${label}`) });
    // Setup: who (first choice) and when the fever started (first date choice, "Today").
    const choices = page.locator("main button");
    await choices.nth(0).click();
    await page.getByRole("button", { name: /^(Today|আজ)$/ }).click().catch(() => {});
    await page.waitForTimeout(300);
    const dvTabs = await navButtons(page).count();
    for (let i = 0; i < dvTabs; i++) {
      await navButtons(page).nth(i).click();
      await page.waitForTimeout(300);
      await page.screenshot({ path: out(`dv-${lng}-tab${i + 1}-${label}`) });
    }
    await ctx.close();
  }
}
await browser.close();
