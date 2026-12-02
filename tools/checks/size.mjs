// SK-07: first-load JavaScript must be <= 200 KB gzip per app.
// First load = scripts and modulepreloads named in index.html, plus their static relative imports.
// Usage: node tools/checks/size.mjs [--root <dir>] [--limit <bytes>]
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";
import { parseArgs, report } from "./lib.mjs";

const LIMIT = 200 * 1024;

export function firstLoadFiles(distDir) {
  const html = fs.readFileSync(path.join(distDir, "index.html"), "utf8");
  const seen = new Set();
  const queue = [];
  for (const m of html.matchAll(/(?:<script[^>]*\ssrc|<link[^>]*\shref)=["']([^"']+\.m?js)["']/g)) queue.push(m[1]);
  while (queue.length) {
    const ref = queue.shift();
    if (/^(?:https?:)?\/\//.test(ref)) continue; // external: the network-silence tests judge it
    const abs = ref.startsWith("/") ? path.join(distDir, ref) : path.resolve(distDir, ref);
    if (seen.has(abs) || !fs.existsSync(abs)) continue;
    seen.add(abs);
    const code = fs.readFileSync(abs, "utf8");
    for (const m of code.matchAll(/(?:import|from)\s*["'](\.{1,2}\/[^"']+\.m?js)["']/g)) {
      queue.push(path.relative(distDir, path.resolve(path.dirname(abs), m[1])).replaceAll("\\", "/"));
    }
  }
  return [...seen].sort();
}

export function gzipSize(files) {
  return files.reduce((n, f) => n + zlib.gzipSync(fs.readFileSync(f), { level: 9 }).length, 0);
}

export function checkSize(root, limit = LIMIT) {
  const findings = [];
  const appsDir = path.join(root, "apps");
  const apps = fs.existsSync(appsDir) ? fs.readdirSync(appsDir).sort() : [];
  for (const app of apps) {
    const dist = path.join(root, "apps", app, "dist");
    const rel = `apps/${app}/dist`;
    if (!fs.existsSync(path.join(dist, "index.html"))) {
      findings.push({ file: rel, code: "no-build", message: "dist/index.html missing. Run `npm run build` first." });
      continue;
    }
    const files = firstLoadFiles(dist);
    const size = gzipSize(files);
    console.log(`check:size: ${app} first-load JS ${(size / 1024).toFixed(1)} KB gzip (${files.length} file(s)), limit ${(limit / 1024).toFixed(0)} KB`);
    if (size > limit) findings.push({ file: rel, code: "too-big", message: `${size} bytes gzip exceeds ${limit}` });
  }
  return findings;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const a = parseArgs(process.argv.slice(2), import.meta.url);
  process.exit(report("check:size", checkSize(a.root, a.values.limit ? Number(a.values.limit) : LIMIT)));
}
