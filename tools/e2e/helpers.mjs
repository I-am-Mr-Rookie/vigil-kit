// Shared e2e helpers. Apps import them from "../../../tools/e2e/helpers.mjs" in apps/*/e2e specs.
import AxeBuilder from "@axe-core/playwright";
import { expect } from "@playwright/test";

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
 * Opens the app and waits until the shell has rendered and the service worker controls the page.
 * The first visit reloads once when the worker takes control, so tests must wait for that.
 */
export async function openApp(page, path = "./") {
  await page.goto(path);
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null, undefined, { timeout: 20_000 });
  await page.locator(".vk-shell").waitFor();
  await page.waitForLoadState("networkidle");
}

export const firstRunStart = (page) => page.locator("main section.vk-panel > .vk-primary");
export const helpButton = (page) => page.locator(".vk-bar .vk-primary");
export const navButtons = (page) => page.locator("nav button");

/** Leaves the first-run screen. */
export async function startApp(page) {
  await firstRunStart(page).click();
  await navButtons(page).first().waitFor();
}

/** Opens the Settings tab (always the last tab). */
export async function openSettings(page) {
  await navButtons(page).last().click();
  await page.locator("fieldset").first().waitFor();
}

/** Language buttons in Settings: [0] English, [1] Bangla. */
export const langButtons = (page) => page.locator("fieldset").first().locator("button");

/** Fails on serious or critical axe violations. Returns all violations for logging. */
export async function expectNoSeriousA11y(page, label) {
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  const bad = violations.filter((v) => v.impact === "serious" || v.impact === "critical");
  expect(bad.map((v) => `${label}: ${v.id} (${v.impact}) ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
  return violations;
}

