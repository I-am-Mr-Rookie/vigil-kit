// Dengue Vigil P0 journeys (DV-E), English UI. Time travel uses page.clock after a warm visit.
import { expect, test } from "@playwright/test";
import { dvStartWatch, expectNoSeriousA11y, setLang, openApp, openMoreRow, openSettings, startApp } from "../../../tools/e2e/helpers.mjs";

const HOUR = 3_600_000;
const tab = (page, name) => page.locator("nav").getByRole("button", { name, exact: true });

/** Fresh visit, English, patient set up on illness day 1 (fever started today). */
async function setup(page, { clock = false } = {}) {
  await openApp(page);
  if (clock) await page.clock.install();
  await startApp(page);
  await openSettings(page);
  await setLang(page, "en");
  await tab(page, "Today").click();
  await page.getByRole("button", { name: "A child", exact: true }).click();
  await page.locator("main").getByRole("button", { name: "Today", exact: true }).click();
  await expect(page.getByText("Illness day 1")).toBeVisible();
}

test("setup, day timeline and the day strip", async ({ page }) => {
  await setup(page);
  await expect(page.getByRole("list", { name: "Days of illness" }).locator("li")).toHaveCount(7);
  await expect(page.locator(".dv-today")).toContainText("today");
});

for (const lng of ["en", "bn"]) {
test(`sign-check buttons meet target size and axe is clean (${lng})`, async ({ page }) => {
  await setup(page);
  if (lng === "bn") {
    await openSettings(page);
    await setLang(page, "bn");
  }
  await page.locator("nav button").nth(1).click();
  await expectNoSeriousA11y(page, "signs-" + lng);
  const boxes = await page.locator(".dv-signs button").evaluateAll((els) => els.map((e) => e.getBoundingClientRect()).map((r) => [r.width, r.height]));
  expect(boxes.length).toBeGreaterThan(0);
  for (const [w, h] of boxes) {
    expect(w).toBeGreaterThanOrEqual(48);
    expect(h).toBeGreaterThanOrEqual(48);
  }
});
}

// The log buttons and the urine and vomit counters moved from Today to the Log tab (DV revision R2).
const sq = (page, id) => page.locator(`.dv-actions [data-sq=${id}]`);
const toLog = (page) => tab(page, "Log").click();

test("fever breaks: the 48-hour watch opens and asks for a first sign check", async ({ page }) => {
  await setup(page);
  await expect(page.getByText("The watch starts when you record that the fever has come down.")).toBeVisible();
  await page.getByRole("button", { name: "The fever has come down", exact: true }).click();
  await dvStartWatch(page);
  await expect(page.getByText("Time since the fever came down")).toBeVisible();
  await expect(page.getByText("Do the first warning-sign check now.")).toBeVisible();
  // Run D (prototype): the keep-watching line shows only past 48 hours, not at the start of the watch.
  await expect(page.getByText("Keep watching until a clinician confirms recovery.")).toHaveCount(0);
});

