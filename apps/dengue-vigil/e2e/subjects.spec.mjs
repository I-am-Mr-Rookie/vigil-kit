// Dengue Vigil: two people watched at once (SK-J). An alert for the second stays visible while the first is open.
import { expect, test } from "@playwright/test";
import { setLang, openApp, openSettings, startApp } from "../../../tools/e2e/helpers.mjs";

const tab = (page, name) => page.locator("nav").getByRole("button", { name, exact: true });
const openPeople = (page) => page.locator("button.dv-circle").click();
const people = (page) => page.getByRole("group", { name: "People being watched" });

test("alert for person 2 stays visible while person 1 is open", async ({ page }) => {
  await openApp(page);
  await startApp(page);
  await openSettings(page);
  await setLang(page, "en");
  await tab(page, "Today").click();
  // DV revision R2: the people button in the top row opens the people screen, which holds the switcher.
  await openPeople(page);
  await expect(people(page).getByRole("button")).toHaveCount(2); // Watch, Add person
  await people(page).getByRole("button", { name: /Add person/ }).click();
  await openPeople(page);
  await expect(people(page).getByRole("button")).toHaveCount(3);

  // Person 2 is open: report a warning sign.
  await tab(page, "Check").click();
  await page.locator(".dv-signs li").first().locator("button").first().click(); // a Yes saves the check and opens Go to hospital now
  await expect(page.getByRole("alert")).toContainText("A warning sign was reported. Go to hospital now.");

  // Switch to person 1: no own alert, but person 2's alert is on screen, under their name. Go to hospital now has its own top row: close it first.
  await page.locator(".dv-hospital-back").click();
  await tab(page, "Today").click(); // the people button is in the Today, Log and More top rows
  await openPeople(page);
  await people(page).getByRole("button").first().click();
  const other = page.getByRole("region", { name: "Person 2" });
  await expect(other.getByRole("alert")).toContainText("A warning sign was reported. Go to hospital now.");
  await expect(page.getByRole("alert")).toHaveCount(1);
  // The chip for person 2 carries a shape and a word, not colour alone.
  await openPeople(page);
  await expect(people(page).getByRole("button", { name: /Person 2/ })).toContainText("Urgent");
});
