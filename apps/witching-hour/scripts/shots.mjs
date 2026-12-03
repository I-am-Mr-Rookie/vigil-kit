// DS-WH: screenshots of every Witching Hour P0 screen at 390x844 and 1280x800 into docs/demo/screens.
// Usage: serve the build (PORT=4171 npm run preview:wh), then: node apps/witching-hour/scripts/shots.mjs [baseUrl]
// One browser, one context at a time, reduced motion on so frames are stable.
/* global process, URL, document */
import { chromium } from "@playwright/test";
import { fileURLToPath } from "node:url";

const base = process.argv[2] ?? "http://localhost:4171/";
const out = (n) => fileURLToPath(new URL(`../../../docs/demo/screens/${n}.png`, import.meta.url));
const SIZES = [
  ["390x844", { width: 390, height: 844 }],
  ["1280x800", { width: 1280, height: 800 }],
];
const tab = (page, name) => page.getByRole("navigation").getByRole("button", { name, exact: true });

const browser = await chromium.launch();
for (const [label, viewport] of SIZES) {
  const ctx = await browser.newContext({ viewport, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  const shot = async (name) => {
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: out(`wh-${name}-${label}`) });
  };
  await page.goto(base);
  await page.locator(".vk-shell").waitFor();
  await shot("firstrun");
  await page.getByRole("button", { name: "Start" }).click();
  await tab(page, "Home").waitFor();
  await shot("home-empty");
  await tab(page, "Night").click();
  await shot("night-empty");
  await page.getByRole("button", { name: /Get help now/ }).click();
  await shot("help");
  await page.goto(`${base}?demo=1`);
  await page.getByText(/Demo night\./).waitFor();
  await shot("home");
  await page.getByRole("button", { name: "Bottle" }).click();
  await page.getByRole("button", { name: /Add 25/ }).click();
  await shot("bottle-sheet");
  await page.getByRole("button", { name: "Cancel" }).click();
  await page.getByRole("button", { name: "More" }).first().click();
  await shot("more");
  await page.getByRole("button", { name: "Temperature" }).click();
  await shot("temp");
  await page.getByRole("button", { name: "Cancel" }).click();
  await page.getByRole("button", { name: "Feed left" }).click();
  await shot("undo");
  // QA-WH-G4 #4: Feed done sits next to More while a breast feed runs.
  await page.getByRole("button", { name: "Feed done" }).waitFor();
  await shot("home-running");
  await tab(page, "Night").click();
  await shot("night");
  await tab(page, "Medicine").click();
  await shot("plan");
  const dose = page.getByRole("button", { name: "Log a dose now" }).first();
  if (await dose.count()) {
    await dose.click();
    await page.getByRole("alert").first().waitFor();
    await shot("dose-blocked");
  }
  await tab(page, "Handoff").click();
  await shot("handoff");
  await tab(page, "Transfer").click();
  await shot("transfer");
  await tab(page, "Settings").click();
  await page.getByRole("button", { name: "About this app" }).click();
  await shot("about");
  await ctx.close();
}

// DS-WH2: the older single-size shots, retaken in the new design under their old names (docs link to them).
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  const shot = async (name) => {
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: out(name) });
  };
  await page.goto(`${base}?demo=1`);
  await page.getByText(/Demo night\./).waitFor();
  await page.getByRole("button", { name: "Bottle" }).click();
  for (const step of ["Add 25", "Add 25", "Add 25", "Add 5", "Add 1"]) await page.getByRole("button", { name: step }).click();
  await shot("wh-bottle-steps-390");
  await page.getByRole("button", { name: "Cancel" }).click();
  await page.getByRole("button", { name: "More", exact: true }).click();
  await page.getByText("never shake your baby").scrollIntoViewIfNeeded();
  await shot("wh-more-coping-390");
  await page.getByRole("button", { name: "Temperature", exact: true }).scrollIntoViewIfNeeded();
  await page.getByRole("button", { name: "Temperature", exact: true }).click();
  await page.getByRole("button", { name: "Whole degrees C +" }).click();
  await page.getByRole("button", { name: "Whole degrees C +" }).click();
  await page.getByRole("button", { name: "Ear", exact: true }).click();
  await page.getByRole("button", { name: "Yes, or not sure" }).click();
  await page.getByRole("button", { name: "Save" }).click();
  await page.getByRole("button", { name: "Why am I seeing this?" }).first().waitFor();
  await shot("wh-temp-alert-390x844");
  await page.getByRole("button", { name: "Why am I seeing this?" }).first().click();
  await shot("wh-why-390x844");
  await tab(page, "Night").click();
  await page.getByRole("heading", { name: "Your baby's last 7 days" }).scrollIntoViewIfNeeded();
  await shot("wh-night-week-390");
  await tab(page, "Medicine").click();
  await page.getByRole("button", { name: "Log a dose now" }).first().click();
  await page.getByText(/Too soon/).waitFor();
  await shot("wh-demo-dose-blocked-390");
  await ctx.close();
}
{
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.goto(`${base}?demo=1`);
  await page.getByText(/Demo night\./).waitFor();
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: out("wh-demo-home-1280") });
  await ctx.close();
}
await browser.close();
