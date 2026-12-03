import { expect, test } from "@playwright/test";
import { firstRunStart, helpButton, langButtons, navButtons, openApp, openSettings, startApp } from "../helpers.mjs";

test("first run: what it does, what it does not do, Start", async ({ page }) => {
  await openApp(page);
  await expect(page.locator("main h2")).toBeVisible();
  await expect(page.locator("main h3")).toHaveCount(2);
  await expect(firstRunStart(page)).toBeVisible();
  await expect(navButtons(page)).toHaveCount(0);
});

test("help button is visible on first run and on every tab, and opens the help panel", async ({ page }) => {
  await openApp(page);
  await expect(helpButton(page)).toBeVisible();
  await startApp(page);
  const n = await navButtons(page).count();
  for (let i = 0; i < n; i++) {
    await navButtons(page).nth(i).click();
    await expect(helpButton(page)).toBeVisible();
    const box = await helpButton(page).boundingBox();
    expect(box.height).toBeGreaterThanOrEqual(56);
  }
  await helpButton(page).click();
  await expect(page.locator("#vk-help-title")).toBeVisible();
});

test("language choice survives a reload", async ({ page }) => {
  await openApp(page);
  await startApp(page);
  await openSettings(page);
  await langButtons(page).nth(0).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await page.reload();
  await page.locator(".vk-shell").waitFor();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await openSettings(page);
  await langButtons(page).nth(1).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "bn");
  await page.reload();
  await page.locator(".vk-shell").waitFor();
  await expect(page.locator("html")).toHaveAttribute("lang", "bn");
});

test("delete all data asks twice, wipes, and returns to first run", async ({ page }) => {
  await openApp(page);
  await startApp(page);
  await openSettings(page);
  const panel = page.locator("main section.vk-panel").last();
  await panel.locator("button").click(); // ask
  await panel.locator("button").nth(0).click(); // cancel
  await expect(panel.locator("button")).toHaveCount(1);
  await panel.locator("button").click();
  await panel.locator(".vk-primary").click(); // confirm
  await expect(firstRunStart(page)).toBeVisible();
  await page.reload();
  await page.locator(".vk-shell").waitFor();
  await expect(firstRunStart(page)).toBeVisible();
});
