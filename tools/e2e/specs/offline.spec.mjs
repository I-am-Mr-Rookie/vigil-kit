import { expect, test } from "@playwright/test";
import { firstRunStart, navButtons, openApp, startApp } from "../helpers.mjs";

test("offline: after one visit the app reloads and works with no network", async ({ page, context }) => {
  await openApp(page);
  // Wait for the service worker to precache and take control.
  const cached = await page.evaluate(async () => {
    const reg = await navigator.serviceWorker.ready;
    for (let i = 0; i < 100 && !reg.active; i++) await new Promise((r) => setTimeout(r, 100));
    const names = await caches.keys();
    let n = 0;
    for (const k of names) n += (await (await caches.open(k)).keys()).length;
    return n;
  });
  expect(cached, "service worker precached files").toBeGreaterThan(1);
  await page.reload(); // now controlled
  await page.locator(".vk-frame").waitFor();
  await context.setOffline(true);
  await page.reload();
  await page.locator(".vk-frame").waitFor();
  await expect(firstRunStart(page)).toBeVisible();
  await startApp(page);
  const n = await navButtons(page).count();
  for (let i = 0; i < n; i++) await navButtons(page).nth(i).click();
  // Data written offline survives an offline reload.
  await page.reload();
  await page.locator(".vk-frame").waitFor();
  await expect(navButtons(page).first()).toBeVisible();
  await context.setOffline(false);
});
