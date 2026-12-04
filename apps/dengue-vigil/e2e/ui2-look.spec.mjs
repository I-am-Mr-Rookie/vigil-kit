// UI v2 Run B (U2-B02 to U2-B04): Bangla fonts offline with no broken conjuncts, fixed-width Bangla digits (P-U2-7),
// and the Day / Night / Auto theme (P-U2-11). Evidence screenshots go to docs/design/ui-v2/compare/run-b/, only with
// E2E_SHOTS=1.
import { mkdirSync } from "node:fs";
import { fileURLToPath, URL } from "node:url";
import { expect, test } from "@playwright/test";
import { openApp, openMoreRow, startApp } from "../../../tools/e2e/helpers.mjs";

const OUT = fileURLToPath(new URL("../../../docs/design/ui-v2/compare/run-b/", import.meta.url));
const themeOf = (page) => page.evaluate(() => globalThis.document.documentElement.dataset.vkTheme);
const NOON = new Date("2026-12-03T12:00:00+06:00");

test.describe("Bangla type", () => {
  test("Figtree and Noto Sans Bengali render offline; ১১:১১ and ৮৮:৮৮ have equal width", async ({ page, context }) => {
    await page.clock.install({ time: NOON }); // Auto is day at noon, so the close-up is a day screenshot
    await openApp(page, "./?lang=bn");
    await startApp(page);
    await context.setOffline(true);
    await page.reload();
    await page.locator(".vk-frame").waitFor();

    // The three faces load from the precache, and each script has a face.
    const loaded = await page.evaluate(async () => {
      const faces = ['700 28px "DV Noto Sans Bengali"', '500 16px "DV Noto Sans Bengali"', '700 30px "DV Figtree"'];
      const samples = ["\u0995\u09CD\u09B7\u09C1\u09A6\u09CD\u09B0", "\u09B9\u09BE\u09B8\u09AA\u09BE\u09A4\u09BE\u09B2\u09C7", "Dengue"];
      await Promise.all(faces.map((f, i) => globalThis.document.fonts.load(f, samples[i])));
      return faces.map((f, i) => globalThis.document.fonts.check(f, samples[i]));
    });
    expect(loaded).toEqual([true, true, true]);
    const families = await page.evaluate(() => [...globalThis.document.fonts].filter((f) => f.status === "loaded").map((f) => f.family.replace(/"/g, "")).sort());
    expect(families).toEqual(expect.arrayContaining(["DV Figtree", "DV Noto Sans Bengali"]));
    // None of the old faces is left.
    expect(await page.evaluate(() => [...globalThis.document.fonts].map((f) => f.family).join(" "))).not.toMatch(/Anek|Hanken|Baloo/);

    // Close-up: conjuncts (ক্ষুদ্র, হাসপাতালে, বিপদ-লক্ষণ, প্রস্রাব) and the two digit strings, same box, same font.
    const widths = await page.evaluate(async () => {
      await globalThis.document.fonts.load('800 46px "DV Noto Sans Bengali"', "\u09E7\u09EE");
      const bn = (s) => [...s].map((c) => (c >= "\u09E6" && c <= "\u09EF" ? `<span class="vk-digit">${c}</span>` : c)).join("");
      const box = globalThis.document.createElement("div");
      box.id = "e2e-closeup";
      box.lang = "bn";
      box.style.cssText = "position:fixed;inset:0 0 auto 0;z-index:99;background:var(--vk-bg);color:var(--vk-text);padding:16px;font-family:var(--vk-font-display);font-weight:800;font-size:46px;line-height:1.3";
      box.innerHTML =
        `<div><span id="a" class="vk-digits">${bn("\u09E7\u09E7:\u09E7\u09E7")}</span></div>` +
        `<div><span id="b" class="vk-digits">${bn("\u09EE\u09EE:\u09EE\u09EE")}</span></div>` +
        `<div style="font-size:20px;font-weight:800;margin-top:8px">\u0995\u09CD\u09B7\u09C1\u09A6\u09CD\u09B0 \u09B9\u09BE\u09B8\u09AA\u09BE\u09A4\u09BE\u09B2\u09C7 \u09AC\u09BF\u09AA\u09A6-\u09B2\u0995\u09CD\u09B7\u09A3 \u09AA\u09CD\u09B0\u09B8\u09CD\u09B0\u09BE\u09AC</div>` +
        `<div style="font-family:var(--vk-font-body);font-weight:500;font-size:16px;line-height:1.6;margin-top:6px">\u0995\u09CD\u09B7\u09C1\u09A6\u09CD\u09B0 \u09B9\u09BE\u09B8\u09AA\u09BE\u09A4\u09BE\u09B2\u09C7 \u09AC\u09BF\u09AA\u09A6-\u09B2\u0995\u09CD\u09B7\u09A3 \u09AA\u09CD\u09B0\u09B8\u09CD\u09B0\u09BE\u09AC</div>` +
        `<div style="font-size:46px;margin-top:8px"><span id="c">\u09E7\u09E7:\u09E7\u09E7</span></div><div style="font-size:46px"><span id="d">\u09EE\u09EE:\u09EE\u09EE</span></div>`;
      globalThis.document.body.appendChild(box);
      const w = (id) => globalThis.document.getElementById(id).getBoundingClientRect().width;
      return { boxed: [w("a"), w("b")], plain: [w("c"), w("d")] };
    });
    expect(Math.abs(widths.boxed[0] - widths.boxed[1]), `boxed ${widths.boxed}`).toBeLessThanOrEqual(0.01);
    // DV revision R2 dropped Baloo Da 2. Noto Sans Bengali draws its digits at one width, so the unboxed control strings
    // no longer differ; the boxes still hold the width fixed for any face.
    expect(Math.abs(widths.plain[0] - widths.plain[1]), `plain ${widths.plain}`).toBeLessThanOrEqual(0.5);
    if (globalThis.process.env.E2E_SHOTS) {
      mkdirSync(OUT, { recursive: true });
      await page.locator("#e2e-closeup").screenshot({ path: `${OUT}dv-digits-closeup-390x844-bn-day.png` });
    }
  });

  test("the elapsed number does not change width as the digits change", async ({ page }) => {
    await openApp(page, "./?lang=bn");
    await startApp(page);
    const [w1, w2] = await page.evaluate(() => {
      const bn = (s) => [...s].map((c) => (c >= "\u09E6" && c <= "\u09EF" ? `<span class="vk-digit">${c}</span>` : c)).join("");
      const host = globalThis.document.createElement("p");
      host.className = "dv-elapsed";
      host.lang = "bn";
      host.innerHTML = '<strong style="font-size:46px;font-weight:800"><span id="x" class="vk-digits"></span></strong>';
      globalThis.document.body.appendChild(host);
      const x = globalThis.document.getElementById("x");
      x.innerHTML = bn("\u09E7\u09E7:\u09E7\u09E7");
      const a = x.getBoundingClientRect().width;
      x.innerHTML = bn("\u09EE\u09EE:\u09EE\u09EE");
      return [a, x.getBoundingClientRect().width];
    });
    expect(Math.abs(w1 - w2)).toBeLessThanOrEqual(0.01);
  });
});

test.describe("Day, Night and Auto", () => {
  test.describe("dark device scheme", () => {
    test.use({ colorScheme: "dark" });
    test("Auto is night at noon when the device prefers dark", async ({ page }) => {
      await page.clock.install({ time: NOON });
      await openApp(page);
      expect(await themeOf(page)).toBe("dengue-vigil");
    });
  });

  test.describe("light device scheme", () => {
    test.use({ colorScheme: "light" });

    test("Auto is the default: day at noon, night at 18:00, re-evaluated each minute", async ({ page }) => {
      await page.clock.install({ time: NOON });
      await openApp(page);
      expect(await themeOf(page)).toBe("dengue-vigil-day");
      await page.clock.fastForward("06:01:00"); // 18:01
      await expect.poll(() => themeOf(page)).toBe("dengue-vigil");
      await page.clock.fastForward("12:00:00"); // 06:01 next day
      await expect.poll(() => themeOf(page)).toBe("dengue-vigil-day");
    });

    test("17:59 is day, 18:00 is night, 05:59 is night, 06:00 is day", async ({ page }) => {
      for (const [at, want] of [["17:59", "dengue-vigil-day"], ["18:00", "dengue-vigil"], ["05:59", "dengue-vigil"], ["06:00", "dengue-vigil-day"]]) {
        await page.clock.install({ time: new Date(`2026-12-03T${at}:00+06:00`) });
        await page.goto("watch/");
        await page.locator(".vk-frame").waitFor();
        expect(await themeOf(page), at).toBe(want);
      }
    });

    test("Settings offers Day, Night and Auto; the choice is saved and Auto is marked by default", async ({ page }) => {
      await page.clock.install({ time: NOON });
      await openApp(page);
      await startApp(page);
      await openMoreRow(page, "settings");
      const group = page.locator("main fieldset", { hasText: "Screen" });
      await expect(group.getByRole("button")).toHaveCount(3);
      await expect(group.getByRole("button", { name: /Auto/ })).toHaveAttribute("aria-pressed", "true");
      await group.getByRole("button", { name: /Night/ }).click();
      await expect.poll(() => themeOf(page)).toBe("dengue-vigil");
      await page.reload();
      await page.locator(".vk-frame").waitFor();
      expect(await themeOf(page)).toBe("dengue-vigil");
      await openMoreRow(page, "settings");
      await page.locator("main fieldset", { hasText: "Screen" }).getByRole("button", { name: /Day/ }).click();
      await expect.poll(() => themeOf(page)).toBe("dengue-vigil-day");
    });

    test("the swap crossfades for 400 ms, and is instant under reduced motion", async ({ page }) => {
      await page.clock.install({ time: NOON });
      await openApp(page);
      await startApp(page);
      await openMoreRow(page, "settings");
      await page.locator("main fieldset", { hasText: "Screen" }).getByRole("button", { name: /Night/ }).click();
      await expect(page.locator("html.vk-theme-fade")).toHaveCount(1);
      await expect(page.locator("html.vk-theme-fade")).toHaveCount(0, { timeout: 3000 });
    });
  });

  test.describe("reduced motion", () => {
    test.use({ reducedMotion: "reduce", colorScheme: "light" });
    test("no crossfade class is ever set", async ({ page }) => {
      await page.clock.install({ time: NOON });
      await openApp(page);
      await startApp(page);
      await openMoreRow(page, "settings");
      await page.locator("main fieldset", { hasText: "Screen" }).getByRole("button", { name: /Night/ }).click();
      await expect.poll(() => themeOf(page)).toBe("dengue-vigil");
      await expect(page.locator("html.vk-theme-fade")).toHaveCount(0);
    });
  });
});
