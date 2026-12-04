// UI v2 Run E evidence (U2-E03): the Dengue Vigil home page at 390x844 (day, night, Bangla) and 360x640, plus the demo,
// into docs/design/ui-v2/compare/run-e/. Usage: serve the DV build (PORT=4172 node tools/serve/server.mjs apps/dengue-vigil/dist), then
//   node tools/e2e/shots-run-e.mjs [dvUrl]
import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const DV = process.argv[2] ?? "http://localhost:4172/";
const dir = fileURLToPath(new URL("../../docs/design/ui-v2/compare/run-e/", import.meta.url));
mkdirSync(dir, { recursive: true });
const browser = await chromium.launch();

async function shot(name, path, { width, height }, opts = {}, full = false) {
  const ctx = await browser.newContext({ viewport: { width, height }, locale: opts.locale ?? "en-US", colorScheme: opts.scheme ?? "light", timezoneId: "Asia/Dhaka", reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.goto(`${DV}${path}`);
  await page.locator(path.startsWith("demo") ? ".dv-demotag" : "h1").first().waitFor();
  await page.waitForLoadState("networkidle");
  await page.screenshot({ path: `${dir}${name}.png`, fullPage: full });
  await ctx.close();
}

const M = { width: 390, height: 844 };
await shot("dv-landing-390x844-en-day", "", M);
await shot("dv-landing-390x844-en-night", "", M, { scheme: "dark" });
await shot("dv-landing-390x844-bn-day", "", M, { locale: "bn-BD" });
await shot("dv-landing-360x640-en-day", "", { width: 360, height: 640 });
await shot("dv-landing-full-390-en-day", "", M, {}, true);
await shot("dv-demo-390x844-en-day", "demo/?lang=en", M);
await browser.close();
