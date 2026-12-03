// DV-LANG: browser language picks the first-run language, the top-bar EN | Bangla switch persists (reload, offline),
// ?lang= overrides, and English screens carry no Bangla characters (text marked lang="bn" is excluded: the Bangla
// half of the bilingual clinic card and the language option named in its own language).
import { URL } from "node:url";
import { expect, test } from "@playwright/test";
import { expectNoSeriousA11y, firstRunStart, helpButton, openApp, openMoreRow, startApp } from "../../../tools/e2e/helpers.mjs";

const top = (page) => page.locator("header.vk-topbar");
const topBtn = (page, l) => top(page).locator(`button[lang=${l}]`);
const tab = (page, name) => page.locator("nav").getByRole("button", { name, exact: true });

/** Text, aria-label, title and placeholder in `lang` that match `re`. Text under an element with another lang is skipped. */
function leftovers(page, lang, re, allow = []) {
  return page.evaluate(
    ({ lang, src, allow }) => {
      const re = new RegExp(src, "u");
      const { document, NodeFilter } = globalThis;
      const out = [];
      const langOf = (el) => el.closest("[lang]")?.getAttribute("lang") ?? "en";
      const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let n = walk.nextNode(); n; n = walk.nextNode()) {
        const el = n.parentElement;
        if (!el || el.closest("style,script") || langOf(el) !== lang) continue;
        const s = n.textContent.trim();
        if (s && re.test(s) && !allow.includes(s)) out.push(s);
      }
      for (const el of document.querySelectorAll("[aria-label],[title],[placeholder]")) {
        if (langOf(el) !== lang) continue;
        for (const a of ["aria-label", "title", "placeholder"]) {
          const s = el.getAttribute(a);
          if (s && re.test(s) && !allow.includes(s)) out.push(`${a}=${s}`);
        }
      }
      if (re.test(document.title)) out.push(`title=${document.title}`);
      return out;
    },
    { lang, src: re.source, allow },
  );
}
const BANGLA = /[\u0980-\u09FF]/;
// The Settings language option is named in its own language (core chooser, no lang attribute).
const noBangla = async (page, where) => expect(await leftovers(page, "en", BANGLA, ["বাংলা"]), where).toEqual([]);

test.describe("English browser", () => {
  test.use({ locale: "en-US" });

  test("opens in English, with the switch on first run", async ({ page }) => {
    await openApp(page);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(topBtn(page, "en")).toHaveAttribute("aria-pressed", "true");
    await expect(topBtn(page, "bn")).toHaveText("বাংলা");
    await expect(page.getByRole("heading", { name: "What this app does", exact: true })).toBeVisible();
    await expect(page).toHaveTitle("Dengue Vigil");
    for (const l of ["en", "bn"]) {
      const b = await topBtn(page, l).boundingBox();
      expect(b?.width).toBeGreaterThanOrEqual(48);
      expect(b?.height).toBeGreaterThanOrEqual(48);
    }
    await noBangla(page, "first run");
    await expectNoSeriousA11y(page, "firstrun-en");
  });

  test("every main screen is English, and the switch is on each one", async ({ page }) => {
    await openApp(page);
    await startApp(page);
    await page.getByRole("button", { name: "A child", exact: true }).click();
    await noBangla(page, "setup day");
    await page.locator("main").getByRole("button", { name: "Today", exact: true }).click();
    await page.locator(".dv-actions button").nth(0).click();
    await expect(page.getByRole("button", { name: "Undo", exact: true })).toBeVisible();
    await noBangla(page, "home with undo");
    await page.getByRole("button", { name: "The fever has come down", exact: true }).click();
    await page.getByRole("button", { name: "Yes", exact: true }).click();
    await expect(page.getByText("Time since the fever came down")).toBeVisible();
    await noBangla(page, "critical watch");
    await tab(page, "Check").click();
    await page.locator(".dv-signs li").first().locator("button").first().click();
    await noBangla(page, "sign check");
    await page.getByRole("button", { name: "Save check", exact: true }).click();
    await page.getByRole("alert").getByRole("button", { name: "Why am I seeing this?" }).click();
    await expect(page.getByRole("heading", { name: "Why you see this" })).toBeVisible();
    await noBangla(page, "why view");
    await page.getByRole("button", { name: "Back", exact: true }).click();
    await helpButton(page).click();
    const panel = page.locator("section[aria-labelledby=vk-help-title]");
    await expect(panel).toBeVisible();
    await noBangla(page, "go to hospital now");
    await panel.getByRole("button", { name: "Open clinic card" }).click();
    await expect(page.locator(".dv-card article").first()).toHaveAttribute("lang", "en");
    await noBangla(page, "clinic card");
    for (const name of ["meds", "people", "handoff", "transfer", "settings"]) {
      await openMoreRow(page, name);
      await expect(top(page)).toBeVisible();
      await noBangla(page, name);
    }
    await page.getByRole("button", { name: "About this app" }).click();
    await noBangla(page, "about");
    await expectNoSeriousA11y(page, "about-en");
  });

  test("the top-bar switch persists after reload and offline", async ({ page, context }) => {
    await openApp(page);
    await topBtn(page, "bn").click();
    await expect(page.locator("html")).toHaveAttribute("lang", "bn");
    await expect(topBtn(page, "bn")).toHaveAttribute("aria-pressed", "true");
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("lang", "bn");
    await context.setOffline(true);
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("lang", "bn");
    await expect(firstRunStart(page)).toBeVisible();
    await topBtn(page, "en").click();
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.getByRole("heading", { name: "What this app does", exact: true })).toBeVisible();
    await context.setOffline(false);
  });

  test("?lang=bn opens Bangla, is saved, and leaves the address bar", async ({ page }) => {
    await openApp(page, "./?lang=bn");
    await expect(page.locator("html")).toHaveAttribute("lang", "bn");
    expect(new URL(page.url()).search).toBe("");
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("lang", "bn");
  });
});

test.describe("Bangla browser", () => {
  test.use({ locale: "bn-BD" });

  test("opens in Bangla with Bangla digits, no broken characters", async ({ page }) => {
    await openApp(page);
    await expect(page.locator("html")).toHaveAttribute("lang", "bn");
    await expect(topBtn(page, "bn")).toHaveAttribute("aria-pressed", "true");
    await expect(topBtn(page, "en")).toHaveText("EN");
    await expect(topBtn(page, "en")).toHaveAttribute("aria-label", "English");
    await expectNoSeriousA11y(page, "firstrun-bn");
    await startApp(page);
    await page.locator(".dv-tile").first().click();
    await page.locator(".dv-tile").first().click();
    await expect(page.locator(".vk-main")).toContainText(/[\u09E6-\u09EF]/);
    const body = await page.locator("body").innerText();
    expect(body).not.toContain("\uFFFD");
    expect(body).not.toMatch(/\?\?/);
    // English UI words left in Bangla mode. Quotes and source links carry lang="en" and are skipped.
    expect(await leftovers(page, "bn", /[A-Za-z]{3,}/, ["English"])).toEqual([]);
  });

  test("?lang=en opens English", async ({ page }) => {
    await openApp(page, "./?lang=en");
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.getByRole("heading", { name: "What this app does", exact: true })).toBeVisible();
    await noBangla(page, "first run via ?lang=en");
  });
});
