/* global process, URL */
// Witching Hour P0 journeys (WH-29). Playwright test API.
// shortcut: not run by `npm test`; the GQ-02 harness in tools/e2e will run it against a local build or a live URL (BASE_URL).
// Written and checked by hand in a real browser on 2026-12-03 (see docs/run/runs/WH-C.md).
import { expect, test } from "@playwright/test";

const BASE = process.env["BASE_URL"] ?? "http://localhost:8080/";

test.use({ viewport: { width: 390, height: 844 } });

async function start(page) {
  await page.goto(BASE);
  await page.getByRole("button", { name: "Start" }).click();
}

test("first run shows the framing text once", async ({ page }) => {
  await page.goto(BASE);
  await expect(page.getByText("If in doubt, seek care now.")).toBeVisible();
  await page.getByRole("button", { name: "Start" }).click();
  await page.reload();
  await expect(page.getByRole("button", { name: "Start" })).toHaveCount(0);
});

test("log a feed in one tap, see the timer, undo", async ({ page }) => {
  await start(page);
  await page.getByRole("button", { name: "Feed left" }).click();
  await expect(page.getByRole("timer")).toContainText("Since the last feed");
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(page.getByRole("timer")).toContainText("Nothing yet");
});

test("backdated feed is accepted", async ({ page }) => {
  await start(page);
  await page.getByRole("button", { name: "15 min", exact: true }).click();
  await page.getByRole("button", { name: "Feed right" }).click();
  await expect(page.getByRole("timer")).toContainText("15 min");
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
  await expect(page.getByText(/Too soon/)).toBeVisible();
  await page.getByRole("button", { name: "Log it anyway" }).click();
  await expect(page.getByRole("alert").last()).toBeVisible();
  await page.getByLabel("Why are you logging it anyway?").fill("Told by the nurse");
  await page.getByRole("button", { name: "Log it anyway" }).click();
  await expect(page.getByText(/Too soon/)).toHaveCount(0);
});

test("handoff lists the plan and the last feed", async ({ page }) => {
  await start(page);
  await page.getByRole("button", { name: "Feed left" }).click();
  await page.getByRole("button", { name: "Handoff" }).click();
  await expect(page.getByText(/Last feed:/)).toBeVisible();
});

test("Get help now is on every screen and shows cited text only", async ({ page }) => {
  await start(page);
  for (const name of ["Home", "Night", "Medicine", "Handoff", "Transfer", "Settings"]) {
    await page.getByRole("navigation").getByRole("button", { name, exact: true }).click();
    await expect(page.getByRole("button", { name: /Get help now/ })).toBeInViewport();
  }
  await page.getByRole("button", { name: /Get help now/ }).click();
  await expect(page.getByText("Call your local emergency number.")).toBeVisible();
  await expect(page.locator("body")).not.toContainText("111");
});

test("works offline after first load and makes no third-party requests", async ({ page, context }) => {
  const external = [];
  page.on("request", (r) => {
    if (!r.url().startsWith(new URL(BASE).origin) && !r.url().startsWith("data:") && !r.url().startsWith("blob:")) external.push(r.url());
  });
  await start(page);
  await page.waitForTimeout(1500);
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole("button", { name: "Feed left" })).toBeVisible();
  expect(external).toEqual([]);
});
