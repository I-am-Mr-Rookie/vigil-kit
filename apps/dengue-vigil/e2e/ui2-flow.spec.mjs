// UI v2 Run D (U2-G01 to G05, U2-I03), Dengue Vigil: the Start the watch sheet, the check (Yes, No, Not sure), the end of
// the list, Check saved, and Go to hospital now. Every verified quote stays reachable. English and Bangla, day and night,
// 390 x 844 and 360 x 640. Screenshots of the screens go to docs/design/ui-v2/compare/run-d/ for the visual review, only
// with E2E_SHOTS=1. The clock is pinned to 11:00 Dhaka because the Automatic theme follows it (night from 6 pm), so a day
// shot is day at any hour; a dark scheme is night at any hour.
import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { expect, test } from "@playwright/test";
import { dvAnswerAllNo, dvStartWatch, expectNoSeriousA11y, helpButton, openApp, startApp, chooseBangla } from "../../../tools/e2e/helpers.mjs";

const OUT = fileURLToPath(new globalThis.URL("../../../docs/design/ui-v2/compare/run-d/", import.meta.url));
const main = (page) => page.locator("main");
const dock = (page, id) => page.locator(`[data-dock="${id}"]`);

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

/** First run, the patient set up (a child, fever began today), on Today. */
async function setup(page) {
  await openApp(page);
  await startApp(page);
  await main(page).locator(".dv-setup .dv-tile").first().click();
  await main(page).locator(".dv-grid .dv-tile").first().click();
  await page.locator(".dv-hero .dv-primary").waitFor();
}

/** Opens the watch with the Start sheet and no interval chip. */
async function openWatch(page, chip = null) {
  await page.locator(".dv-hero .dv-primary").click();
  await dvStartWatch(page, chip);
  await expect(page.locator(".dv-wbox")).toBeVisible();
}

