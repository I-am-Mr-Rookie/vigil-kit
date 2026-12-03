// Installability: manifest fields, real PNG icons (size read from the PNG header), apple-touch-icon,
// and the service worker precache. Runs on both apps.
import { expect, test } from "@playwright/test";

const pngSize = (buf) => {
  expect(buf.subarray(1, 4).toString("latin1")).toBe("PNG");
  return `${buf.readUInt32BE(16)}x${buf.readUInt32BE(20)}`;
};

test("manifest is installable and every icon is a real file of the declared size", async ({ page, request, baseURL }) => {
  await page.goto("./");
  const href = await page.locator('link[rel="manifest"]').getAttribute("href");
  const manifestUrl = new URL(href, page.url()).href;
  const res = await request.get(manifestUrl);
  expect(res.status()).toBe(200);
  const m = await res.json();
  for (const k of ["name", "short_name", "start_url", "scope", "theme_color", "background_color", "lang"]) {
    expect(m[k], k).toBeTruthy();
  }
  expect(m.display).toBe("standalone");
  const meta = await page.locator('meta[name="theme-color"]').getAttribute("content");
  expect(meta).toBe(m.theme_color);

  const icons = m.icons;
  const has = (size, purpose) => icons.some((i) => i.type === "image/png" && i.sizes === size && i.purpose === purpose);
  expect(has("192x192", "any")).toBe(true);
  expect(has("512x512", "any")).toBe(true);
  expect(has("512x512", "maskable")).toBe(true);
  expect(icons.some((i) => i.type === "image/svg+xml")).toBe(true);

  for (const i of icons) {
    const r = await request.get(new URL(i.src, manifestUrl).href);
    expect(r.status(), i.src).toBe(200);
    expect(r.headers()["content-type"], i.src).toContain(i.type);
    if (i.type === "image/png") expect(pngSize(await r.body()), i.src).toBe(i.sizes);
  }

  const touch = await page.locator('link[rel="apple-touch-icon"]').getAttribute("href");
  const t = await request.get(new URL(touch, page.url()).href);
  expect(t.status()).toBe(200);
  expect(t.headers()["content-type"]).toContain("image/png");
  expect(pngSize(await t.body())).toBe("180x180");
});

test("icons are precached so install works offline", async ({ page }) => {
  await page.goto("./");
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null, undefined, { timeout: 20_000 });
  const missing = await page.evaluate(async () => {
    const m = await (await fetch("./manifest.webmanifest")).json();
    const urls = [...m.icons.map((i) => i.src), "apple-touch-icon.png"].map((s) => new URL(s, location.href).href);
    const out = [];
    for (const u of urls) if (!(await caches.match(u))) out.push(u);
    return out;
  });
  expect(missing).toEqual([]);
});

test("Chromium reports no installability errors", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "CDP is Chromium only");
  await page.goto("./");
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null, undefined, { timeout: 20_000 });
  const cdp = await page.context().newCDPSession(page);
  const { installabilityErrors } = await cdp.send("Page.getInstallabilityErrors");
  expect(installabilityErrors).toEqual([]);
});
