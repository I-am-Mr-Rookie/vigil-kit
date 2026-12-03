import { test } from "@playwright/test";
import { expectNoSeriousA11y, navButtons, openApp, startApp } from "../helpers.mjs";

// shortcut: the apps expose one theme at a time (no theme switch in the UI yet), so this scans the active theme.
// Add the day theme here when a switch ships.
test("axe: zero serious or critical violations on first run and every tab", async ({ page }) => {
  await openApp(page);
  await expectNoSeriousA11y(page, "first-run");
  await startApp(page);
  const n = await navButtons(page).count();
  for (let i = 0; i < n; i++) {
    await navButtons(page).nth(i).click();
    await expectNoSeriousA11y(page, `tab-${i}`);
  }
});
