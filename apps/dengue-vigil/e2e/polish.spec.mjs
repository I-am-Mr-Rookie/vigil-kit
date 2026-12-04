// DV-POL3 (G6 critic fixes): the Bangla draft mark shows in Bangla on first run, home and settings and never in
// English; every tab fits at 360 px with a full label, no sideways scroll; the desktop context panel is present.
import { expect, test } from "@playwright/test";
import { expectNoSeriousA11y, helpButton, openApp, openSettings, startApp, chooseBangla } from "../../../tools/e2e/helpers.mjs";

const mark = (page) => page.locator("header.vk-topbar .dv-draftmark");

for (const [lang, locale] of [["bn", "bn-BD"], ["en", "en-US"]]) {
  test.describe(`${lang} at 360x640`, () => {
    test.use({ locale, viewport: { width: 360, height: 640 } });
    if (lang === "bn") test.beforeEach(({ page }) => chooseBangla(page));

    test(`draft mark ${lang === "bn" ? "shown" : "hidden"} on first run, home and settings`, async ({ page }) => {
      await openApp(page);
      await expect(page.locator("html")).toHaveAttribute("lang", lang);
      const check = async () => {
        if (lang === "bn") {
          await expect(mark(page)).toBeVisible();
          await expect(mark(page)).toHaveText("বাংলা খসড়া, পর্যালোচনা চলছে");
          await expect(mark(page)).toHaveAttribute("lang", "bn");
        } else await expect(mark(page)).toHaveCount(0);
      };
      await check(); // first run
      await startApp(page);
      await check(); // home
      await openSettings(page);
      await check(); // settings
    });

    test("UI v2 dock at 360: 4 items of at least 48 x 52, full labels, no sideways scroll (P-U2-20)", async ({ page }) => {
      await openApp(page);
      await startApp(page);
      const m = await page.evaluate(() => {
        const { document } = globalThis;
        const nav = document.querySelector('nav[aria-label]');
        return {
          doc: document.documentElement.scrollWidth,
          tabs: [...nav.querySelectorAll("button")].map((b) => {
            const r = b.getBoundingClientRect();
            const s = b.querySelector("span");
            return { label: s.textContent, left: r.left, right: r.right, w: r.width, h: r.height, clipped: s.scrollWidth > s.clientWidth + 1 || r.width < s.scrollWidth };
          }),
        };
      });
      expect(m.doc).toBeLessThanOrEqual(360);
      expect(m.tabs.length).toBe(4);
      for (const t of m.tabs) {
        expect(t.left, t.label).toBeGreaterThanOrEqual(0);
        expect(t.right, t.label).toBeLessThanOrEqual(360);
        expect(t.clipped, t.label).toBe(false);
        expect(t.h, t.label).toBeGreaterThanOrEqual(52);
        expect(t.w, t.label).toBeGreaterThanOrEqual(48);
      }
      await expect(helpButton(page)).toBeVisible();
      await expect(helpButton(page).locator(".vk-urgent-icon")).toBeVisible(); // DV revision R2: the pill keeps its icon at every width
      await expectNoSeriousA11y(page, `home-360-${lang}`);
    });

    test("with an urgent alert and Settings open, the dock and the pill stay clear of each other and on screen", async ({ page }) => {
      await openApp(page);
      await startApp(page);
      await page.locator(".dv-tile").first().click();
      await page.locator(".dv-tile").first().click();
      await page.locator("nav button").nth(1).click();
      await page.locator(".dv-signs li").first().locator("button").first().click(); // a Yes saves the check and opens Go to hospital now
      await expect(page.locator(".vk-alert-urgent").first()).toBeVisible();
      await openSettings(page);
      const pill = await helpButton(page).boundingBox();
      // DV revision R2: the pill sits above the full-width dock, so it ends where the dock begins.
      for (const b of await page.locator("nav button").all()) {
        const r = await b.boundingBox();
        expect(pill.y + pill.height).toBeLessThanOrEqual(r.y);
        expect(r.y + r.height).toBeLessThanOrEqual(640);
      }
      expect(pill.y + pill.height).toBeLessThanOrEqual(640);
    });
  });
  test.describe(`${lang} desktop`, () => {
    test.use({ locale, viewport: { width: 1280, height: 800 } });
    if (lang === "bn") test.beforeEach(({ page }) => chooseBangla(page));

    test("context panel beside the app, with demo links", async ({ page }) => {
      await openApp(page);
      const side = page.locator("aside.dv-ctx");
      await expect(side).toBeVisible();
      await expect(side.getByRole("heading", { level: 2 })).toHaveText(lang === "bn" ? "ডেঙ্গু ভিজিল" : "Dengue Vigil");
      await expect(side.locator("strong")).toHaveText(lang === "bn" ? "সন্দেহ হলে এখনই হাসপাতালে যান।" : "If in doubt, go to hospital now.");
      await expect(side.locator('a[href="./?lang=en"]')).toBeVisible();
      await expect(side.locator('a[href="./?lang=bn"]')).toBeVisible();
      const box = await side.boundingBox();
      const shell = await page.locator(".vk-frame").boundingBox();
      expect(box.x + box.width).toBeLessThanOrEqual(shell.x); // beside the app, never over it
      await expectNoSeriousA11y(page, `desktop-${lang}`);
      await side.locator(`a[href="./?lang=${lang === "bn" ? "en" : "bn"}"]`).click();
      await expect(page.locator("html")).toHaveAttribute("lang", lang === "bn" ? "en" : "bn");
    });
  });
}

test("context panel is hidden on a phone", async ({ page }) => {
  await openApp(page);
  await expect(page.locator("aside.dv-ctx")).toBeHidden();
});
