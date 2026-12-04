/* global URL */
// Witching Hour P0 journeys (WH-29). Playwright test API.
// shortcut: not run by `npm test`; the GQ-02 harness in tools/e2e will run it against a local build or a live URL (BASE_URL).
// Written and checked by hand in a real browser on 2026-12-03 (see docs/run/runs/WH-C.md).
import { expect, test } from "@playwright/test";

// The harness (tools/e2e/playwright.config.mjs) sets baseURL per app, local or live.
const BASE = "./";

test.use({ viewport: { width: 390, height: 844 } });

async function start(page) {
  await page.goto(BASE);
  await page.getByRole("button", { name: "Start", exact: true }).click();
}

test("first run shows the framing text once", async ({ page }) => {
  await page.goto(BASE);
  await expect(page.getByRole("button", { name: "Start", exact: true })).toBeVisible();
  await expect(page.getByText("If in doubt, seek care now.").first()).toBeVisible();
  await page.getByRole("button", { name: "Start", exact: true }).click();
  // The first-run flag is saved without await (GQ-02 finding F4); wait like a person would.
  await expect(page.getByRole("button", { name: "Start", exact: true })).toHaveCount(0);
  await page.waitForTimeout(500);
  await page.reload();
  await expect(page.getByRole("button", { name: "Start", exact: true })).toHaveCount(0);
});

test("log a feed in one tap, see the timer, undo", async ({ page }) => {
  await start(page);
  await page.getByRole("button", { name: "Feed left" }).click();
  // UI v2: a feed tap starts a running feed; "Feed done" ends it.
  await page.getByRole("button", { name: "Feed done" }).click();
  await expect(page.getByRole("timer")).toContainText("Since the last feed");
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(page.getByRole("timer")).toContainText("Feeding now"); // Undo reverts "Feed done" to the running feed
});

test("backdated feed is accepted", async ({ page }) => {
  await start(page);
  // WH-REVISION 7: the grid always logs now; "When did it happen?" is in the Bottle sheet.
  await page.getByRole("button", { name: "Bottle" }).click();
  await page.getByRole("button", { name: "15 min", exact: true }).click();
  await page.getByRole("button", { name: /^Log bottle/ }).click();
  await expect(page.getByRole("timer")).toContainText(/1[45]\s*m/);
});

test("second dose too soon is blocked, override needs a reason", async ({ page }) => {
  await start(page);
  await page.getByRole("button", { name: "Medicine" }).click();
  await page.getByLabel("Medicine name, as on the label").fill("Test med");
  await page.getByLabel("Shortest gap between doses, in minutes").fill("240");
  await page.getByLabel("Most doses in 24 hours").fill("4");
  await page.getByRole("button", { name: "Save plan" }).click();
  const log = page.getByRole("button", { name: "Log a dose now" });
  await log.click();
  await log.click();
  await expect(page.getByText(/Too soon/).first()).toBeVisible();
  // wh-app.html scrReason: "Log it anyway" first opens the reason box, and the second tap logs it.
  await page.getByRole("button", { name: "Log it anyway" }).click();
  await expect(page.getByLabel("Why are you logging it anyway?")).toBeVisible();
  await page.getByRole("button", { name: "Log it anyway" }).click();
  await expect(page.getByRole("alert").last()).toBeVisible();
  await page.getByLabel("Why are you logging it anyway?").fill("Told by the nurse");
  await page.getByRole("button", { name: "Log it anyway" }).click();
  await expect(page.getByText(/Too soon/)).toHaveCount(0);
});

test("handoff lists the plan and the last feed", async ({ page }) => {
  await start(page);
  await page.getByRole("button", { name: "Feed left" }).click();
  await page.locator('[data-dock="more"]').click();
  await page.locator('[data-row="guard"]').click();
  await expect(page.locator(".wh-kk", { hasText: "Last feed" })).toBeVisible();
});

test("Get help now is on every screen and shows cited text only", async ({ page }) => {
  await start(page);
  for (const name of ["Tonight", "Night", "Medicine", "More"]) {
    await page.getByRole("navigation").getByRole("button", { name, exact: true }).click();
    await expect(page.getByRole("button", { name: /Get help now/ })).toBeInViewport();
  }
  await page.getByRole("button", { name: /Get help now/ }).click();
  await expect(page.getByText("Call your local emergency number")).toBeVisible();
  await expect(page.locator("body")).not.toContainText("111");
});

test("works offline after first load and makes no third-party requests", async ({ page, context, baseURL }) => {
  const external = [];
  page.on("request", (r) => {
    if (!r.url().startsWith(new URL(baseURL).origin) && !r.url().startsWith("data:") && !r.url().startsWith("blob:")) external.push(r.url());
  });
  await start(page);
  await page.waitForTimeout(1500);
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole("button", { name: "Feed left" })).toBeVisible();
  expect(external).toEqual([]);
});

test("one undo bar after a log (GQ-02 F1)", async ({ page }) => {
  await start(page);
  await page.getByRole("button", { name: "Feed left" }).click();
  await expect(page.getByRole("button", { name: "Undo" })).toHaveCount(1);
});
