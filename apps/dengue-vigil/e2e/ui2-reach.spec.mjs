/* global console */
// UI v2 Run A (U2-A07, U2-A09), Dengue Vigil: P-U2-12 reachability walk of the DESIGN-SPEC section 1 list, from Today,
// in at most 2 taps; the undo toast; axe on every screen in day and night, English and Bangla (12.6).
// Paths match test/ui2-reach.test.ts. Taps are counted, not assumed.
import { expect, test } from "@playwright/test";
import { dvStartWatch, expectNoSeriousA11y, helpButton, openApp, openMore, startApp, chooseBangla } from "../../../tools/e2e/helpers.mjs";

const main = (page) => page.locator("main");
const btn = (page, name) => main(page).getByRole("button", { name, exact: true });

/** item, taps from Today, what must be on screen after them. */
const ITEMS = [
  ["temperature", [], (p) => btn(p, "Temperature")],
  // DV revision R2: the log buttons are on the Log tab, one tap from Today.
  ["urine", ["dock:log"], (p) => p.locator(".dv-actions [data-sq=urine]")],
  ["vomit", ["dock:log"], (p) => p.locator(".dv-actions [data-sq=vomit]")],
  ["vomit with blood", ["dock:log"], (p) => p.locator(".dv-actions [data-sq=blood]")],
  ["fever break", [], (p) => btn(p, "The fever has come down")],
  ["warning-sign check", ["dock:signs"], (p) => p.locator(".dv-signs li").first()],
  ["medicine dose and override (plan form, dose button once a plan exists)", ["dock:more", "more:meds"], (p) => main(p).getByText("Add a medicine plan")],
  ["clinic card", ["dock:more", "more:card"], (p) => p.locator(".dv-card")],
  ["patient picker", ["top:people"], (p) => p.getByRole("group", { name: "People being watched" })],
  ["patient rename and remove", ["dock:more", "more:people"], (p) => main(p).getByLabel("Name")],
  ["handoff summary", ["dock:more", "more:handoff"], (p) => btn(p, "Confirm handoff")],
  ["transfer", ["dock:more", "more:transfer"], (p) => btn(p, "Save a copy to a file")],
  ["settings: language (top bar)", [], (p) => p.locator("header .dv-pill")],
  ["settings: language (Settings)", ["dock:more", "more:settings"], (p) => p.locator("[data-lang-row]")],
  ["settings: digits (Settings)", ["dock:more", "more:settings"], (p) => main(p).locator("fieldset").first()],
  ["settings: check interval (Settings)", ["dock:more", "more:settings"], (p) => p.locator("[data-every-row]")],
  ["settings: theme", ["dock:more", "more:settings"], (p) => main(p).getByRole("button", { name: /Auto/ })],
  ["about and sources", ["dock:more", "more:about"], (p) => main(p).getByRole("heading", { name: "About" })],
  ["log tab", ["dock:log"], (p) => p.getByRole("heading", { name: "log." })],
];

async function walk(page, path) {
  let taps = 0;
  for (const step of path) {
    const [k, id] = step.split(":");
    await page.locator(k === "dock" ? `[data-dock="${id}"]` : k === "top" ? "button.dv-circle" : `[data-row="${id}"]`).click();
    taps++;
  }
  return taps;
}
const toToday = async (page) => {
  if (await page.locator("#vk-more").count()) await page.keyboard.press("Escape");
  await page.locator('[data-dock="home"]').click();
};

test("P-U2-12: every DV item in the section 1 list opens in at most 2 taps from Today", async ({ page }) => {
  test.setTimeout(120_000);
  await openApp(page);
  // The top row shows the other language only; switch to English when the page opened in Bangla.
  if (await page.locator('header .dv-pill[lang="en"]').count()) await page.locator('header .dv-pill[lang="en"]').click();
  await startApp(page);
  const results = [];
  // Patient setup is the first thing on Today: 0 taps.
  await expect(btn(page, "A child")).toBeVisible();
  results.push(["patient setup", 0]);
  await btn(page, "A child").click();
  await btn(page, "Today").click();
  for (const [name, path, target] of ITEMS) {
    await toToday(page);
    const taps = await walk(page, path);
    await expect(target(page), name).toBeVisible();
    results.push([name, taps]);
  }
  // Check interval: on Today once the watch is open (after the fever-break item above, record it now).
  await toToday(page);
  await btn(page, "The fever has come down").click();
  await dvStartWatch(page); // no chip: the watch opens in the no-interval state, with the chips on Today
  await expect(page.locator(".dv-interval")).toBeVisible();
  results.push(["settings: check interval", 0]);
  const over = results.filter(([, n]) => n > 2);
  console.log(`DV reach: ${results.length} items, ${results.length - over.length} in at most 2 taps`);
  expect(over).toEqual([]);
});

