import { expect, test } from "@playwright/test";
import { helpButton, navButtons, openApp, startApp, watchRequests } from "../helpers.mjs";

test("network silence: no third-party requests, nothing but own GETs after load", async ({ page, baseURL }) => {
  const reqs = watchRequests(page, baseURL);
  await openApp(page);
  await page.waitForLoadState("networkidle");
  reqs.markLoaded();
  await startApp(page);
  const n = await navButtons(page).count();
  for (let i = 0; i < n; i++) await navButtons(page).nth(i).click();
  await helpButton(page).click();
  await page.waitForTimeout(500);
  expect(reqs.thirdParty().map((r) => r.url)).toEqual([]);
  // After load the app may fetch nothing but its own files (service worker updates are same-origin GETs).
  expect(reqs.afterLoadViolations().map((r) => `${r.method} ${r.url}`)).toEqual([]);
  expect(reqs.afterLoad().filter((r) => !/\/(sw\.js|manifest[^/]*|icon[^/]*)$/.test(new URL(r.url).pathname))).toEqual([]);
});
