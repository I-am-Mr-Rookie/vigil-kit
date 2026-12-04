// Demo-kit screenshots from the live URLs at 390x844 and 1280x800 into docs/demo/screens/live-*.png.
// Usage: node tools/e2e/shots-live.mjs
import { chromium } from "@playwright/test";
import { fileURLToPath } from "node:url";
import { navButtons } from "./helpers.mjs";

const WH = "https://witching-hour.up.railway.app/";
const DV = "https://dengue-vigil.up.railway.app/";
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
  for (const lng of ["bn", "en"]) {
    ctx = await browser.newContext({ viewport, reducedMotion: "reduce" });
    page = await ctx.newPage();
    // A new visitor opens in English; ?lang=bn picks Bangla before the app boots (see chooseBangla in helpers.mjs).
    await page.goto(`${DV}watch/${lng === "bn" ? "?lang=bn" : ""}`);
    await page.locator(".vk-frame").waitFor();
    await start(page);
    await page.waitForFunction((l) => document.documentElement.lang === l, lng);
    await navButtons(page).first().click();
    // Setup: who is sick, then when the fever started ("Today").
    const adult = page.getByRole("button", { name: /^(An adult|একজন প্রাপ্তবয়স্ক)$/ });
    await adult.waitFor();
    await page.screenshot({ path: out(`dv-${lng}-setup-${label}`) });
    await adult.click();
    // Not getByRole: the dock's first item is also named "Today".
    const today = page.locator(".dv-tile").filter({ hasText: /^(Today|আজ)$/ });
    await today.click();
    await today.waitFor({ state: "detached" });
    // Let the 10 s "Fever started logged … Undo" toast run out so it does not cover the home screen.
    await page.locator(".vk-toast").first().waitFor({ state: "detached", timeout: 20_000 }).catch(() => {});
    await page.waitForTimeout(500);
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