test("warning sign: one urgent alert, with a Why view that quotes the source", async ({ page }) => {
  await setup(page);
  await tab(page, "Check").click();
  // A Yes saves the check at once and opens Go to hospital now; the alert is on screen there too.
  await page.locator(".dv-signs li").first().locator("button").first().click();
  await expect(page.locator(".vk-urgent")).toHaveAttribute("aria-current", "page");
  const alert = page.getByRole("alert");
  await expect(alert).toHaveCount(1);
  await expect(alert).toContainText("A warning sign was reported. Go to hospital now.");
  await alert.getByRole("button", { name: "Why am I seeing this?" }).click();
  await expect(page.getByRole("heading", { name: "Why you see this" })).toBeVisible();
  await expect(page.locator("blockquote").first()).not.toBeEmpty();
  await expect(page.getByRole("link", { name: "Open source" })).toHaveAttribute("href", /^https:\/\//);
  await page.getByRole("button", { name: "Back", exact: true }).click();
  await expect(page.getByText("Illness day 1")).toBeVisible();
});

test("urine: counter, then the urgent alert after the cited gap, with a Why view", async ({ page }) => {
  await openApp(page);
  await page.clock.install();
  await page.reload(); // the app must start under the fake clock
  await startApp(page);
  await openSettings(page);
  await setLang(page, "en");
  await tab(page, "Today").click();
  await page.getByRole("button", { name: "A child", exact: true }).click();
  await page.locator("main").getByRole("button", { name: "Today", exact: true }).click();
  await toLog(page);
  await expect(page.getByText("No urine recorded yet.")).toBeVisible();
  await sq(page, "urine").click();
  await expect(page.getByText("No urine recorded yet.")).toHaveCount(0);
  await expect(page.getByRole("alert")).toHaveCount(0);
  await page.clock.fastForward(4 * HOUR + 60_000);
  const alert = page.getByRole("alert");
  await expect(alert).toContainText("Time since the last urine passes the cited limit. Go to hospital now.");
  await alert.getByRole("button", { name: "Why am I seeing this?" }).click();
  await expect(page.locator("blockquote").first()).toContainText(/urine/i);
  await expect(page.getByRole("link", { name: "Open source" })).toBeVisible();
});

test("vomit: counters, and the urgent alert at 3 in 1 hour", async ({ page }) => {
  await setup(page);
  await toLog(page);
  for (let i = 0; i < 3; i++) await sq(page, "vomit").click();
  await expect(page.getByText("Last 6 hours: 3")).toBeVisible();
  await expect(page.getByRole("alert")).toContainText("Vomiting 3 times in 1 hour was recorded. Go to hospital now.");
  await page.getByRole("alert").getByRole("button", { name: "Why am I seeing this?" }).click();
  await expect(page.locator("blockquote").first()).toContainText("episodes");
});

test("Go to hospital now: on every tab; 999 and 16263 come from verified records with source links; local-number text stays", async ({ page }) => {
  await setup(page);
  const n = await page.locator("nav button").count();
  for (let i = 0; i < n; i++) {
    await page.locator("nav button").nth(i).click();
    await expect(page.locator(".vk-urgent")).toBeVisible();
  }
  await page.locator(".vk-urgent").click();
  const panel = page.locator("section[aria-labelledby=vk-help-title]");
  await expect(panel).toContainText("Emergency (999)");
  // DV-S9 call rows: "Call 999" over the line name, the whole row is the link; the source link is under it.
  await expect(panel.locator("a.dv-hospital-row[href='tel:999']")).toContainText("Call 999");
  await expect(panel).toContainText("Health helpline (DGHS), advice only");
  await expect(panel.locator("a.dv-hospital-row[href='tel:16263']")).toContainText("Call 16263");
  await expect(panel.locator("small a")).toHaveCount(2);
  // U2-R36.4: the local-number line shows only when no number is verified.
  await expect(panel).not.toContainText("Call your local emergency number.");
  await panel.getByRole("button", { name: "Open clinic card" }).click();
  await expect(page.getByRole("heading", { name: "Clinic card" })).toBeVisible();
});

test("clinic card shows the English label with the Bangla label under it", async ({ page }) => {
  await setup(page);
  await openMoreRow(page, "card");
  await expect(page.locator(".dv-card .dv-kk small[lang=bn]").first()).toBeVisible();
  await expect(page.locator(".dv-card .dv-kk span[lang=en]", { hasText: "Illness day" })).toBeVisible();
});

test("Bangla sign check shows official IEDCR text with its source link; other items are tagged DRAFT", async ({ page }) => {
  await setup(page);
  await openSettings(page);
  await setLang(page, "bn");
  await page.locator("nav button").nth(1).click();
  await expect(page.locator(".dv-src a")).toHaveCount(4);
  await expect(page.locator(".dv-src a").first()).toHaveAttribute("href", /iedcr\.portal\.gov\.bd/);
  expect(await page.locator(".dv-src", { hasNotText: "IEDCR" }).count()).toBeGreaterThan(0);
});

test("handoff and transfer screens work", async ({ page }) => {
  await setup(page);
  await openMoreRow(page, "handoff");
  await page.getByRole("button", { name: "Confirm handoff" }).click();
  await expect(page.getByText("Handoff saved.")).toBeVisible();
  await openMoreRow(page, "transfer");
  await expect(page.getByRole("button", { name: "Save a copy to a file" })).toBeVisible();
});

test("offline reload keeps the patient, urine and vomit records", async ({ page, context }) => {
  await setup(page);
  await toLog(page);
  await sq(page, "urine").click();
  await sq(page, "vomit").click();
  await expect(page.getByText("Last 6 hours: 1")).toBeVisible();
  await page.waitForTimeout(500);
  await context.setOffline(true);
  await page.reload();
  await page.locator(".vk-frame").waitFor();
  await expect(page.getByText("Illness day 1")).toBeVisible();
  await toLog(page);
  await expect(page.getByText("Last 6 hours: 1")).toBeVisible();
  await expect(page.getByText("No urine recorded yet.")).toHaveCount(0);
});


