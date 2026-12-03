// Dengue Vigil screenshots of the P0 screens into docs/demo/screens (DS-DV).
// Usage: serve the build (PORT=4172 node tools/serve/server.mjs apps/dengue-vigil/dist), then:
//   node apps/dengue-vigil/scripts/shots.mjs [baseUrl] [only-combo-label]
// One browser, one context at a time (memory). Uses real time, so the watch shows a few seconds elapsed.
import { chromium } from "@playwright/test";
import process from "node:process";
import { URL, fileURLToPath } from "node:url";

const base = process.argv[2] ?? "http://localhost:4172/";
const only = process.argv[3];
const out = (n) => process.env.DV_SHOTS_DIR ? `${process.env.DV_SHOTS_DIR}/${n}.png` : fileURLToPath(new URL(`../../../docs/demo/screens/${n}.png`, import.meta.url));
const PHONE = { width: 390, height: 844 };
const SMALL = { width: 360, height: 640 };
const DESK = { width: 1280, height: 800 };
// DV_SHOTS_360=1 adds the 360x640 regression pass (write it to DV_SHOTS_DIR; those shots are not kept in the repo).
const COMBOS = [
  ["bn-night-390", "bn", "night", PHONE],
  ["en-night-390", "en", "night", PHONE],
  ["bn-day-390", "bn", "day", PHONE],
  ["en-day-390", "en", "day", PHONE],
  ["bn-night-1280", "bn", "night", DESK],
  ["en-day-1280", "en", "day", DESK],
  ...(process.env.DV_SHOTS_360 ? [["bn-night-360", "bn", "night", SMALL], ["en-night-360", "en", "night", SMALL], ["bn-day-360", "bn", "day", SMALL], ["en-day-360", "en", "day", SMALL]] : []),
].filter((c) => !only || c[0] === only);

const L = {
  bn: { start: "শুরু করুন", child: "একটি শিশু", days: "২ দিন আগে" },
  en: { start: "Start", child: "A child", days: "2 days ago" },
};
const nav = (page) => page.locator("nav.vk-nav button");

const browser = await chromium.launch();
for (const [label, lang, theme, viewport] of COMBOS) {
  // The app picks day colors when the device prefers light.
  const ctx = await browser.newContext({ viewport, reducedMotion: "reduce", colorScheme: theme === "day" ? "light" : "dark" });
  const page = await ctx.newPage();
  const shot = async (name, keepScroll = name === "undo") => {
    if (!keepScroll) await page.locator(".vk-main").evaluate((m) => m.scrollTo(0, 0));
    await page.waitForTimeout(150);
    await page.screenshot({ path: out(`dv-${name}-${label}`) });
  };
  // ?lang= picks the language before first run (DV-LANG), so both languages get a first-run shot.
  await page.goto(`${base}?lang=${lang}`);
  await page.locator(".vk-shell").waitFor();
  await page.evaluate(() => globalThis.document.fonts.ready);
  await shot("firstrun");
  await page.locator("main section.vk-panel > .vk-primary").click();
  const offline = page.locator(".vk-undo[role=status] .vk-btn");
  if (await offline.count()) await offline.first().click();
  await shot("setup");
  await page.getByRole("button", { name: L[lang].child, exact: true }).click();
  await shot("setup-day");
  await page.getByRole("button", { name: L[lang].days, exact: true }).click();
  // Acknowledge the standing note so it folds to one line, as a caregiver would, and let the undo bar expire.
  const note = page.locator(".vk-alert-info .vk-row .vk-btn");
  if (await note.count()) await note.last().click();
  await page.locator(".vk-undo").waitFor({ state: "detached", timeout: 15_000 });
  await shot("home");
  await page.locator(".dv-hero").evaluate((e) => e.scrollIntoView({ block: "start" }));
  await shot("timeline", true);
  await page.locator(".dv-actions .vk-btn").nth(0).click();
  await page.locator(".vk-main").evaluate((m) => m.scrollTo(0, m.scrollHeight));
  await shot("undo");
  // Fever break opens the 48-hour watch.
  await page.locator(".dv-watch .dv-cta").click();
  await page.locator(".dv-confirm .vk-primary").click();
  await page.locator(".dv-watch .dv-elapsed").waitFor();
  await page.locator(".vk-main").evaluate((m) => m.scrollTo(0, 0));
  await shot("watch");
  // Signs tab with one Yes pressed, then save: an urgent alert opens.
  await nav(page).nth(1).click();
  await page.locator(".dv-signs li").first().locator("button").first().click();
  await shot("signs");
  await page.locator(".dv-check .dv-cta").click();
  await nav(page).first().click();
  await page.locator(".vk-main").evaluate((m) => m.scrollTo(0, 0));
  await shot("alert");
  await page.locator(".vk-bar .vk-primary").click();
  await shot("help");
  await page.locator("section[aria-labelledby=vk-help-title] .vk-primary-big").click();
  await shot("card");
  await nav(page).nth(2).click();
  await shot("meds");
  await nav(page).nth(4).click();
  await page.locator(".vk-panel pre").waitFor();
  await shot("handoff");
  await nav(page).nth(5).click();
  await shot("transfer");
  await nav(page).nth(6).click();
  await shot("settings");
  await page.locator(".vk-main > .vk-btn").first().click();
  await shot("about");
  await ctx.close();
}
await browser.close();
