import { gzipSync } from "node:zlib";
import { expect, test } from "@playwright/test";
import { firstRunStart, toolPath } from "../helpers.mjs";

const LOAD_BUDGET_MS = 3000;
const JS_BUDGET_BYTES = 200 * 1024;

test("mobile profile: interactive in under 3 s and first-load JS within 200 KB gzip", async ({ page, context, baseURL }) => {
  // Mid-range phone on 4G: 1.6 Mbps down, 150 ms round trip, 4x slower CPU.
  const cdp = await context.newCDPSession(page);
  await cdp.send("Network.enable");
  await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 });
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  let jsBytes = 0;
  const pending = [];
  page.on("response", (r) => {
    if (new URL(r.url()).origin !== new URL(baseURL).origin) return;
    if (/\.m?js$/.test(new URL(r.url()).pathname) && !r.url().endsWith("/sw.js")) {
      pending.push(r.body().then((b) => void (jsBytes += gzipSync(b, { level: 9 }).length)));
    }
  });
  const t0 = Date.now();
  await page.goto(toolPath());
  await firstRunStart(page).waitFor({ state: "visible" });
  const ms = Date.now() - t0;
  await Promise.all(pending);
  console.log(`interactive ${ms} ms, first-load JS ${jsBytes} B gzip`);
  expect(ms).toBeLessThan(LOAD_BUDGET_MS);
  expect(jsBytes).toBeLessThan(JS_BUDGET_BYTES);
});
