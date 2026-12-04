// UI v2 Run A (U2-A02 to U2-A05, U2-A09) on both apps: dock, urgent pill, More sheet, top bar, toast layer.
// Skeleton R11.6: Settings, Handoff and Transfer are reached through More. P-U2-13: the urgent pill is on every
// screen and sheet, at least 56 x 56, not covered, and opens help in one tap, offline, within 1 s. P-U2-20: the dock
// fits at 360 x 640. DESIGN-SPEC 12.4, 12.5, 12.7, 12.10.
import { expect, test } from "@playwright/test";
import { helpButton, navButtons, openApp, openMore, openMoreRow, startApp } from "../helpers.mjs";

const ROWS = {
  "dengue-vigil": { settings: "settings", handoff: "handoff", transfer: "transfer" },
  "witching-hour": { settings: "settings", handoff: "guard", transfer: "transfer" },
};
const appOf = () => test.info().project.metadata.appId;

/** The element at the pill's centre is the pill (or inside it): nothing covers it. */
async function pillOnTop(page) {
  const b = await helpButton(page).boundingBox();
  expect(b.width).toBeGreaterThanOrEqual(56);
  expect(b.height).toBeGreaterThanOrEqual(56);
  const hit = await page.evaluate(([x, y]) => globalThis.document.elementFromPoint(x, y)?.closest(".vk-urgent") !== null, [b.x + b.width / 2, b.y + b.height / 2]);
  expect(hit, "urgent pill is not covered").toBe(true);
}

test("R11.6: Settings, Handoff and Transfer through More; a Back chip returns to More", async ({ page }) => {
  await openApp(page);
  await startApp(page);
  const rows = ROWS[appOf()];
  await openMoreRow(page, rows.settings);
  await expect(page.locator("fieldset").first()).toBeVisible();
  await openMoreRow(page, rows.handoff);
  await expect(page.locator("main h2").first()).toBeVisible();
  await openMoreRow(page, rows.transfer);
  await expect(page.locator("main").getByRole("button", { name: "Save a copy to a file" })).toBeVisible();
  // Dengue Vigil (Run D): a round Back button; Witching Hour keeps the chip.
  const chip = page.locator(appOf() === "dengue-vigil" ? "header .vk-backcircle" : "header .vk-backchip");
  await expect(chip).toHaveAttribute("aria-label", /More/);
  await chip.click();
  await expect(page.locator("#vk-more")).toBeVisible();
});

test("dock: nav named Main with 4 items, aria-current on the open tab, More opens a sheet", async ({ page }) => {
  await openApp(page);
  await startApp(page);
  await expect(page.locator('nav[aria-label="Main"]')).toHaveCount(1);
  await expect(navButtons(page)).toHaveCount(4);
  await expect(navButtons(page).first()).toHaveAttribute("aria-current", "page");
  await navButtons(page).nth(1).click();
  await expect(navButtons(page).nth(1)).toHaveAttribute("aria-current", "page");
  await expect(navButtons(page).first()).not.toHaveAttribute("aria-current", "page");
  await openMore(page);
  // Dengue Vigil's More is a page: the item is the current page, not a popup.
  if (appOf() === "dengue-vigil") await expect(navButtons(page).last()).toHaveAttribute("aria-current", "page");
  else await expect(navButtons(page).last()).toHaveAttribute("aria-expanded", "true");
});

test("sheet: closes on scrim, Escape and Back; focus returns to More; the pill stays on top and works", async ({ page }) => {
  test.skip(appOf() === "dengue-vigil", "Dengue Vigil's More is a full page (Run D); its Start and Temperature sheets are covered in ui2-flow and ui2-log");
  await openApp(page);
  await startApp(page);
  const more = page.locator('[data-dock="more"]');
  const sheet = page.locator("#vk-more");
  await openMore(page);
  await expect(sheet).toBeFocused();
  await pillOnTop(page);
  await page.mouse.click(195, 30); // the scrim, above the sheet
  await expect(sheet).toHaveCount(0);
  await expect(more).toBeFocused();
  await openMore(page);
  await page.keyboard.press("Escape");
  await expect(sheet).toHaveCount(0);
  await expect(more).toBeFocused();
  await openMore(page);
  await page.goBack();
  await expect(sheet).toHaveCount(0);
  await openMore(page);
  await helpButton(page).click();
  await expect(sheet).toHaveCount(0);
  await expect(page.locator("#vk-help-title")).toBeVisible();
});