test.describe("English, 390 x 844", () => {
  test.use({ locale: "en-US", viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, colorScheme: "light" });

  test("DV-S3b: the sheet shows Q-005 and Q-002, no chip is selected, Start is enabled and opens the watch", async ({ page }) => {
    await setup(page);
    await page.locator(".dv-hero .dv-primary").click();
    const sheet = page.locator("#dv-start");
    await expect(sheet).toBeVisible();
    await expect(sheet.getByRole("heading", { name: "Start the 48-hour watch?" })).toBeVisible();
    await expect(sheet.locator("blockquote")).toHaveCount(2);
    await expect(sheet.locator("blockquote").nth(0)).toContainText("Temperature will decrease; this does not mean the person is necessarily recovering.");
    await expect(sheet.locator("blockquote").nth(1)).toContainText("Warning signs of progression to severe dengue usually occur in the late febrile phase around the time of defervescence.");
    await expect(sheet.locator("blockquote a")).toHaveCount(2); // each with its source link
    await expect(sheet.locator('.vk-pill[aria-pressed="true"]')).toHaveCount(0);
    await expect(sheet.locator(".dv-primary")).toBeEnabled();
    await shot(page, "dv-s3b-390x844-en-day");
    await expectNoSeriousA11y(page, "start sheet");
    await sheet.locator(".dv-primary").click();
    await expect(page.locator(".dv-hero")).toHaveAttribute("data-phase", "open-no-interval");
    await expect(page.locator(".dv-hero-1")).toHaveText("Do the first warning-sign check now.");
    await expect(page.locator(".dv-hero .dv-interval")).toBeVisible();
  });

  test("DV-S3b: a chosen chip is kept, and tapping it again clears it", async ({ page }) => {
    await setup(page);
    await page.locator(".dv-hero .dv-primary").click();
    const sheet = page.locator("#dv-start");
    await sheet.locator(".vk-pill").nth(1).click();
    await expect(sheet.locator('.vk-pill[aria-pressed="true"]')).toHaveCount(1);
    await sheet.locator(".vk-pill").nth(1).click();
    await expect(sheet.locator('.vk-pill[aria-pressed="true"]')).toHaveCount(0);
    await sheet.locator(".vk-pill").nth(2).click();
    await sheet.locator(".dv-primary").click();
    await expect(page.locator(".dv-hero-2")).toContainText(/every 120 min/i);
  });

  test("DV-S7: progress, stitches, Q-004, one card per item with Bangla; No fills with a tick, tapping again clears", async ({ page }) => {
    await setup(page);
    await openWatch(page, 1);
    await page.locator(".dv-hero .dv-primary").click();
    await expect(page.locator(".dv-ttl")).toHaveText("Check for warning signs");
    const items = page.locator(".dv-signs > li");
    await expect(items).toHaveCount(11);
    await expect(page.locator(".dv-tsub")).toContainText("0 of 11");
    await expect(page.locator(".dv-prog i")).toHaveCount(11);
    await expect(main(page).locator("blockquote").first()).toContainText("watch for severe symptoms and contact your doctor as soon as possible if you notice any.");
    await expect(items.first().locator('[lang="bn"]')).not.toBeEmpty(); // the Bangla line
    await expect(items.first().locator("button")).toHaveText(["Yes", "No", "Not sure"]);
    const no = items.first().locator("button").nth(1);
    await no.click();
    await expect(no).toHaveAttribute("aria-pressed", "true");
    await expect(no.locator("svg.dv-tick")).toHaveCount(1);
    await expect(page.locator(".dv-tsub")).toContainText("1 of 11");
    await expect(page.locator(".dv-prog i.on")).toHaveCount(1);
    await no.click();
    await expect(no).toHaveAttribute("aria-pressed", "false");
    await expect(page.locator(".dv-tsub")).toContainText("0 of 11");
    // No red on an answer: a No fills with the ink colour.
    await no.click();
    await expect(no).toHaveCSS("background-color", "rgb(20, 20, 20)");
    await shot(page, "dv-s7-390x844-en-day");
  });

  test("DV-S7b: Save is dimmed until every item has an answer; tapping it names the gap and saves nothing", async ({ page }) => {
    await setup(page);
    await openWatch(page, 1);
    await page.locator(".dv-hero .dv-primary").click();
    const save = page.locator(".dv-save");
    await expect(save).toHaveAttribute("aria-disabled", "true");
    await page.locator(".dv-signs > li").first().locator("button").nth(1).click();
    await save.click({ force: true }); // aria-disabled, not disabled: a tap is allowed and names the gap
    await expect(page.getByRole("status").filter({ hasText: "Answer every item first" })).toBeVisible();
    await expect(page.locator(".dv-miss")).toHaveCount(10);
    await expect(page.locator(".dv-saved")).toHaveCount(0);
    await expect(page.locator(".dv-close blockquote")).toHaveCount(2); // Q-003 and Q-008 are the last thing before Save
    await expect(page.locator(".dv-close-t")).toHaveText("If any warning sign appears, seek care now.");
    await dvAnswerAllNo(page);
    await expect(save).toHaveAttribute("aria-disabled", "false");
    await expect(page.locator(".dv-miss")).toHaveCount(0);
    await shot(page, "dv-s7b-390x844-en-day");
  });

  test("DV-S7c: all No, Save: the saved screen with the time, the next check, the closing prompt, and Back to Today; no praise words", async ({ page }) => {
    await setup(page);
    await openWatch(page, 1);
    await page.locator(".dv-hero .dv-primary").click();
    await dvAnswerAllNo(page);
    await page.locator(".dv-save").click();
    const saved = page.locator(".dv-saved");
    await expect(saved).toBeVisible();
    await expect(saved.locator("h1")).toContainText("Check saved,");
    await expect(saved.locator("h1 b")).toHaveText(/\d{1,2}:\d{2} (am|pm)/);
    await expect(saved.locator(".dv-tsub")).toContainText("Added to the clinic card. Next check at");
    await expect(saved.locator(".dv-chip")).toHaveCount(3);
    await expect(saved.locator(".dv-close-t")).toHaveText("If any warning sign appears, seek care now.");
    await expect(saved.locator(".dv-close-src a")).toHaveCount(2);
    const text = (await saved.innerText()).toLowerCase();
    for (const w of ["well", "fine", "safe", "normal", "all clear", "great", "good job"]) expect(text, w).not.toMatch(new RegExp(`\\b${w}\\b`));
    await shot(page, "dv-s7c-390x844-en-day");
    await expectNoSeriousA11y(page, "check saved");
    await saved.getByRole("button", { name: "Back to Today" }).click();
    await expect(page.locator(".dv-hero")).toHaveAttribute("data-phase", "open");
    await expect(page.locator(".dv-hero-2")).toContainText("Last check");
    await expect(dock(page, "home")).toHaveAttribute("aria-current", "page");
  });

  test("DV-S7 to DV-S9: a Yes saves an incomplete check and opens Go to hospital now at once, with the reason, Q-003 and the pill ring; Back returns to the check", async ({ page }) => {
    await setup(page);
    await openWatch(page, 1);
    await page.locator(".dv-hero .dv-primary").click();
    const items = page.locator(".dv-signs > li");
    await items.nth(0).locator("button").nth(1).click(); // No on the first item
    await items.nth(1).locator("button").nth(0).click(); // Yes on the second
    const go = page.getByRole("region", { name: "Go to hospital now" });
    await expect(go).toBeVisible();
    await expect(helpButton(page)).toHaveAttribute("aria-current", "page");
    await expect(go.locator(".dv-hospital-list li")).toContainText(["persistent vomiting"]);
    await expect(go.locator(".dv-hospital-list li", { hasText: "persistent vomiting" })).toContainText("Yes");
    await expect(go).toContainText("People with these severe symptoms should seek care immediately.");
    await expect(go.locator("h2")).toHaveText("Go to hospital now");
    await expect(go.locator(".dv-hospital-other")).toContainText("\u09B9\u09BE\u09B8\u09AA\u09BE\u09A4\u09BE\u09B2"); // the Bangla title line
    await expect(go.locator("a.dv-hospital-row")).toHaveCount(2);
    await expect(go.getByRole("button", { name: /Open clinic card/ })).toBeVisible();
    await expect(page.getByRole("alert")).toHaveCount(1);
    await shot(page, "dv-s9-390x844-en-day");
    await expectNoSeriousA11y(page, "go reasons");
    await go.getByRole("button", { name: "Back" }).click();
    await expect(page.locator(".dv-check")).toBeVisible();
    await expect(items.nth(1).locator("button").nth(0)).toHaveAttribute("aria-pressed", "true"); // the answers are kept
    await expect(items.nth(0).locator("button").nth(1)).toHaveAttribute("aria-pressed", "true");
    // Answered all the rest, then Save: the check holds a Yes, so it ends on Go to hospital now, never on the saved screen.
    for (let i = 2; i < 11; i++) await items.nth(i).locator("button").nth(1).click();
    await page.locator(".dv-save").click();
    await expect(page.getByRole("region", { name: "Go to hospital now" })).toBeVisible();
    await expect(page.locator(".dv-saved")).toHaveCount(0);
  });

  test("DV-S9 with no reason: the worried line, Q-003 and Q-008, the call rows with sources, the clinic card row", async ({ page }) => {
    await setup(page);
    await helpButton(page).click();
    const go = page.getByRole("region", { name: "Go to hospital now" });
    await expect(go.locator(".dv-hospital-none")).toHaveText("Go to hospital now if you are worried");
    await expect(go.locator("blockquote")).toHaveCount(2);
    await expect(go).toContainText("Return immediately to medical care if warning signs appear");
    await expect(go.locator("a.dv-hospital-row[href='tel:999']")).toContainText("Call 999");
    await expect(go.locator("a.dv-hospital-row[href='tel:16263']")).toContainText("Health helpline (DGHS), advice only");
    await expect(go).not.toContainText(/hospital name|km\b|minutes away/i);
    await go.getByRole("button", { name: /Open clinic card/ }).click();
    await expect(page.locator(".dv-card")).toBeVisible();
  });

  test("DV-S9 opens within 1 s offline", async ({ page, context }) => {
    await setup(page);
    await context.setOffline(true);
    const t0 = globalThis.performance.now();
    await helpButton(page).click();
    await expect(page.getByRole("region", { name: "Go to hospital now" })).toBeVisible({ timeout: 1000 });
    expect(globalThis.performance.now() - t0).toBeLessThan(1000);
    await context.setOffline(false);
  });
});

