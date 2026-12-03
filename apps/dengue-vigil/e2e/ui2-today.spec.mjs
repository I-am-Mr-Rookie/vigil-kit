// UI v2 Run C1 revised (U2-C07, DV revision R2): Today at 360 x 640, check 12.4. With no alert open, the primary button
// ("Check warning signs now") starts at y 384 or lower and ends above the hospital pill, so it is reachable without scrolling.
import { expect, test } from "@playwright/test";
import { helpButton, openApp, startApp } from "../../../tools/e2e/helpers.mjs";

test.use({ locale: "en-US", viewport: { width: 360, height: 640 } });

test("12.4 at 360 x 640: the primary's top is at y >= 384 and its bottom is above the hospital pill", async ({ page }) => {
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
  await page.evaluate(() => globalThis.scrollTo(0, 0));
  const primary = await page.locator(".dv-hero .dv-primary").boundingBox();
  const pill = await helpButton(page).boundingBox();
  test.info().annotations.push({ type: "12.4", description: ` at 360x640: primary ${primary.y.toFixed(1)} to ${(primary.y + primary.height).toFixed(1)}, pill top ${pill.y.toFixed(1)}` });
  expect(primary.y).toBeGreaterThanOrEqual(384);
  expect(primary.y + primary.height).toBeLessThanOrEqual(pill.y);
});
