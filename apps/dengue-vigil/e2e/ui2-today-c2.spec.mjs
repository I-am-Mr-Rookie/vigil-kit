// UI v2 Run C2 (UI2-06, DV revision R2): Today journeys in English and Bangla, day and night; changing the check
// interval from Today; 360 x 640 reachability of the primary button (DV-S4s); axe; and the demo-state screenshots into
// docs/design/ui-v2/compare/run-c2/ (names {app}-{screen}-{w}x{h}-{lang}-{theme}.png), written only with E2E_SHOTS=1.
// Demo state, as in the reference PNGs: Rahim, illness day 5 (fever started Sun 03:00), the fever came down 31 h 12 m
// ago (Tue 8:40 pm), checks every 60 min, last check 42 min ago. DV-S6 is the same watch at 52 h 20 m.
// The clock is faked (Asia/Dhaka); the theme is chosen in Settings so day shots stay day at night hours.
import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { expect, test } from "@playwright/test";
import { dvAnswerAllNo, dvStartWatch, expectNoSeriousA11y, helpButton, chooseBangla } from "../../../tools/e2e/helpers.mjs";

const OUT = fileURLToPath(new globalThis.URL("../../../docs/design/ui-v2/compare/run-c2/", import.meta.url));
const START = new Date("2026-11-29T03:00:00+06:00"); // Sunday, illness day 1
const MIN = 60_000;
const M = { width: 390, height: 844 };
const S = { width: 360, height: 640 };

const clearToasts = async (page) => {
  await page.clock.fastForward(11_000);
  const notice = page.locator(".vk-toast:not(:has(circle)) button"); // the offline-ready notice; never Undo
  if (await notice.count()) await notice.first().click().catch(() => undefined);
};
const nowMs = (page) => page.evaluate(() => new globalThis.Date().getTime());
const ffTo = async (page, at) => page.clock.fastForward(Math.max(0, at - (await nowMs(page))));

async function setTheme(page, mode) {
  await page.locator('[data-dock="more"]').click();
  await page.locator('[data-row="settings"]').click();
  await page.locator("fieldset.vk-field").last().locator("button").nth(mode === "day" ? 0 : 1).click();
}

/**
 * Opens the app with a fake clock and leads it to the demo state. `sinceBreakMin` and `sinceCheckMin` are how long ago the
 * fever came down and the last complete check were at the end; `interval` is the chip index (1 = 60 min) or null.
 */
async function seed(page, { mode = "day", sinceBreakMin = 31 * 60 + 12, sinceCheckMin = 42, interval = 1, brk = true, breakAfterMin = 65 * 60 + 40 } = {}) {
  await page.clock.install({ time: START });
  await page.goto("watch/");
  await page.locator(".vk-frame").waitFor();
  await page.locator("main section.vk-panel > .vk-primary").click();
  await page.locator("button.dv-circle").click();
  await page.locator("main input").first().fill("Rahim");
  await page.locator("main input").first().locator("xpath=following::button[1]").click();
  await setTheme(page, mode);
  await page.locator('[data-dock="home"]').click();
  await page.locator(".dv-setup .dv-tile").first().click(); // a child
  await page.locator(".dv-grid .dv-tile").first().click(); // illness began today (Sunday 3 am)
  await clearToasts(page);
  if (!brk) return null;
  await page.clock.fastForward(breakAfterMin * MIN); // default: Tue 8:40 pm
  await page.locator(".dv-hero .dv-primary").click();
  await dvStartWatch(page, interval); // the Start the watch sheet; the chip is picked in it
  await page.locator(".dv-wbox").waitFor();
  const brokeAt = await nowMs(page);
  await clearToasts(page);
  const end = brokeAt + sinceBreakMin * MIN + 30_000;
  if (sinceCheckMin !== null) {
    await ffTo(page, end - sinceCheckMin * MIN - 40_000);
    await page.locator('[data-dock="signs"]').click();
    await dvAnswerAllNo(page);
    await page.locator(".dv-check .dv-save").click();
    await page.locator('[data-dock="home"]').click();
    await clearToasts(page);
  }
  await ffTo(page, end);
  // The Q-006 note ("Keep watching") is open from illness day 3; the reference PNGs show it acknowledged ("Got it").
  const note = page.locator(".vk-alert-info:not(.vk-alert-seen)");
  if (await note.count()) await note.first().getByRole("button").last().click(); // "Got it"
  await page.evaluate(() => globalThis.scrollTo(0, 0));
  return brokeAt;
}