test.describe("360 x 640", () => {
  test.use({ locale: "en-US", viewport: { width: 360, height: 640 }, deviceScaleFactor: 2, colorScheme: "light" });

  test("12.4: the check, the saved screen and Go to hospital now fit with no sideways scroll; the Today primary stays at y >= 384", async ({ page }) => {
    await setup(page);
    await openWatch(page, 1);
    const primary = await page.locator(".dv-hero .dv-primary").boundingBox();
    const pill = await helpButton(page).boundingBox();
    expect(primary.y).toBeGreaterThanOrEqual(384);
    expect(primary.y + primary.height).toBeLessThanOrEqual(pill.y);
    await page.locator(".dv-hero .dv-primary").click();
    for (const b of await page.locator(".dv-ans").all()) {
      const r = await b.boundingBox();
      expect(r.height).toBeGreaterThanOrEqual(48);
      expect(r.width).toBeGreaterThanOrEqual(48);
    }
    await shot(page, "dv-s7-360x640-en-day");
    await dvAnswerAllNo(page);
    await page.locator(".dv-save").click();
    await expect(page.locator(".dv-saved")).toBeVisible();
    await page.waitForTimeout(600);
    expect(await page.evaluate(() => globalThis.document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
    const back = await page.locator(".dv-saved .dv-primary").boundingBox();
    expect(back.width).toBeGreaterThan(300);
    await shot(page, "dv-s7c-360x640-en-day");
    await helpButton(page).click();
    await expect(page.getByRole("region", { name: "Go to hospital now" })).toBeVisible();
    expect(await page.evaluate(() => globalThis.document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
    await shot(page, "dv-s9-360x640-en-day");
  });
});

for (const [lang, scheme] of [["bn", "light"], ["en", "dark"], ["bn", "dark"]]) {
  test.describe(`${lang} ${scheme === "dark" ? "night" : "day"}, 390 x 844`, () => {
    test.use({ locale: lang === "bn" ? "bn-BD" : "en-US", viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, colorScheme: scheme });
    if (lang === "bn") test.beforeEach(({ page }) => chooseBangla(page));

    test("start sheet, check, saved and Go to hospital now: no serious axe violation; Bangla lines carry lang", async ({ page }) => {
      test.setTimeout(120_000);
      await setup(page);
      const where = `${lang}-${scheme}`;
      await page.locator(".dv-hero .dv-primary").click();
      await expect(page.locator("#dv-start")).toBeVisible();
      await expectNoSeriousA11y(page, `${where} start sheet`);
      await shot(page, `dv-s3b-390x844-${where}`);
      await dvStartWatch(page, 1);
      await page.locator(".dv-hero .dv-primary").click();
      await expect(page.locator(".dv-signs > li").first().locator('[lang="bn"]')).not.toBeEmpty();
      await expectNoSeriousA11y(page, `${where} check`);
      await shot(page, `dv-s7-390x844-${where}`);
      await dvAnswerAllNo(page);
      await expectNoSeriousA11y(page, `${where} check end`);
      await page.locator(".dv-save").click();
      await expect(page.locator(".dv-saved")).toBeVisible();
      await expectNoSeriousA11y(page, `${where} saved`);
      await shot(page, `dv-s7c-390x844-${where}`);
      await helpButton(page).click();
      await expect(page.locator("#vk-help-title")).toBeVisible();
      await expectNoSeriousA11y(page, `${where} go`);
      await shot(page, `dv-s9-390x844-${where}`);
    });
  });
}
