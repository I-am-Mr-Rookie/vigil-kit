/* global console */
// UI v2 Run A (U2-A08, U2-A09), Witching Hour: P-U2-12 reachability walk of the DESIGN-SPEC section 1 list, from
// Tonight, in at most 2 taps; the Get help pill (ring, tinted while an urgent alert is open is covered by the unit
// test); the undo toast; axe on every screen (12.6). Paths match test/ui2-reach.test.ts. Taps are counted.
import { expect, test } from "@playwright/test";
import { expectNoSeriousA11y, helpButton, openApp, openMore, openMoreRow, startApp } from "../../../tools/e2e/helpers.mjs";

const main = (page) => page.locator("main");
const btn = (page, name) => main(page).getByRole("button", { name, exact: true });

const ITEMS = [
  ["feed left", [], (p) => btn(p, "Feed left")],
  ["feed right", [], (p) => btn(p, "Feed right")],
  ["bottle", [], (p) => btn(p, "Bottle")],
  ["wet diaper", [], (p) => btn(p, "Wet diaper")],
  ["dirty diaper", [], (p) => btn(p, "Dirty diaper")],
  ["sleep starts", [], (p) => btn(p, "Sleep starts")],
  ["crying", ["dock:more", "more:crying"], (p) => btn(p, "Crying")],
  ["calm again", ["dock:more", "more:crying"], (p) => btn(p, "Calm again")],
  ["temperature", ["dock:more", "more:temp"], (p) => p.locator("#wh-temp-title")],
  ["medicine dose and override", ["dock:medicine"], (p) => main(p).getByLabel("Medicine name, as on the label")],
  ["plan", ["dock:medicine"], (p) => btn(p, "Save plan")],
  ["handoff", ["dock:more", "more:guard"], (p) => main(p).getByRole("heading", { name: "Changing of the guard" })],
  ["transfer", ["dock:more", "more:transfer"], (p) => btn(p, "Save a copy to a file")],
  ["birth date", ["dock:more", "more:settings"], (p) => main(p).getByRole("button", { name: /^Baby's birth date/ })],
  ["about", ["dock:more", "more:about"], (p) => main(p).getByRole("heading", { name: "About" })],
  ["night log", ["dock:night"], (p) => main(p).getByRole("heading", { name: "Your baby's last 7 days" })],
];

async function walk(page, path) {
  let taps = 0;
  for (const step of path) {
    const [k, id] = step.split(":");
    await page.locator(k === "dock" ? `[data-dock="${id}"]` : `[data-row="${id}"]`).click();
    taps++;
  }
  return taps;
}

test("P-U2-12: every WH item in the section 1 list opens in at most 2 taps from Tonight", async ({ page }) => {
  test.setTimeout(120_000);
  await openApp(page);
  await startApp(page);
  const results = [];
  for (const [name, path, target] of ITEMS) {
    if (await page.locator("#vk-more").count()) await page.keyboard.press("Escape");
    // Leave and come back, so Tonight starts fresh (not in the More logs view).
    await page.locator('[data-dock="night"]').click();
    await page.locator('[data-dock="home"]').click();
    const taps = await walk(page, path);
    await expect(target(page), name).toBeVisible();
    results.push([name, taps]);
  }
  // The More row "Demo night for judges" also opens the demo: 2 taps.
  await page.locator('[data-dock="home"]').click();
  await openMore(page);
  await page.locator('[data-row="demo"]').click();
  await expect(page.getByText(/Demo night\./)).toBeVisible();
  results.push(["demo (More row)", 2]);
  const over = results.filter(([, n]) => n > 2);
  console.log(`WH reach: ${results.length} items, ${results.length - over.length} in at most 2 taps`);
  expect(over).toEqual([]);
});

test("Feed done and Woke are on Tonight while they apply (WH-REVISION 7)", async ({ page }) => {
  await openApp(page);
  await startApp(page);
  await expect(btn(page, "Feed done")).toHaveCount(0);
  await btn(page, "Feed left").click();
  await expect(btn(page, "Feed done")).toBeVisible();
  await expect(btn(page, "Switch")).toBeVisible();
  await btn(page, "Feed done").click();
  await expect(btn(page, "Feed done")).toHaveCount(0);
  await btn(page, "Sleep starts").click();
  await expect(btn(page, "Woke")).toBeVisible();
  await btn(page, "Woke").click();
  await expect(btn(page, "Sleep starts")).toBeVisible();
});

test("toast: one at a time, role status, event name and time, Undo removes the log", async ({ page }) => {
  await openApp(page);
  await startApp(page);
  await btn(page, "Wet diaper").click();
  const toast = page.locator(".vk-toast");
  await expect(toast).toHaveCount(1);
  await expect(toast).toHaveAttribute("role", "status");
  await expect(toast).toContainText(/Wet diaper logged, \d{2}:\d{2}/);
  await btn(page, "Dirty diaper").click();
  await expect(toast).toHaveCount(1);
  await expect(toast).toContainText("Dirty diaper");
  await toast.getByRole("button", { name: "Undo" }).click();
  await expect(page.locator(".vk-toast", { hasText: "logged" })).toHaveCount(0);
});

test("axe: zero serious or critical on every screen, the More sheet, help and the toast", async ({ page }) => {
  test.setTimeout(180_000);
  await openApp(page);
  await startApp(page);
  for (const id of ["home", "night", "medicine"]) {
    await page.locator(`[data-dock="${id}"]`).click();
    await expectNoSeriousA11y(page, id);
  }
  await openMore(page);
  await expectNoSeriousA11y(page, "more-sheet");
  const ids = await page.locator("[data-row]").evaluateAll((els) => els.map((e) => e.getAttribute("data-row")));
  await page.keyboard.press("Escape");
  for (const id of ids.filter((x) => x !== "demo")) {
    await openMore(page);
    await page.locator(`[data-row="${id}"]`).click();
    await expectNoSeriousA11y(page, id);
  }
  await page.locator('[data-dock="home"]').click();
  await openMoreRow(page, "crying");
  await expectNoSeriousA11y(page, "more-logs");
  await helpButton(page).click();
  await expectNoSeriousA11y(page, "help");
  await page.locator('[data-dock="home"]').click();
  await btn(page, "Wet diaper").click();
  await expect(page.locator(".vk-toast")).toBeVisible();
  await expectNoSeriousA11y(page, "toast");
});