/** Waits for the real-time ring and Spark entrance (CSS animations do not follow the fake clock), then saves a PNG. */
async function shot(page, name) {
  await page.evaluate(() => globalThis.document.fonts.ready);
  await page.waitForTimeout(1500);
  await page.evaluate(() => globalThis.scrollTo(0, 0));
  if (!globalThis.process.env.E2E_SHOTS) return;
  mkdirSync(OUT, { recursive: true });
  await page.screenshot({ path: `${OUT}${name}.png` });
}

/** Scrolls a block to the middle of the viewport and saves the viewport (the signature watch card and the log tiles). */
async function shotScrolled(page, selector, name) {
  await page.locator(selector).evaluate((el) => { // scroll the page only; scrollIntoView would also slide the tile row sideways
    const r = el.getBoundingClientRect();
    globalThis.scrollBy(0, r.top + r.height / 2 - globalThis.innerHeight / 2);
  });
  await page.waitForTimeout(400);
  if (!globalThis.process.env.E2E_SHOTS) return;
  mkdirSync(OUT, { recursive: true });
  await page.screenshot({ path: `${OUT}${name}.png` });
}

const ringArc = (page) => page.evaluate(() => {
  const a = globalThis.document.querySelector(".dv-ring-arc");
  return a === null ? null : 1 - Number(a.getAttribute("stroke-dashoffset")) / Number(a.getAttribute("stroke-dasharray").split(" ")[0]);
});

