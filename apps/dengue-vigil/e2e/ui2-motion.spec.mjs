// UI v2 reduced motion, Dengue Vigil: with the Motion switch on Reduced and the device preferring reduced motion,
// a screen push and a sheet open start no running animation.
import { expect, test } from "@playwright/test";
import { openApp, openMore, openMoreRow, startApp } from "../../../tools/e2e/helpers.mjs";

test.use({ reducedMotion: "reduce", viewport: { width: 390, height: 844 } });

const running = (page) => page.evaluate(() => globalThis.document.getAnimations().filter((a) => a.playState === "running").length);

test("reduced motion: Motion = Reduced and prefers-reduced-motion leave no running animation on a screen push or a sheet open", async ({ page }) => {
  await openApp(page);
  await startApp(page);
  await openMoreRow(page, "settings");
  await page.locator("main fieldset", { hasText: "Motion" }).getByRole("button", { name: "Reduced" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-motion", "reduced");
  expect(await page.evaluate(() => globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches)).toBe(true);
  // Screen push: Today -> Log -> More -> Clinic card.
  await page.locator('[data-dock="home"]').click();
  expect(await running(page), "after returning to Today").toBe(0);
  await openMoreRow(page, "card");
  await expect(page.locator(".dv-card")).toBeVisible();
  expect(await running(page), "after opening the clinic card").toBe(0);
  // Sheet open.
  await page.locator('[data-dock="home"]').click();
  await openMore(page);
  expect(await running(page), "with the More sheet open").toBe(0);
});
