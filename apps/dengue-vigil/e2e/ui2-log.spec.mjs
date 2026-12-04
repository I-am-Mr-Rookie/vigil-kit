// UI v2 Run D2 (U2-D01, U2-K06, U2-L01, U2-D02, U2-G06, U2-D04), Dengue Vigil: Log with square cards, the temperature wheel
// sheet, the toast and Undone, More, Settings and the clinic card. English and Bangla, day and night, 390 x 844 and 360 x 640.
// Screenshots go to docs/design/ui-v2/compare/run-d2/ for the visual review, only with E2E_SHOTS=1. The clock is pinned to
// 11:00 Dhaka because the Automatic theme follows it (night from 6 pm), so a day shot is day at any hour; a dark scheme is
// night at any hour.
import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { expect, test } from "@playwright/test";
import { dvStartWatch, expectNoSeriousA11y, openApp, openMore, startApp, chooseBangla } from "../../../tools/e2e/helpers.mjs";

const OUT = fileURLToPath(new globalThis.URL("../../../docs/design/ui-v2/compare/run-d2/", import.meta.url));
const main = (page) => page.locator("main");
const sq = (page, id) => page.locator(`.dv-actions [data-sq=${id}]`);

test.beforeEach(({ page }) => page.clock.install({ time: new Date("2026-12-04T11:00:00+06:00") }));

async function shot(page, name) {
  await page.evaluate(() => globalThis.document.fonts.ready);
  await page.waitForTimeout(700);
  const theme = await page.evaluate(() => globalThis.document.documentElement.dataset.vkTheme);
  expect(theme, `${name}: the label must match the theme drawn`).toBe(/-(day|light)$/.test(name) ? "dengue-vigil-day" : "dengue-vigil");
  if (!globalThis.process.env.E2E_SHOTS) return;
  mkdirSync(OUT, { recursive: true });
  await page.screenshot({ path: `${OUT}${name}.png` });
}
async function settle(page) {
  await page.waitForFunction(() => globalThis.document.getAnimations().every((a) => a.playState !== "running" || a.effect?.getTiming().iterations === Infinity || !(Number(a.effect?.getTiming().duration) <= 1000)));
}
const noOverflow = async (page, label) => {
  const w = await page.evaluate(() => [globalThis.document.documentElement.scrollWidth, globalThis.innerWidth]);
  expect(w[0], `${label}: horizontal overflow`).toBeLessThanOrEqual(w[1]);
};

/** First run, a child, fever began today, the watch open. */
async function setup(page) {
  await openApp(page);
  await startApp(page);
  await main(page).locator(".dv-setup .dv-tile").first().click();
  await main(page).locator(".dv-grid .dv-tile").first().click();
  await page.locator(".dv-hero .dv-primary").click();
  await dvStartWatch(page);
  await expect(page.locator(".dv-wbox")).toBeVisible();
}
const toLog = async (page) => {
  await page.locator('[data-dock="log"]').click();
  await page.locator(".dv-actions").waitFor();
};
/** Opens the temperature sheet and picks a value by tapping its wheel items. */
async function pickTemp(page, whole, tenth) {
  await sq(page, "temperature").click();
  const sheet = page.locator("#dv-temp");
  await expect(sheet).toBeVisible();
  await settle(page);
  await sheet.locator('[role=listbox]').first().getByRole("option").nth(whole - 30).click();
  await sheet.locator('[role=listbox]').nth(1).getByRole("option").nth(tenth).click();
  return sheet;
}

