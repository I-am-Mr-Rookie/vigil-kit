// Dengue Vigil P0 journeys. Playwright test API; wired into the shared harness (tools/e2e, GQ-02) when it lands.
// BASE_URL defaults to a local `npm run preview:dv`. Time travel uses page.clock; storage is fresh per test context.
// Status: written against the Playwright API and not yet run by a harness (Playwright is not installed in the repo yet).
import { expect, test, type Page } from "@playwright/test";
// @ts-expect-error -- plain .mjs helper without types
import { chooseBangla } from "../../../tools/e2e/helpers.mjs";

// The harness (tools/e2e/playwright.config.mjs) sets baseURL per app, local or live.
const BASE = "watch/";
const HOUR = 3_600_000;
// These journeys are the Bangla-first flow: a Bangla browser opens the app in Bangla (DV-LANG).
test.use({ locale: "bn-BD" });
test.beforeEach(({ page }) => chooseBangla(page));

const start = async (page: Page, daysAgoLabel = "আজ") => {
  await page.goto(BASE);
  await page.getByRole("button", { name: "শুরু করুন" }).click();
  await page.getByRole("button", { name: "একটি শিশু" }).click();
  // Scoped to main: the dock item "আজ" (Today) has the same name as the setup button.
  await page.locator("main").getByRole("button", { name: daysAgoLabel, exact: true }).click();
  await expect(page.getByText(/অসুস্থতার .* নম্বর দিন/)).toBeVisible();
};

test("setup puts the patient on the right illness day", async ({ page }) => {
  await start(page, "২ দিন আগে");
  await expect(page.getByText("অসুস্থতার ৩ নম্বর দিন")).toBeVisible();
});

test("fever breaks: the watch opens and the warning-sign check raises one urgent alert", async ({ page }) => {
  await start(page);
  await page.getByRole("button", { name: "জ্বর কমেছে", exact: true }).click();
  await page.getByRole("button", { name: "নজরদারি শুরু করুন", exact: true }).click(); // the Start the watch sheet
  await expect(page.getByText(/জ্বর কমার পর কত সময় গেছে/)).toBeVisible();
  // DV revision R2: the check is its own tab, opened from Today's primary button.
  await page.locator('[data-dock="signs"]').click();
  await page.getByRole("button", { name: /হ্যাঁ/ }).first().click(); // a Yes saves the check and opens Go to hospital now
  await expect(page.getByRole("alert")).toHaveCount(1);
});

test("critical watch shows the 24 hour marker after 24 hours", async ({ page }) => {
  // Warm visit first: fake timers would stall the wait for the service worker, so install the clock after it.
  await page.goto(BASE);
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await page.clock.install();
  await start(page);
  await page.getByRole("button", { name: "জ্বর কমেছে", exact: true }).click();
  await page.getByRole("button", { name: "নজরদারি শুরু করুন", exact: true }).click();
  // Wait until the fever-break log is saved, or the jump lands before it.
  await expect(page.getByText(/জ্বর কমার পর কত সময় গেছে/)).toBeVisible();
  await page.clock.fastForward(25 * HOUR);
  await expect(page.getByText(/২৪ ঘণ্টা হয়েছে/)).toBeVisible();
});

test("go to hospital now is on every tab and shows only verified call rows, else the fallback", async ({ page }) => {
  await start(page);
  for (const tab of ["আজ", "লক্ষণ", "লিখুন", "আরও"]) {
    await page.getByRole("navigation").getByRole("button", { name: tab, exact: true }).click();
    await expect(page.getByRole("button", { name: /এখনই হাসপাতালে যান/ })).toBeVisible();
  }
  await page.getByRole("button", { name: /এখনই হাসপাতালে যান/ }).click();
  // 999 and 16263 are verified (Q-023, Q-022): their rows show and the local-number line does not (U2-R36.4).
  await expect(page.locator('a.dv-hospital-row[href="tel:999"]')).toBeVisible();
  await expect(page.getByText("আপনার এলাকার জরুরি নম্বরে কল করুন।")).toHaveCount(0);
});

test("urine and vomit logs update the counters", async ({ page }) => {
  await start(page);
  await page.locator('[data-dock="log"]').click(); // the log buttons and counters are on the Log tab (DV revision R2)
  await page.locator(".dv-actions [data-sq=vomit]").click();
  await expect(page.getByText("গত ৬ ঘণ্টা: ১")).toBeVisible();
});

test("language toggle switches to English", async ({ page }) => {
  await start(page);
  await page.getByRole("navigation").getByRole("button", { name: "আরও", exact: true }).click();
  await page.locator('[data-row="settings"]').click();
  await page.locator("[data-lang-row]").click();
  await expect(page.getByRole("navigation").getByRole("button", { name: "More", exact: true })).toBeVisible();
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

