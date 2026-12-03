// DV-POL3 (G6 critic fixes): the Bangla draft mark shows in Bangla on first run, home and settings and never in
// English; every tab fits at 360 px with a full label, no sideways scroll; the desktop context panel is present.
import { expect, test } from "@playwright/test";
import { expectNoSeriousA11y, helpButton, openApp, openSettings, startApp } from "../../../tools/e2e/helpers.mjs";

const mark = (page) => page.locator("header.dv-top .dv-draftmark");

for (const [lang, locale] of [["bn", "bn-BD"], ["en", "en-US"]]) {
  test.describe(`${lang} at 360x640`, () => {
    test.use({ locale, viewport: { width: 360, height: 640 } });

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

    test("every tab is on screen with a full label, no sideways scroll", async ({ page }) => {
      await openApp(page);
      await startApp(page);
      const m = await page.evaluate(() => {
        const { document, getComputedStyle } = globalThis;
        const nav = document.querySelector("nav.vk-nav");
        return {
          nav: [nav.scrollWidth, nav.clientWidth],
          doc: document.documentElement.scrollWidth,
          tabs: [...nav.querySelectorAll("button")].map((b) => {
            const r = b.getBoundingClientRect();
            const s = b.querySelector("span");
            return { label: s.textContent, left: r.left, right: r.right, w: r.width, h: r.height, clipped: s.scrollWidth > s.clientWidth + 1, px: parseFloat(getComputedStyle(s).fontSize) };
          }),
        };
      });
      expect(m.nav[0]).toBeLessThanOrEqual(m.nav[1]);
      expect(m.doc).toBeLessThanOrEqual(360);
      expect(m.tabs.length).toBe(7);
      for (const t of m.tabs) {
        expect(t.left, t.label).toBeGreaterThanOrEqual(0);
        expect(t.right, t.label).toBeLessThanOrEqual(360);
        expect(t.clipped, t.label).toBe(false);
        expect(t.px, t.label).toBeGreaterThanOrEqual(12);
        expect(t.h, t.label).toBeGreaterThanOrEqual(48);
        expect(t.w, t.label).toBeGreaterThanOrEqual(48);
      }
      await expect(helpButton(page)).toBeVisible();
      await expectNoSeriousA11y(page, `home-360-${lang}`);
    });

    test("with an urgent alert and Settings open, every tab stays above the hospital bar", async ({ page }) => {
      await openApp(page);
      await startApp(page);
      await page.locator(".dv-tile").first().click();
      await page.locator(".dv-tile").first().click();
      await page.locator("nav button").nth(1).click();
      await page.locator(".dv-signs li").first().locator("button").first().click();
      await page.locator(".dv-check .dv-cta").click();
      await expect(page.locator(".vk-alert-urgent").first()).toBeVisible();
      await openSettings(page);
      const bar = await page.locator(".vk-bar").boundingBox();
      for (const b of await page.locator("nav button").all()) {
        const r = await b.boundingBox();
        expect(r.y + r.height).toBeLessThanOrEqual(bar.y + 1);
      }
    });
  });

  test.describe(`${lang} desktop`, () => {
    test.use({ locale, viewport: { width: 1280, height: 800 } });

    test("context panel beside the app, with demo links", async ({ page }) => {
      await openApp(page);
      const side = page.locator("aside.dv-ctx");
      await expect(side).toBeVisible();
      await expect(side.getByRole("heading", { level: 2 })).toHaveText(lang === "bn" ? "ডেঙ্গু ভিজিল" : "Dengue Vigil");
      await expect(side.locator("strong")).toHaveText(lang === "bn" ? "সন্দেহ হলে এখনই হাসপাতালে যান।" : "If in doubt, go to hospital now.");
      await expect(side.locator('a[href="./?lang=en"]')).toBeVisible();
      await expect(side.locator('a[href="./?lang=bn"]')).toBeVisible();
      const box = await side.boundingBox();
      const shell = await page.locator(".vk-shell").boundingBox();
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
