// Witching Hour screenshots (dim theme) at 390x844 and 1280x800 into docs/demo/screens.
// Usage: serve the build (npm run preview:wh, PORT=4171), then: node tools/e2e/shots-wh.mjs [baseUrl]
import { chromium } from "@playwright/test";
import { fileURLToPath } from "node:url";

const base = process.argv[2] ?? "http://localhost:4171/";
const out = (n) => fileURLToPath(new URL(`../../docs/demo/screens/${n}.png`, import.meta.url));
const SIZES = [
  ["390x844", { width: 390, height: 844 }],
  ["1280x800", { width: 1280, height: 800 }],
];
const tab = (page, name) => page.getByRole("navigation").getByRole("button", { name, exact: true });

const browser = await chromium.launch();
for (const [label, viewport] of SIZES) {
  const ctx = await browser.newContext({ viewport, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  const shot = async (name) => page.screenshot({ path: out(`wh-${name}-${label}`) });
  await page.goto(base);
  await page.locator(".vk-shell").waitFor();
  await shot("firstrun");
  await page.locator("main section.vk-panel > .vk-primary").click();
  await tab(page, "Home").waitFor();
  await page.getByRole("button", { name: "Get help now" }).click();
  await shot("help");
  await page.goto(`${base}?demo=1`);
  await page.getByText(/Demo night\./).waitFor();
  await shot("home");
  await page.getByRole("button", { name: "More" }).first().click();
  await shot("more");
  await tab(page, "Home").click();
  await tab(page, "Night").click();
  await shot("night");
  await tab(page, "Handoff").click();
  await shot("handoff");
  await ctx.close();
}
await browser.close();