test.describe("desktop", () => {
  test.use({ viewport: { width: 1280, height: 800 } });
  test("demo links are in the context panel beside the app, 0 taps", async ({ page }) => {
    await openApp(page);
    await expect(page.locator('aside.dv-ctx a[href="./?lang=en"]')).toBeVisible();
    await expect(page.locator('aside.dv-ctx a[href="./?lang=bn"]')).toBeVisible();
  });
});

test("toast: one at a time, role status, event name and time, Undo removes the log", async ({ page }) => {
  await openApp(page);
  // The top row shows the other language only; switch to English when the page opened in Bangla.
  if (await page.locator('header .dv-pill[lang="en"]').count()) await page.locator('header .dv-pill[lang="en"]').click();
  await startApp(page);
  await btn(page, "A child").click();
  await btn(page, "Today").click();
  await page.locator('[data-dock="log"]').click();
  await page.locator(".dv-actions [data-sq=urine]").click();
  const toast = page.locator(".vk-toast");
  await expect(toast).toHaveCount(1);
  await expect(toast).toHaveAttribute("role", "status");
  await expect(toast).toContainText(/logged, \d{2}:\d{2}/);
  await page.locator(".dv-actions [data-sq=vomit]").click();
  await expect(toast).toHaveCount(1);
  await expect(toast).toContainText(/Vomit/);
  await toast.getByRole("button", { name: "Undo" }).click();
  await expect(page.locator(".vk-toast", { hasText: "logged" })).toHaveCount(0);
  await expect(page.getByText("Last 6 hours: 0")).toBeVisible();
});

for (const [lang, scheme] of [["en", "light"], ["en", "dark"], ["bn", "light"], ["bn", "dark"]]) {
  test.describe(`axe ${lang} ${scheme === "dark" ? "night" : "day"}`, () => {
    test.use({ colorScheme: scheme, locale: lang === "bn" ? "bn-BD" : "en-US" });
    if (lang === "bn") test.beforeEach(({ page }) => chooseBangla(page));
    test("zero serious or critical on every screen, the More sheet and help", async ({ page }) => {
      test.setTimeout(180_000);
      await openApp(page);
      await expect(page.locator("html")).toHaveAttribute("lang", lang);
      await startApp(page);
      await main(page).locator(".dv-setup .dv-tile").first().click();
      await main(page).locator(".dv-grid .dv-tile").first().click();
      const where = `${lang}-${scheme}`;
      for (const id of ["home", "signs", "log"]) {
        await page.locator(`[data-dock="${id}"]`).click();
        await expectNoSeriousA11y(page, `${where} ${id}`);
      }
      await openMore(page);
      await expectNoSeriousA11y(page, `${where} more-sheet`);
      const ids = await page.locator("[data-row]").evaluateAll((els) => els.map((e) => e.getAttribute("data-row")));
      await page.keyboard.press("Escape");
      for (const id of ids) {
        await openMore(page);
        await page.locator(`[data-row="${id}"]`).click();
        await expectNoSeriousA11y(page, `${where} ${id}`);
      }
      await helpButton(page).click();
      await expectNoSeriousA11y(page, `${where} help`);
      await page.locator('[data-dock="log"]').click();
      await page.locator(".dv-actions [data-sq=urine]").click();
      await expect(page.locator(".vk-toast")).toBeVisible();
      await expect(page.locator(".dv-grp .dv-lrow")).toHaveCount(1); // the new row slides in; the scan waits for it
      await expectNoSeriousA11y(page, `${where} toast`);
    });
  });
}