test("P-U2-13: the urgent pill is on every dock screen, every More screen and the open sheet; offline it opens help within 1 s", async ({ page, context }) => {
  await openApp(page);
  await pillOnTop(page); // first run
  await startApp(page);
  const n = await navButtons(page).count();
  for (let i = 0; i < n; i++) {
    await navButtons(page).nth(i).click();
    await pillOnTop(page);
  }
  const ids = await page.locator("[data-row]").evaluateAll((els) => els.map((e) => e.getAttribute("data-row")));
  await page.keyboard.press("Escape");
  for (const id of ids) {
    if (id === "demo") continue; // leaves the page; covered by the app spec
    await openMoreRow(page, id);
    await pillOnTop(page);
  }
  await context.setOffline(true);
  await openMore(page);
  const t0 = Date.now();
  await helpButton(page).click();
  await expect(page.locator("#vk-help-title")).toBeVisible({ timeout: 1000 });
  expect(Date.now() - t0).toBeLessThan(1000);
  await context.setOffline(false);
});

for (const vp of [{ width: 360, height: 640, h: 52 }, { width: 390, height: 844, h: 56 }]) {
  test(`dock at ${vp.width} x ${vp.height}: items at least 48 x ${vp.h}, full one-line labels, no sideways scroll`, async ({ page }) => {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await openApp(page);
    await startApp(page);
    await openMore(page);
    const m = await page.evaluate(() => {
      const { document } = globalThis;
      return {
        doc: document.documentElement.scrollWidth,
        items: [...document.querySelectorAll("nav[aria-label] button")].map((b) => {
          const r = b.getBoundingClientRect();
          const s = b.querySelector(".vk-dock-label");
          return { label: s.textContent, w: r.width, h: r.height, right: r.right, clipped: s.scrollWidth > Math.ceil(r.width), lines: Math.round(s.getBoundingClientRect().height / parseFloat(getComputedStyle(s).lineHeight)) };
        }),
      };
    });
    expect(m.doc).toBeLessThanOrEqual(vp.width);
    for (const it of m.items) {
      expect(it.w, it.label).toBeGreaterThanOrEqual(48);
      expect(it.h, it.label).toBeGreaterThanOrEqual(vp.h);
      expect(it.right, it.label).toBeLessThanOrEqual(vp.width);
      expect(it.clipped, it.label).toBe(false);
      expect(it.lines, it.label).toBe(1);
    }
    await pillOnTop(page);
  });
}

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });
  test("12.10: opening and closing the More sheet starts no animation", async ({ page }) => {
    test.skip(appOf() === "dengue-vigil", "Dengue Vigil's More is a full page (Run D)");
    await openApp(page);
    await startApp(page);
    await openMore(page);
    expect(await page.evaluate(() => globalThis.document.getAnimations().length)).toBe(0);
    await page.keyboard.press("Escape");
    await expect(page.locator("#vk-more")).toHaveCount(0);
    expect(await page.evaluate(() => globalThis.document.getAnimations().length)).toBe(0);
  });
});

test("DV revision R2: the hospital pill is 56 tall and centred above the dock", async ({ page }) => {
  test.skip(appOf() !== "dengue-vigil", "Dengue Vigil only; Witching Hour keeps the pill beside the dock");
  await openApp(page);
  await startApp(page);
  for (const vp of [{ width: 390, height: 844 }, { width: 360, height: 640 }]) {
    await page.setViewportSize(vp);
    const pill = await helpButton(page).boundingBox();
    const dock = await page.locator("nav.vk-dock").boundingBox();
    expect(Math.abs(pill.height - 56), `pill height at ${vp.width}`).toBeLessThanOrEqual(0.5);
    expect(Math.abs(pill.x + pill.width / 2 - (dock.x + dock.width / 2)), `pill centred at ${vp.width}`).toBeLessThanOrEqual(1);
    expect(pill.y + pill.height, `pill above the dock at ${vp.width}`).toBeLessThanOrEqual(dock.y);
  }
});