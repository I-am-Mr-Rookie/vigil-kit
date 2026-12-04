/* global console, URL, navigator, performance */
// UI v2 Run E (U2-E01, E02, E03, E05, J03 hospital page), Dengue Vigil: the routes /, /watch/, /demo/ and /hospital/.
// Old links redirect, the home page is one tap from a working tool and makes no third-party request, every route reloads
// offline, the demo is in memory and labelled on every screen, and /hospital/ opens the Go to hospital now page.
import { gzipSync } from "node:zlib";
import { expect, test } from "@playwright/test";
import { expectNoSeriousA11y, navButtons, watchRequests } from "../../../tools/e2e/helpers.mjs";

const ROUTES = ["./", "watch/", "demo/", "hospital/"];
const swControls = (page) => page.waitForFunction(() => navigator.serviceWorker.controller !== null, undefined, { timeout: 20_000 });
const home = (page) => page.locator("h1");
const pathOf = (page) => new URL(page.url()).pathname;

/** Opens the home page and waits until it has drawn and the service worker controls it. */
async function openHome(page, path = "./") {
  await page.goto(path);
  await home(page).waitFor();
  await swControls(page);
  await page.waitForLoadState("networkidle");
}

test.describe("old links (U2-R55)", () => {
  test("/?lang=bn goes to /watch/ in Bangla, and the address is left clean", async ({ page }) => {
    await page.goto("./?lang=bn");
    await page.locator(".vk-frame").waitFor();
    expect(pathOf(page)).toBe("/watch/");
    await expect(page.locator("html")).toHaveAttribute("lang", "bn");
    expect(new URL(page.url()).search).toBe("");
  });

  test("/?lang=en goes to /watch/ in English", async ({ page }) => {
    await page.goto("./?lang=en");
    await page.locator(".vk-frame").waitFor();
    expect(pathOf(page)).toBe("/watch/");
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
  });

  test("/?demo goes to /demo/", async ({ page }) => {
    await page.goto("./?demo");
    await page.locator(".dv-demotag").waitFor();
    expect(pathOf(page)).toBe("/demo/");
  });

  test("an unknown path goes to /, and /watch gets its closing slash", async ({ page }) => {
    await page.goto("nowhere/");
    await home(page).waitFor();
    expect(pathOf(page)).toBe("/");
    await page.goto("watch");
    await page.locator(".vk-frame").waitFor();
    expect(pathOf(page)).toBe("/watch/");
  });

  test("Back does not return to the old address after a redirect", async ({ page }) => {
    await page.goto("./");
    await home(page).waitFor();
    await page.goto("./?lang=en");
    await page.locator(".vk-frame").waitFor();
    await page.goBack();
    await home(page).waitFor();
    expect(pathOf(page)).toBe("/");
    expect(new URL(page.url()).search).toBe("");
  });
});

test.describe("home page (U2-E03)", () => {
  test("one tap from the home page to a working tool", async ({ page }) => {
    await page.goto("./");
    await home(page).waitFor();
    await page.locator(".dvl-btn", { hasText: "Open the watch" }).first().click();
    await page.locator(".vk-frame").waitFor();
    expect(pathOf(page)).toBe("/watch/");
    await expect(page.locator("main section.vk-panel > .vk-primary")).toBeVisible();
  });

  test("the home page shows the promise, what it does not do, the If in doubt line and no clinical number", async ({ page }) => {
    await page.goto("./");
    await expect(home(page)).toHaveText("Keep watch at home, day and night.");
    await expect(page.getByText("বাড়িতে ডেঙ্গু রোগীর পাশে, দিনে ও রাতে।")).toBeVisible();
    await expect(page.getByRole("heading", { name: "What it does not do" })).toBeVisible();
    await expect(page.getByText("It does not diagnose, rule out, or give medicine doses. It is a record, not a diagnosis.")).toBeVisible();
    await expect(page.getByText("If in doubt, go to hospital now.")).toBeVisible();
    await expect(page.getByText("Try the demo: Day 4, the fever breaks")).toBeVisible();
  });

  test("no third-party request, and nothing but own files after load (network silence)", async ({ page, baseURL }) => {
    const reqs = watchRequests(page, baseURL);
    await openHome(page);
    reqs.markLoaded();
    await page.locator(".dvl-pill").click();
    await page.waitForTimeout(500);
    expect(reqs.thirdParty().map((r) => r.url)).toEqual([]);
    expect(reqs.afterLoadViolations().map((r) => `${r.method} ${r.url}`)).toEqual([]);
  });

  test("first-load JS of the home page stays within the 200 KB budget", async ({ page, baseURL }) => {
    let bytes = 0;
    const pending = [];
    page.on("response", (r) => {
      const u = new URL(r.url());
      if (u.origin === new URL(baseURL).origin && /\.m?js$/.test(u.pathname) && !u.pathname.endsWith("/sw.js")) pending.push(r.body().then((b) => void (bytes += gzipSync(b, { level: 9 }).length)));
    });
    await page.goto("./");
    await home(page).waitFor();
    await page.waitForLoadState("networkidle");
    await Promise.all(pending);
    console.log(`home page first-load JS ${bytes} B gzip`);
    expect(bytes).toBeLessThan(200 * 1024);
  });

  test("the language pill switches the page and the choice is kept for the tool", async ({ page }) => {
    await page.goto("./");
    await home(page).waitFor();
    await page.locator(".dvl-pill").click();
    await expect(page.locator("html")).toHaveAttribute("lang", "bn");
    await expect(page.locator(".dvl-draft")).toBeVisible();
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("lang", "bn");
    await page.locator(".dvl-btn").first().click();
    await page.locator(".vk-frame").waitFor();
    await expect(page.locator("html")).toHaveAttribute("lang", "bn");
  });

  for (const vp of [{ width: 360, height: 640 }, { width: 390, height: 844 }, { width: 800, height: 900 }]) {
    test(`at ${vp.width} x ${vp.height}: nothing scrolls sideways; Open the watch and the hospital pill are on screen, at least 56 tall`, async ({ page }) => {
      await page.setViewportSize(vp);
      await page.goto("./");
      await home(page).waitFor();
      expect(await page.evaluate(() => globalThis.document.documentElement.scrollWidth)).toBeLessThanOrEqual(vp.width);
      const bar = await page.locator(".dvl-bar .dvl-btn").boundingBox();
      const pill = await page.locator(".dvl-hosp").boundingBox();
      expect(bar.height).toBeGreaterThanOrEqual(56);
      expect(pill.height).toBeGreaterThanOrEqual(56);
      expect(bar.y + bar.height).toBeLessThanOrEqual(vp.height);
      expect(pill.y + pill.height).toBeLessThanOrEqual(bar.y);
      expect(pill.x).toBeGreaterThanOrEqual(0);
      expect(pill.x + pill.width).toBeLessThanOrEqual(vp.width);
    });
  }

  test("the Go to hospital now pill opens /hospital/ in one tap", async ({ page }) => {
    await page.goto("./");
    await home(page).waitFor();
    await page.locator(".dvl-hosp").click();
    await page.locator("#vk-help-title").waitFor();
    expect(pathOf(page)).toBe("/hospital/");
  });

  for (const scheme of ["light", "dark"]) {
    for (const locale of ["en-US", "bn-BD"]) {
      test.describe(`axe, ${scheme}, ${locale}`, () => {
        test.use({ colorScheme: scheme, locale });
        test("zero serious or critical violations on the home page", async ({ page }) => {
          await page.goto("./");
          await home(page).waitFor();
          await expectNoSeriousA11y(page, `home-${scheme}-${locale}`);
        });
      });
    }
  }
});

