// Deploy both app shells to Railway, then run the live smoke.
// Usage: node scripts/deploy.mjs [--smoke-only] [wh|dv]
// Needs the Railway CLI logged in. Uploads a small staging dir per app (dist + server + railway.json).
import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const PROJECT = "1a26de4a-9de5-4990-960a-afd9965c9261"; // Railway project "vigil-kit" (an id, not a secret)
const APPS = {
  wh: { service: "witching-hour", dir: "apps/witching-hour", url: "https://witching-hour-production-abcea114.up.railway.app" },
  // `routes`: paths that must answer 200 with the app page (UI v2: one index.html serves every route).
  dv: { service: "dengue-vigil", dir: "apps/dengue-vigil", url: "https://dengue-vigil-production.up.railway.app", routes: ["/watch/", "/demo/", "/hospital/"], startUrl: "/watch/" },
};
const args = process.argv.slice(2);
const smokeOnly = args.includes("--smoke-only");
const picked = args.filter((a) => a in APPS);
const keys = picked.length ? picked : Object.keys(APPS);
const sh = (cmd, a, opts = {}) => execFileSync(cmd, a, { stdio: "inherit", shell: process.platform === "win32", ...opts });

async function smoke(key) {
  const base = APPS[key].url;
  const fails = [];
  const check = (ok, msg) => ok || fails.push(msg);
  const get = (p, init) => fetch(base + p, { redirect: "manual", ...init });
  const h = await get("/healthz");
  check(h.status === 200, `healthz ${h.status}`);
  const idx = await get("/");
  const html = await idx.text();
  check(idx.status === 200 && /<div id="app"|<script/.test(html), "index does not load");
  const hosts = [...html.matchAll(/(?:src|href)=["']?(https?:)?\/\/([^/"'\s]+)/g)].map((m) => m[2]);
  check(hosts.length === 0, `third-party hosts in index: ${hosts.join(",")}`);
  const sw = await get("/sw.js");
  check(sw.status === 200 && /no-cache/.test(sw.headers.get("cache-control") ?? ""), "sw.js not no-cache");
  for (const r of APPS[key].routes ?? []) {
    const res = await get(r);
    check(res.status === 200 && (await res.text()).includes(`<div id="app"`), `route ${r} answers ${res.status} without the app page`);
  }
  if (APPS[key].startUrl) {
    const m = await (await get("/manifest.webmanifest")).json().catch(() => null);
    check(m?.start_url === APPS[key].startUrl && m?.scope === "/", `manifest start_url/scope: ${m?.start_url} ${m?.scope}`);
  }
  const asset = html.match(/\/assets\/[^"']+/)?.[0];
  check(!!asset, "no asset link in index");
  if (asset) {
    const a = await get(asset);
    const cc = a.headers.get("cache-control") ?? "";
    check(a.status === 200 && /immutable/.test(cc), `asset not immutable (${cc})`);
  }
  console.log(`${fails.length ? "FAIL" : "PASS"} smoke ${APPS[key].service} ${base}${fails.length ? " :: " + fails.join("; ") : ""}`);
  return fails.length === 0;
}

if (!smokeOnly) {
  sh("npm", ["run", "build"]);
  for (const k of keys) {
    const { service, dir } = APPS[k];
    const stage = mkdtempSync(join(tmpdir(), `vk-${k}-`));
    try {
      cpSync(join(dir, "dist"), join(stage, "dist"), { recursive: true });
      cpSync("tools/serve/server.mjs", join(stage, "server.mjs"));
      writeFileSync(join(stage, "package.json"), JSON.stringify({ name: service, private: true, type: "module", engines: { node: ">=22" }, scripts: { start: "node server.mjs dist" } }));
      writeFileSync(join(stage, "railway.json"), JSON.stringify({ $schema: "https://railway.com/railway.schema.json", deploy: { startCommand: "node server.mjs dist", healthcheckPath: "/healthz", healthcheckTimeout: 60, restartPolicyType: "ON_FAILURE" } }));
      mkdirSync(stage, { recursive: true });
      sh("railway", ["up", "--ci", "-p", PROJECT, "-e", "production", "-s", service], { cwd: stage });
    } finally {
      rmSync(stage, { recursive: true, force: true });
    }
  }
}
let ok = true;
for (const k of keys) ok = (await smoke(k)) && ok;
process.exit(ok ? 0 : 1);
