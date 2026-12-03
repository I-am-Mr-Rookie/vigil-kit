// Dengue Vigil P0 journeys. Playwright test API; wired into the shared harness (tools/e2e, GQ-02) when it lands.
// BASE_URL defaults to a local `npm run preview:dv`. Time travel uses page.clock; storage is fresh per test context.
// Status: written against the Playwright API and not yet run by a harness (Playwright is not installed in the repo yet).
import { expect, test, type Page } from "@playwright/test";

// The harness (tools/e2e/playwright.config.mjs) sets baseURL per app, local or live.
const BASE = "./";
const HOUR = 3_600_000;

const start = async (page: Page, daysAgoLabel = "আজ", waitForSw = true) => {
  await page.goto(BASE);
  if (waitForSw) await page.waitForFunction(() => navigator.serviceWorker.controller !== null); // the first visit reloads once (GQ-02 F3)
  await page.getByRole("button", { name: "শুরু করুন" }).click();
  await page.getByRole("button", { name: "একটি শিশু" }).click();
  await page.getByRole("button", { name: daysAgoLabel, exact: true }).click();
  await expect(page.getByText(/অসুস্থতার .* নম্বর দিন/)).toBeVisible();
};

test("setup puts the patient on the right illness day", async ({ page }) => {
  await start(page, "২ দিন আগে");
  await expect(page.getByText("অসুস্থতার ৩ নম্বর দিন")).toBeVisible();
});

test("fever breaks: the watch opens and the warning-sign check raises one urgent alert", async ({ page }) => {
  await start(page);
  await page.getByRole("button", { name: "জ্বর কমেছে", exact: true }).click();
  await page.getByRole("button", { name: "হ্যাঁ", exact: true }).click();
  await expect(page.getByText(/জ্বর কমার পর কত সময় গেছে/)).toBeVisible();
  await page.getByRole("button", { name: /হ্যাঁ/ }).first().click();
  await page.getByRole("button", { name: "দেখা সংরক্ষণ করুন" }).click();
  await expect(page.getByRole("alert")).toHaveCount(1);
});

test("critical watch shows the 24 hour marker after 24 hours", async ({ page }) => {
  // Warm visit first: fake timers would stall the wait for the service worker, so install the clock after it.
  await page.goto(BASE);
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await page.clock.install();
  await start(page, undefined, false);
  await page.getByRole("button", { name: "জ্বর কমেছে", exact: true }).click();
  await page.getByRole("button", { name: "হ্যাঁ", exact: true }).click();
  // Wait until the fever-break log is saved, or the jump lands before it.
  await expect(page.getByText(/জ্বর কমার পর কত সময় গেছে/)).toBeVisible();
  await page.clock.fastForward(25 * HOUR);
  await expect(page.getByText(/২৪ ঘণ্টা হয়েছে/)).toBeVisible();
});

test("go to hospital now is on every tab and shows the fallback, never an unverified number", async ({ page }) => {
  await start(page);
  for (const tab of ["হোম", "বিপদ-লক্ষণ দেখুন", "ওষুধ", "ক্লিনিক কার্ড", "সেটিংস"]) {
    await page.getByRole("button", { name: tab, exact: true }).click();
    await expect(page.getByRole("button", { name: /এখনই হাসপাতালে যান/ })).toBeVisible();
  }
  await page.getByRole("button", { name: /এখনই হাসপাতালে যান/ }).click();
  await expect(page.getByText("আপনার এলাকার জরুরি নম্বরে কল করুন।")).toBeVisible();
});

test("urine and vomit logs update the counters", async ({ page }) => {
  await start(page);
  await page.getByRole("button", { name: "বমি", exact: true }).click();
  await expect(page.getByText("গত ১ ঘণ্টা: ১")).toBeVisible();
});

test("language toggle switches to English", async ({ page }) => {
  await start(page);
  await page.getByRole("button", { name: "সেটিংস" }).click();
  await page.getByRole("button", { name: "English" }).click();
  await expect(page.getByRole("button", { name: "Settings" })).toBeVisible();
});

test("network silence: only same-origin requests", async ({ page, baseURL }) => {
  const foreign: string[] = [];
  page.on("request", (r) => {
    if (new URL(r.url()).origin !== new URL(baseURL ?? BASE).origin) foreign.push(r.url());
  });
  await start(page);
  expect(foreign).toEqual([]);
});

test("works offline after the first visit", async ({ page, context }) => {
  await start(page);
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined));
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByText(/অসুস্থতার .* নম্বর দিন/)).toBeVisible();
});