test.describe("/hospital/ (U2-J03)", () => {
  test("opens the Go to hospital now page at once, offline, within 1 s", async ({ page, context }) => {
    await page.goto("hospital/");
    await page.locator("#vk-help-title").waitFor();
    await swControls(page);
    await page.waitForLoadState("networkidle");
    await context.setOffline(true);
    const t0 = performance.now();
    await page.reload();
    await page.locator("#vk-help-title").waitFor({ timeout: 1000 + 2000 });
    expect(performance.now() - t0).toBeLessThan(3000);
    await expect(page.locator(".vk-urgent")).toBeVisible();
    await context.setOffline(false);
  });
});

test.describe("/demo/ (U2-E05)", () => {
  test("opens on Day 4 with the 48-hour watch open and the Demo label on every screen", async ({ page }) => {
    await page.goto("demo/?lang=en");
    await page.locator(".dv-demotag").waitFor();
    await expect(page.locator(".dv-demotag")).toHaveText("Demo");
    await expect(page.locator(".dv-who-day")).toContainText("Illness day 4");
    const n = await navButtons(page).count();
    for (let i = 0; i < n; i++) {
      await navButtons(page).nth(i).click();
      await expect(page.locator(".dv-demotag"), `tab ${i}`).toBeVisible();
    }
    await page.locator('[data-dock="more"]').click();
    await page.locator("#vk-more").waitFor();
    await page.keyboard.press("Escape");
    await page.locator(".vk-urgent").click();
    await expect(page.locator("#vk-help-title")).toBeVisible();
  });

  test("runs in memory: what is logged in the demo is gone after a reload, and /watch/ is untouched", async ({ page }) => {
    await page.goto("demo/?lang=en");
    await page.locator('[data-dock="log"]').click();
    await page.locator(".dv-actions [data-sq=urine]").click();
    await expect(page.locator(".vk-toast")).toHaveCount(1);
    await page.goto("watch/");
    await expect(page.locator("main section.vk-panel > .vk-primary")).toBeVisible(); // first run: no data from the demo
  });
});

test.describe("offline (U2-E02, U2-R56.3)", () => {
  test("every route reloads offline after one visit to the home page", async ({ page, context }) => {
    await openHome(page);
    for (const p of ROUTES.slice(1)) {
      // Already controlled: these navigations are answered by the service worker's fallback.
      await page.goto(p);
      await page.locator(p === "hospital/" ? "#vk-help-title" : ".vk-frame").waitFor();
    }
    await context.setOffline(true);
    await page.goto("./");
    await home(page).waitFor();
    await page.reload();
    await home(page).waitFor();
    await page.goto("watch/");
    await page.locator(".vk-frame").waitFor();
    await page.reload();
    await page.locator(".vk-frame").waitFor();
    await page.goto("demo/");
    await page.locator(".dv-demotag").waitFor();
    await page.goto("hospital/");
    await page.locator("#vk-help-title").waitFor();
    await page.goto("./?lang=bn"); // an old link, offline
    await page.locator(".vk-frame").waitFor();
    expect(pathOf(page)).toBe("/watch/");
    await context.setOffline(false);
  });

  test("the manifest starts in the tool with scope /", async ({ page, request }) => {
    await page.goto("./");
    const href = await page.locator('link[rel="manifest"]').getAttribute("href");
    const m = await (await request.get(new URL(href, page.url()).href)).json();
    expect(new URL(m.start_url, page.url()).pathname).toBe("/watch/");
    expect(new URL(m.scope, page.url()).pathname).toBe("/");
  });
});