test.describe("English, 390 x 844", () => {
  test.use({ locale: "en-US", viewport: M, deviceScaleFactor: 2, colorScheme: "light", timezoneId: "Asia/Dhaka" });

  test("DV-S3 open, day: strip, hero, doubt line, watch card with 24 h and 48 h marks, tiles; Q-001 labelled", async ({ page }) => {
    await seed(page);
    await expect(page.locator("header")).toContainText("Rahim");
    await expect(page.locator("header")).toContainText("Illness day 5");
    await expect(page.locator(".dv-strip li")).toHaveCount(7);
    await expect(page.locator(".dv-hero-1")).toHaveText("Next warning-sign check in 18 min");
    await expect(page.locator(".dv-hero-2")).toHaveText("Last check 3:10 am \u00B7 every 60 min, your choice");
    await expect(page.locator(".dv-primary")).toHaveText("Check warning signs now");
    await expect(page.locator(".dv-doubt")).toHaveText("If in doubt, go to hospital now.");
    await expect(page.locator(".dv-big")).toHaveText(/31\s*h\s*12\s*m/);
    await expect(page.locator(".dv-wbox .dv-grey").nth(1)).toContainText("since the fever came down, Tue 8:40 pm");
    const tl = page.locator(".dv-tl");
    await expect(tl.locator(".dv-tl-tick")).toHaveCount(2);
    await expect(tl.locator(".dv-tl-label")).toHaveText(["24 h", "48 h"]);
    await expect(tl.locator(".dv-tl-now")).toHaveCount(1);
    await expect(tl).toHaveAttribute("data-quote", "Q-001");
    await expect(page.locator(".dv-window")).toBeVisible();
    await expect(page.locator(".dv-tiles .dv-logtile")).toHaveCount(5);
    await expect(helpButton(page)).toHaveCSS("background-color", "rgb(211, 47, 47)");
    const arc = await ringArc(page);
    expect(arc).toBeGreaterThan(0.69);
    expect(arc).toBeLessThan(0.72); // 42 of 60 minutes
  });

  test("DV-S3 before the fever comes down, day: no watch, the watch-starts line, one button, two tiles", async ({ page }) => {
    await seed(page, { brk: false });
    await ffTo(page, START.getTime() + (3 * 24 + 15) * 60 * MIN + 10 * MIN); // Wed 6:10 pm, illness day 4
    const note = page.locator(".vk-alert-info:not(.vk-alert-seen)"); // the reference PNG shows no open note
    if (await note.count()) await note.first().getByRole("button").last().click();
    await clearToasts(page);
    await expect(page.locator("header")).toContainText("Illness day 4");
    await expect(page.locator(".dv-wbox")).toHaveCount(0);
    await expect(page.locator(".dv-hero-2")).toHaveText("The watch starts when you record that the fever has come down.");
    await expect(page.locator(".dv-primary")).toHaveText("The fever has come down");
    await expect(page.locator(".dv-tiles .dv-logtile")).toHaveCount(2);
    await expect(page.locator(".dv-doubt")).toHaveText("If in doubt, go to hospital now.");
    await shot(page, "dv-s3-390x844-en-day");
  });

  test("DV-S4: the same screen, scrolled content reachable; every verified quote stays reachable from Today", async ({ page }) => {
    await seed(page);
    await shot(page, "dv-s4-390x844-en-day");
    await shotScrolled(page, ".dv-wbox", "dv-s4-watch-390x844-en-day");
    await shotScrolled(page, ".dv-tiles", "dv-s4-tiles-390x844-en-day");
    // Q-001 is the timeline label; Q-004 is on the check screen, one tap away; Q-003 and Q-008 are on the Go screen.
    await page.locator(".dv-primary").click();
    await expect(page.locator(".dv-check blockquote").first()).toContainText("watch for severe symptoms"); // Q-004, then Q-003 and Q-008 in the closing prompt
    await expect(page.locator(".dv-check .dv-close blockquote")).toHaveCount(2);
    await helpButton(page).click();
    await expect(page.getByRole("region", { name: "Go to hospital now" })).toContainText("People with these severe symptoms should seek care immediately.");
  });

  test("interval change from Today: tap the last-check line or the next-check headline, pick another interval", async ({ page }) => {
    await seed(page);
    for (const target of [".dv-hero-2", ".dv-hero-1"]) {
      await expect(page.locator(".dv-hero .dv-interval")).toHaveCount(0);
      await page.locator(target).click();
      await expect(page.locator(".dv-hero .dv-interval")).toBeVisible();
      await page.locator(".dv-hero .vk-pill").nth(2).click(); // 2 h
      await expect(page.locator(".dv-hero .dv-interval")).toHaveCount(0);
      await expect(page.locator(".dv-hero-2")).toContainText("every 120 min");
      await expect(page.locator(".dv-hero-1")).toContainText("Next warning-sign check in 78 min");
      await page.locator(".dv-hero-2").click();
      await page.locator(".dv-hero .vk-pill").nth(1).click(); // back to 60 min
      await expect(page.locator(".dv-hero-2")).toContainText("every 60 min");
    }
    // The choice is kept when the app is reloaded (the interval is a caregiver parameter).
    await expect(page.locator(".dv-hero-1")).toContainText("Next warning-sign check in");
  });

  test("DV-S4 axe, day", async ({ page }) => {
    await seed(page);
    await expectNoSeriousA11y(page, "dv today day");
  });
});

test.describe("English night, 390 x 844", () => {
  test.use({ locale: "en-US", viewport: M, deviceScaleFactor: 2, colorScheme: "dark", timezoneId: "Asia/Dhaka" });

  test("DV-S6 past 48 h, night: the watch stays open, the keep-watching line replaces the doubt line, no marker changes", async ({ page }) => {
    await seed(page, { mode: "night", sinceBreakMin: 52 * 60 + 20, sinceCheckMin: 15 });
    await expect(page.locator(".dv-big")).toHaveText(/52\s*h\s*20\s*m/);
    await expect(page.locator(".dv-doubt")).toHaveCount(1);
    await expect(page.locator(".dv-doubt .dv-hospital-mark")).toHaveCount(0);
    await expect(page.locator(".dv-doubt")).toContainText("Keep watching");
    await expect(page.locator(".dv-tl .dv-tl-tick")).toHaveCount(2);
    await expect(page.locator(".dv-primary")).toBeVisible();
    // The hospital pill is the token red (DV-REVISION 1), not the lighter red used for red text.
    await expect(helpButton(page)).toHaveCSS("background-color", "rgb(212, 56, 45)");
    await shot(page, "dv-s6-390x844-en-night");
    await expectNoSeriousA11y(page, "dv today night past 48 h");
  });
});

