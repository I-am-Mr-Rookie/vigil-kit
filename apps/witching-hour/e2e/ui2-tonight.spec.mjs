/* global document, window, getComputedStyle, MutationObserver */
// WH-REVISION 7 (task UI2-WH1): the Tonight layout rule at 360 x 640 in every state, the 390 x 844 sizes, the themes,
// and reduced motion. Measured in a real browser; the numbers are the spec's.
import { expect, test } from "@playwright/test";
import { openApp, startApp } from "../../../tools/e2e/helpers.mjs";

const main = (page) => page.locator("main");
const btn = (page, name) => main(page).getByRole("button", { name, exact: true });

/** Top of the first row, bottom of the last row, and the Get help pill, in CSS px. */
const rows = (page) =>
  page.evaluate(() => {
    const q = (s) => [...document.querySelectorAll(s)].map((e) => e.getBoundingClientRect());
    const tiles = q(".wh-tile, .wh-feedrow button");
    const pill = document.querySelector(".vk-urgent").getBoundingClientRect();
    return {
      top: Math.min(...tiles.map((t) => t.top)),
      bottom: Math.max(...tiles.map((t) => t.bottom)),
      tileH: tiles[0].height,
      pillTop: pill.top,
      pillH: pill.height,
      scroll: document.documentElement.scrollHeight - window.innerHeight,
    };
  });

test.describe("360x640", () => {
  test.use({ viewport: { width: 360, height: 640 } });

  test("tile rows start at y >= 384, end 8 px above Get help now, and the pill stays 56 tall, in every state", async ({ page }) => {
    await openApp(page);
    await startApp(page);
    const check = async (state, tileH) => {
      const r = await rows(page);
      expect(r.top, `${state}: top`).toBeGreaterThanOrEqual(384);
      expect(r.bottom, `${state}: last row ends above the pill`).toBeLessThanOrEqual(r.pillTop - 8);
      expect(r.pillH, `${state}: pill`).toBe(56);
      expect(r.tileH, `${state}: tile height`).toBe(tileH);
      expect(r.scroll, `${state}: no scroll`).toBeLessThanOrEqual(0);
    };
    await check("empty", 52);
    await btn(page, "Wet diaper").click();
    await check("after a diaper", 52);
    await btn(page, "Sleep starts").click();
    await expect(btn(page, "Woke")).toBeVisible();
    await check("sleep running", 52);
    await btn(page, "Woke").click();
    await btn(page, "Feed left").click();
    await expect(btn(page, "Feed done")).toBeVisible();
    await check("feed running", 56);
    await expect(page.getByText(/Feeding now/)).toBeVisible();
    await btn(page, "Switch").click();
    await expect(page.getByText(/Feeding now · Right/)).toBeVisible();
    await btn(page, "Feed done").click();
    await expect(btn(page, "Feed left")).toBeVisible();
    await check("after the feed", 52);
    // The toast sits at the top and never covers a tile.
    const toast = await page.locator(".vk-toast").boundingBox();
    const r = await rows(page);
    expect(toast.y + toast.height).toBeLessThan(r.top);
  });
});

test("390 x 844: tiles are 74 tall, rows end above the pill, the dial is 296 px", async ({ page }) => {
  await openApp(page);
  await startApp(page);
  const r = await rows(page);
  expect(r.tileH).toBe(74);
  expect(r.bottom).toBeLessThanOrEqual(r.pillTop - 8);
  expect(r.pillH).toBe(56);
  expect(r.scroll).toBeLessThanOrEqual(0);
  expect(Math.round((await page.locator(".wh-dialw").boundingBox()).width)).toBe(296);
});

test("night is the default and the picker offers Automatic, Day and Night", async ({ page }) => {
  await openApp(page);
  await startApp(page);
  await expect(page.locator("html")).toHaveAttribute("data-vk-theme", "witching-hour");
  await page.locator('[data-dock="more"]').click();
  await page.locator('[data-row="settings"]').click();
  for (const name of ["Day", "Night", "Auto"]) await expect(page.getByRole("button", { name: new RegExp(name) }).first()).toBeVisible();
  await page.getByRole("button", { name: /Day/ }).click();
  await expect(page.locator("html")).toHaveAttribute("data-vk-theme", "witching-hour-day");
});

test("reduced motion: no animation runs, and the glow value is still drawn", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openApp(page);
  await startApp(page);
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
  const r = await page.locator(".wh-glow").evaluate((e) => Number.parseFloat(getComputedStyle(e).r));
  expect(r).toBeGreaterThan(70);
});

test("home page: the sample dial, the sections, Open tonight, and Get help now opens the verified lines", async ({ page }) => {
  await page.goto("./?home=1");
  await expect(page.getByRole("heading", { name: "A quiet night log for new parents." })).toBeVisible();
  await expect(page.getByRole("link", { name: "Open tonight" })).toBeVisible();
  await expect(page.getByText("What it does not do")).toBeVisible();
  await page.getByRole("button", { name: "Get help now" }).click();
  await expect(page.getByRole("dialog")).toContainText("A health service (NHS) says:");
  await expect(page.getByRole("dialog")).toContainText("Call your local emergency number");
});

test("a newly logged diaper pops on the dial, and only that mark", async ({ page }) => {
  // The dial draws 8 pm to 8 am only, so pin the page to 2:31 am Asia/Dhaka (the prototype's time).
  await page.clock.setFixedTime(new Date("2026-12-04T02:31:00+06:00"));
  await openApp(page);
  await startApp(page);
  await page.evaluate(() => {
    window.__pops = 0;
    new MutationObserver(() => {
      if (document.querySelector(".wh-dial .wh-pop")) window.__pops += 1;
    }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ["class"], childList: true });
  });
  await btn(page, "Wet diaper").click();
  await expect.poll(() => page.evaluate(() => window.__pops)).toBeGreaterThan(0);
  expect(await page.locator(".wh-dial .wh-pop").count()).toBeLessThanOrEqual(1);
});

test("screen entrances: the shared skeleton engine moves the screen and WH adds no second mechanism", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await openApp(page);
  await startApp(page);
  await page.evaluate(() => {
    window.__moves = [];
    const orig = window.Element.prototype.animate;
    window.Element.prototype.animate = function (keys, opts) {
      if (this.matches("main")) window.__moves.push({ keys, ms: opts.duration });
      return orig.call(this, keys, opts);
    };
  });
  await page.getByRole("navigation").getByRole("button", { name: "Night", exact: true }).click();
  await expect.poll(() => page.evaluate(() => window.__moves.length)).toBeGreaterThan(0);
  expect(await page.evaluate(() => window.__moves[0].ms)).toBe(280);
  expect(await page.evaluate(() => document.documentElement.dataset.vkNav)).toBeUndefined();
});