// UI v2 Run C1 revised (U2-C07, DV revision R2): Today at 360 x 640, check 12.4. The primary button ("Check warning signs
// now") starts at y 384 or lower and ends above the hospital pill, so it is reachable without scrolling.
// Case 1 is the PNG demo state: illness day 5, the fever came down 31 h 12 m ago, the Q-006 note ("Keep watching") open.
// The note row must sit below the primary. Case 2 is the earlier check, with no alert open.
import { expect, test } from "@playwright/test";
import { helpButton, openApp, startApp } from "../../../tools/e2e/helpers.mjs";

test.use({ locale: "en-US", viewport: { width: 360, height: 640 }, timezoneId: "Asia/Dhaka" });

const START = new Date("2026-11-29T03:00:00+06:00"); // Sunday, illness day 1
const MIN = 60_000;
const nowMs = (page) => page.evaluate(() => new globalThis.Date().getTime());

async function measure(page, withNote) {
  await page.evaluate(() => globalThis.scrollTo(0, 0));
  const primary = await page.locator(".dv-hero .dv-primary").boundingBox();
  const pill = await helpButton(page).boundingBox();
  const note = withNote ? await page.locator(".vk-alert-info:not(.vk-alert-seen)").first().boundingBox() : null;
  const r = (n) => n.toFixed(1);
  test.info().annotations.push({
    type: "12.4",
    description: `at 360x640 ${withNote ? "with note" : "no alert"}: primary top ${r(primary.y)}, bottom ${r(primary.y + primary.height)}, pill top ${r(pill.y)}${note ? `, note top ${r(note.y)}` : ""}`,
  });
  return { primary, pill, note };
}

test("12.4 at 360 x 640, PNG demo state (day 5, Q-006 note showing): primary top >= 384, above the pill, note below the primary", async ({ page }) => {
  await page.clock.install({ time: START });
  await openApp(page);
  await startApp(page);
  await page.locator(".dv-setup .dv-tile").first().click();
  await page.locator(".dv-grid .dv-tile").first().click(); // illness began today, Sunday 3 am
  await page.clock.fastForward(65 * 60 * MIN + 40 * MIN); // Tue 8:40 pm
  await page.locator(".dv-hero .dv-primary").click();
  await page.locator(".dv-confirm .vk-primary").click();
  await page.locator(".dv-wbox").waitFor();
  const brokeAt = await nowMs(page);
  await page.locator(".dv-hero .vk-pill").nth(1).click(); // every 60 min
  const end = brokeAt + (31 * 60 + 12) * MIN + 30_000;
  await page.clock.fastForward(end - 42 * MIN - 40_000 - (await nowMs(page)));
  await page.locator('[data-dock="signs"]').click();
  await page.locator(".dv-check .dv-cta").click();
  await page.locator('[data-dock="home"]').click();
  await page.clock.fastForward(Math.max(0, end - (await nowMs(page))));
  await expect(page.locator("header")).toContainText("Illness day 5");
  await expect(page.locator(".dv-big")).toHaveText(/31\s*h\s*12\s*m/);
  await expect(page.locator(".vk-alert-info:not(.vk-alert-seen)")).toHaveCount(1);
  await expect(page.locator(".vk-alert-info:not(.vk-alert-seen)")).toContainText("Keep watching");
  await expect(page.getByRole("alert")).toHaveCount(0);
  const { primary, pill, note } = await measure(page, true);
  expect(primary.y).toBeGreaterThanOrEqual(384);
  expect(primary.y + primary.height).toBeLessThanOrEqual(pill.y);
  expect(note.y).toBeGreaterThanOrEqual(primary.y + primary.height);
});

test("12.4 at 360 x 640, no alert open: the primary's top is at y >= 384 and its bottom is above the hospital pill", async ({ page }) => {
  await openApp(page);
  await startApp(page);
  await page.locator(".dv-setup .dv-tile").first().click();
  await page.locator(".dv-grid .dv-tile").first().click();
  await page.locator(".dv-hero .dv-primary").click();
  await page.locator(".dv-confirm .vk-primary").click();
  await page.locator(".dv-hero .vk-pill").nth(1).click();
  await page.locator('[data-dock="signs"]').click();
  await page.locator(".dv-check .dv-cta").click();
  await page.locator('[data-dock="home"]').click();
  await expect(page.getByRole("alert")).toHaveCount(0);
  const { primary, pill } = await measure(page, false);
  expect(primary.y).toBeGreaterThanOrEqual(384);
  expect(primary.y + primary.height).toBeLessThanOrEqual(pill.y);
});