test.describe("English, 390 x 844", () => {
  test.use({ locale: "en-US", viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, colorScheme: "light" });

  test("DV-S8 Log: title, four square cards in order, one-tap urine and vomit, toast, Undo then Undone, rows slide in", async ({ page }) => {
    await setup(page);
    await toLog(page);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("log."); // the title is in the top row (Run D)
    await expect(page.locator(".dv-actions [data-sq]")).toHaveCount(5); // four cards, and the With blood chip
    await expect(page.locator(".dv-sq")).toHaveCount(4);
    await expect(page.locator(".dv-sq-main b")).toHaveText(["Temperature", "Passed urine", "Vomited", "Medicines"]);
    await expect(page.locator(".dv-sq").nth(2).locator(".dv-pill-o")).toHaveText("With blood");
    await expect(page.locator(".dv-sq").nth(2)).toContainText("Last 6 hours: 0");
    await shot(page, "dv-log-390x844-en-day");
    await sq(page, "urine").click();
    await expect(page.locator(".vk-toast")).toContainText(/Urine logged, \d{2}:\d{2}/);
    await expect(page.locator(".dv-grp .dv-row")).toHaveCount(2); // the fever break and the urine
    await expect(page.locator(".dv-grp .dv-lrow")).toHaveCount(1);
    await expect(page.locator(".dv-grp .dv-row").first()).toContainText("Passed urine");
    await sq(page, "vomit").click();
    await expect(page.locator(".vk-toast")).toHaveCount(1);
    await expect(page.locator(".dv-sq").nth(2)).toContainText("Last 6 hours: 1");
    await shot(page, "dv-log-toast-390x844-en-day");
    await page.locator(".vk-toast").getByRole("button", { name: "Undo" }).click();
    await expect(page.locator(".vk-toast")).toHaveText("Undone");
    await expect(page.locator(".dv-sq").nth(2)).toContainText("Last 6 hours: 0");
    await shot(page, "dv-log-undone-390x844-en-day");
    await expectNoSeriousA11y(page, "log");
  });

  test("With blood logs the vomit with blood, opens Go to hospital now with the reason recorded", async ({ page }) => {
    await setup(page);
    await toLog(page);
    await page.locator(".dv-pill-o").click();
    await expect(page.locator(".vk-urgent")).toHaveAttribute("aria-current", "page");
    await expect(page.locator(".dv-hospital-reasons")).toContainText("Blood in vomit was recorded.");
  });

  test("DV-S8b temperature: wheels, no free text, Save shows the value, the row and the card show it, F works", async ({ page }) => {
    await setup(page);
    await toLog(page);
    const sheet = await pickTemp(page, 38, 4);
    await expect(sheet.locator("input, textarea")).toHaveCount(0);
    await expect(sheet.locator(".dv-primary")).toHaveText("Save 38.4 \u00B0C");
    await shot(page, "dv-temp-390x844-en-day");
    await expectNoSeriousA11y(page, "temperature sheet");
    await sheet.getByRole("button", { name: "\u00B0F" }).click();
    await expect(sheet.locator(".dv-primary")).toContainText("\u00B0F");
    await sheet.getByRole("button", { name: "\u00B0C" }).click();
    await sheet.locator("[role=listbox]").first().getByRole("option").nth(8).click();
    await sheet.locator("[role=listbox]").nth(1).getByRole("option").nth(4).click();
    await expect(sheet.locator(".dv-primary")).toHaveText("Save 38.4 \u00B0C");
    await sheet.locator(".dv-primary").click();
    await expect(page.locator("#dv-temp")).toHaveCount(0);
    await expect(page.locator(".dv-grp .dv-row").first()).toContainText("Temperature \u00B7 38.4 \u00B0C");
    await expect(page.locator(".dv-sq").first()).toContainText("38.4 \u00B0C");
    await expect(page.locator(".vk-toast")).toContainText(/Temperature logged/);
  });

  test("DV-S12 More, DV-S11 Settings, DV-S10 clinic card", async ({ page }) => {
    await setup(page);
    await openMore(page);
    await expect(page.locator("#vk-more [data-row]")).toHaveCount(7);
    await expect(page.locator("#vk-more .vk-mrow-title")).toHaveText(["Medicines", "Clinic card", "Patients and family", "Handoff summary", "Move to another phone", "Settings", "About and sources"]);
    await shot(page, "dv-more-390x844-en-day");
    await expectNoSeriousA11y(page, "more");
    await page.locator('[data-row="settings"]').click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("settings.");
    await expect(page.locator(".vk-choice-hint")).toContainText("Auto uses night colors from 6 pm to 6 am");
    // Run D: Language and Check every are two chevron rows; Check every opens a sheet with the five chips.
    await page.locator("[data-every-row]").click();
    await expect(page.locator("#dv-every .vk-pill")).toHaveCount(5);
    await page.locator("#dv-every .vk-pill").nth(2).click();
    await page.locator("#dv-every").waitFor({ state: "detached" });
    await expect(page.locator("[data-every-row] em")).toHaveText("2 h");
    await shot(page, "dv-settings-390x844-en-day");
    await expectNoSeriousA11y(page, "settings");
    await page.locator('[data-dock="home"]').click();
    await expect(page.locator(".dv-hero-2")).toContainText(/every 120 min/i);
    await openMore(page);
    await page.locator('[data-row="card"]').click();
    const card = page.locator(".dv-card");
    await expect(card.locator("h1")).toHaveText("Clinic card");
    await expect(card.locator(".dv-bncap")).toContainText("\u0995\u09CD\u09B2\u09BF\u09A8\u09BF\u0995 \u0995\u09BE\u09B0\u09CD\u09A1");
    await expect(card.locator(".dv-kk span[lang=en]").first()).toHaveText("Patient");
    await expect(card.locator(".dv-kk small[lang=bn]").first()).not.toBeEmpty();
    await expect(card).not.toContainText(/likely|normal|safe|recover|diagnos/i);
    await expect(card.getByRole("button", { name: "Copy card text" })).toBeVisible();
    await expect(card.getByRole("button", { name: "Print" })).toBeVisible();
    await shot(page, "dv-card-390x844-en-day");
    await expectNoSeriousA11y(page, "card");
    await page.emulateMedia({ media: "print" });
    await expect(page.locator(".vk-dockbar")).toBeHidden();
    await expect(card.getByRole("button", { name: "Print" })).toBeHidden();
    await shot(page, "dv-card-print-390x844-en-day");
  });
});

