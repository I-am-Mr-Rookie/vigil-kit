// Shared e2e helpers. Apps import them from "../../../tools/e2e/helpers.mjs" in apps/*/e2e specs.
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

/**
 * Where the working tool is, relative to the app's base URL. Dengue Vigil serves its home page at `/` and the tool at
 * `/watch/` (UI v2 U2-E01); Witching Hour still serves the tool at `/`. Read from the running project, so a shared spec
 * works on both apps.
 */
export function toolPath() {
  try {
    return test.info().project.metadata.appId === "dengue-vigil" ? "watch/" : "./";
  } catch {
    return "./";
  }
}

/** Collects every request the page makes. `markLoaded()` splits "during load" from "after load". */
export function watchRequests(page, baseURL) {
  const origin = new URL(baseURL).origin;
  const all = [];
  let loadedAt = Infinity;
  page.on("request", (r) => {
    const u = r.url();
    if (u.startsWith("data:") || u.startsWith("blob:") || u.startsWith("about:")) return;
    all.push({ url: u, method: r.method(), same: new URL(u).origin === origin, index: all.length });
  });
  return {
    all,
    markLoaded: () => {
      loadedAt = all.length;
    },
    thirdParty: () => all.filter((r) => !r.same),
    /** Requests made after `markLoaded()` that are not same-origin GET. */
    afterLoadViolations: () => all.filter((r) => r.index >= loadedAt && (!r.same || r.method !== "GET")),
    afterLoad: () => all.filter((r) => r.index >= loadedAt),
  };
}

/**
 * Opens the app and waits until the shell has rendered and the service worker controls the page
 * (so offline checks work). The first install claims the page without a reload (SK-H).
 */
export async function openApp(page, path = toolPath()) {
  await page.goto(path);
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null, undefined, { timeout: 20_000 });
  await page.locator(".vk-frame").waitFor();
  await page.waitForLoadState("networkidle");
}

export const firstRunStart = (page) => page.locator("main section.vk-panel > .vk-primary");
/** The urgent pill (UI v2 SK-3): Go to hospital now (DV) or Get help now (WH). */
export const helpButton = (page) => page.locator(".vk-urgent");
/** The four dock items (UI v2 SK-2). The last one opens the More sheet. */
export const navButtons = (page) => page.locator("nav[aria-label] button");
/** Opens the More sheet from the dock (skeleton R11.6). */
export async function openMore(page) {
  await page.locator('[data-dock="more"]').click();
  await page.locator("#vk-more").waitFor();
  // Let the sheet rise (T5) finish, so checks see where things end up.
  await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== "running" || a.effect?.getTiming().iterations === Infinity || !(Number(a.effect?.getTiming().duration) <= 1000)) && [...document.querySelectorAll(".vk-toast")].every((e) => getComputedStyle(e).opacity === "1"));
}
/** Opens a More sheet row by its id (for example "settings", "handoff", "transfer"). */
export async function openMoreRow(page, id) {
  await openMore(page);
  await page.locator(`[data-row="${id}"]`).click();
  await page.locator("#vk-more").waitFor({ state: "detached" });
}

/** Leaves the first-run screen. */
export async function startApp(page) {
  await firstRunStart(page).click();
  await navButtons(page).first().waitFor();
}

/** Opens Settings through More (skeleton R11.6). */
export async function openSettings(page) {
  await openMoreRow(page, "settings");
  await page.locator("fieldset").first().waitFor();
}

/** Language buttons in Settings: [0] English, [1] Bangla. */
export const langButtons = (page) => page.locator("fieldset").first().locator("button");

/** Sets the language in Settings: Dengue Vigil has one Language row that switches it; Witching Hour has English and Bangla buttons. */
export async function setLang(page, lang) {
  const row = page.locator("[data-lang-row]");
  if (await row.count()) {
    if ((await page.locator("html").getAttribute("lang")) !== lang) await row.click();
    return;
  }
  await langButtons(page).nth(lang === "en" ? 0 : 1).click();
}

/** Fails on serious or critical axe violations. Returns all violations for logging. */
export async function expectNoSeriousA11y(page, label) {
  // Scan the settled screen, not a frame of a sheet rising (T5) or a toast fading in (axe measures the mid-fade colour).
  await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== "running" || a.effect?.getTiming().iterations === Infinity || !(Number(a.effect?.getTiming().duration) <= 1000)) && [...document.querySelectorAll(".vk-toast")].every((e) => getComputedStyle(e).opacity === "1"));
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  const bad = violations.filter((v) => v.impact === "serious" || v.impact === "critical");
  expect(bad.map((v) => `${label}: ${v.id} (${v.impact}) ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
  return violations;
}

/**
 * Dengue Vigil (UI v2 DV-S3b): the Start-the-watch sheet is open. Optionally picks an interval chip (index into 30, 60, 120,
 * 180, 240 min), then taps Start. Waits until the sheet is gone.
 */
export async function dvStartWatch(page, chip = null) {
  const sheet = page.locator("#dv-start");
  await sheet.waitFor();
  if (chip !== null) await sheet.locator(".vk-pill").nth(chip).click();
  await sheet.locator(".dv-primary").click();
  await sheet.waitFor({ state: "detached" });
}

/** Dengue Vigil (DV-S7): answers No on every card that has no No yet, so Save check is enabled. A chosen No is left alone (a second tap would clear it). */
export async function dvAnswerAllNo(page) {
  const open = page.locator('.dv-signs .dv-ans-row button:nth-child(2):not([aria-pressed="true"])');
  for (let n = await open.count(); n > 0; n = await open.count()) await open.first().click();
}
/** A visitor who picked Bangla (Koushik 2026-12-04: a new visitor opens in English, whatever the browser language). Adds ?lang=bn before the app boots. */
export const chooseBangla = (page) =>
  page.addInitScript(() => {
    const u = new URL(globalThis.location.href);
    if (!u.searchParams.has("lang") && globalThis.sessionStorage.getItem("e2e.bn") === null) {
      globalThis.sessionStorage.setItem("e2e.bn", "1");
      u.searchParams.set("lang", "bn");
      globalThis.history.replaceState(null, "", u.toString());
    }
  });