test.describe("Bangla, 390 x 844", () => {
  test.use({ locale: "bn-BD", viewport: M, deviceScaleFactor: 2, colorScheme: "light", timezoneId: "Asia/Dhaka" });
    test.beforeEach(({ page }) => chooseBangla(page));

  test("DV-S5 check due, day: Bati holds the clinic card, the ring is full, the draft chip shows, the new window line", async ({ page }) => {
    await seed(page, { sinceBreakMin: 31 * 60 + 12, sinceCheckMin: 72 });
    await expect(page.locator(".dv-hero")).toHaveAttribute("data-phase", "due");
    await expect(page.locator(".dv-ring-bati")).toHaveAttribute("data-state", "holding");
    expect(await ringArc(page)).toBeGreaterThan(0.999);
    await expect(page.locator(".dv-draft-chip")).toBeVisible();
    await expect(page.locator(".dv-window")).toBeVisible();
    await expect(page.locator(".dv-tl .dv-tl-tick")).toHaveCount(2);
    await shot(page, "dv-s5-390x844-bn-day");
    await shotScrolled(page, ".dv-wbox", "dv-s5-watch-390x844-bn-day");
    await shotScrolled(page, ".dv-tiles", "dv-s5-tiles-390x844-bn-day");
    await expectNoSeriousA11y(page, "dv today bn due");
  });
});

/** Primary and pill geometry, recorded as a test annotation so the numbers are in the report. */
async function geometry(page, label) {
  const primary = await page.locator(".dv-hero .dv-primary").boundingBox();
  const pill = await helpButton(page).boundingBox();
  const dock = await page.locator("nav.vk-dock").boundingBox();
  test.info().annotations.push({
    type: "12.4",
    description: `${label}: primary y ${primary.y.toFixed(1)} to ${(primary.y + primary.height).toFixed(1)}; pill top ${pill.y.toFixed(1)}; dock top ${dock.y.toFixed(1)}`,
  });
  return { primary, pill, dock };
}

test.describe("360 x 640", () => {
  test.use({ locale: "en-US", viewport: S, deviceScaleFactor: 2, colorScheme: "light", timezoneId: "Asia/Dhaka" });

  test("DV-S4s (12.4): with no alert open the primary's top is at y >= 384 and it ends above the hospital pill and the dock", async ({ page }) => {
    // Illness day 2 (the Q-006 note starts on day 3), the fever came down 31 h 12 m ago, last check 42 min ago.
    await seed(page, { breakAfterMin: 60 });
    await expect(page.getByRole("alert")).toHaveCount(0);
    await expect(page.locator(".vk-alert")).toHaveCount(0);
    const { primary, pill, dock } = await geometry(page, "360x640 no alert");
    expect(primary.y).toBeGreaterThanOrEqual(384);
    expect(primary.y + primary.height).toBeLessThanOrEqual(pill.y);
    expect(primary.y + primary.height).toBeLessThanOrEqual(dock.y);
    expect(await page.evaluate(() => globalThis.document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
    await shot(page, "dv-s4s-360x640-en-day-noalert");
    await expectNoSeriousA11y(page, "dv today 360");
  });

  test("DV-S4s demo state (illness day 5, Q-006 note acknowledged): the primary's top is still at y >= 384", async ({ page }) => {
    await seed(page);
    const { primary } = await geometry(page, "360x640 day 5, note seen");
    expect(primary.y).toBeGreaterThanOrEqual(384);
    await shot(page, "dv-s4s-360x640-en-day");
  });
});

test.describe("Bangla night, 360 x 640", () => {
  test.use({ locale: "bn-BD", viewport: S, deviceScaleFactor: 2, colorScheme: "dark", timezoneId: "Asia/Dhaka" });
    test.beforeEach(({ page }) => chooseBangla(page));

  test("Today in Bangla at night: with no alert the primary stays above the pill and the dock; axe", async ({ page }) => {
    await seed(page, { mode: "night", breakAfterMin: 60 });
    const { primary, pill, dock } = await geometry(page, "360x640 bn night no alert");
    expect(primary.y).toBeGreaterThanOrEqual(384);
    expect(primary.y + primary.height).toBeLessThanOrEqual(pill.y);
    expect(primary.y + primary.height).toBeLessThanOrEqual(dock.y);
    await expectNoSeriousA11y(page, "dv today bn night 360");
  });
});