test.describe("English night, 360 x 640", () => {
  test.use({ locale: "en-US", viewport: { width: 360, height: 640 }, deviceScaleFactor: 2, colorScheme: "dark" });

  test("12.4: Log, the temperature sheet, More, Settings and the card fit at 360 x 640", async ({ page }) => {
    await setup(page);
    await toLog(page);
    await noOverflow(page, "log");
    await shot(page, "dv-log-360x640-en-night");
    await sq(page, "temperature").click();
    await settle(page);
    await expect(page.locator("#dv-temp .dv-primary")).toBeVisible();
    await noOverflow(page, "temp");
    await shot(page, "dv-temp-360x640-en-night");
    await page.keyboard.press("Escape");
    await page.locator("#dv-temp").waitFor({ state: "detached" });
    await openMore(page);
    await noOverflow(page, "more");
    await shot(page, "dv-more-360x640-en-night");
    await page.locator('[data-row="settings"]').click();
    await noOverflow(page, "settings");
    await shot(page, "dv-settings-360x640-en-night");
    await openMore(page);
    await page.locator('[data-row="card"]').click();
    await noOverflow(page, "card");
    await shot(page, "dv-card-360x640-en-night");
    await expectNoSeriousA11y(page, "night card");
  });
});

test.describe("Bangla, 390 x 844", () => {
  test.use({ locale: "bn-BD", viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, colorScheme: "light" });
    test.beforeEach(({ page }) => chooseBangla(page));

  test("Log, temperature, Settings and the card in Bangla (draft), no serious a11y findings", async ({ page }) => {
    await setup(page);
    await toLog(page);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("\u09B2\u09BF\u0996\u09C1\u09A8");
    await expect(page.locator(".dv-pill-o")).toHaveText("\u09B0\u0995\u09CD\u09A4\u09B8\u09B9");
    await shot(page, "dv-log-390x844-bn-day");
    await expectNoSeriousA11y(page, "bn log");
    await pickTemp(page, 37, 6);
    await expect(page.locator("#dv-temp .dv-primary")).toContainText("\u09E9\u09ED.\u09EC");
    await shot(page, "dv-temp-390x844-bn-day");
    await page.keyboard.press("Escape");
    await page.locator("#dv-temp").waitFor({ state: "detached" });
    await openMore(page);
    await page.locator('[data-row="settings"]').click();
    await shot(page, "dv-settings-390x844-bn-day");
    await expectNoSeriousA11y(page, "bn settings");
    await openMore(page);
    await page.locator('[data-row="card"]').click();
    await shot(page, "dv-card-390x844-bn-day");
    await expectNoSeriousA11y(page, "bn card");
  });
});



