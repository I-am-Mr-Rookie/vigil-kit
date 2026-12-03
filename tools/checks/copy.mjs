// Copy lint: no em dashes, no reassurance or diagnosis words, no dose amounts, no U+FFFD.
// Scope: README.md, docs/devpost, docs/demo, apps/*/src (strings and comments excluded from code identifiers).
// A whole string that equals a verified quote in docs/clinical/quotes.json is exempt (quotes stay verbatim).
// Per-app scope: apps/<app>/lint-scope.json {"allowedUnits": ["ml"]} lets that app use those dose units.
// Usage: node tools/checks/copy.mjs [--root <dir>] [--app <id>] [--qmarks]  (--qmarks also fails runs of 3+ "?")
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs, readText, report, textPieces, walk } from "./lib.mjs";

const norm = (s) => s.normalize("NFC").replace(/\s+/g, " ").trim();
const EM_DASH = "\u2014";
// shortcut: wordlist is small and English-led; Bangla entries are DRAFT until Koushik reviews them. Extend in data, not here.
const PHRASES = [
  ["reassurance", /\b(?:nothing to worry about|no need to (?:see|call) a doctor|safe after|is safe|are safe|totally fine|all clear|don'?t worry)\b/i],
  ["diagnosis", /\b(?:you (?:have|probably have)|likely|unlikely|diagnosed with|risk score)\b/i],
  ["dose", /\bgive\s+\d/i],
  ["reassurance", /\bnormal\b/i],
];
const BN_DOSE = /[\u09E6-\u09EF0-9]+\s*(?:\u09AE\u09BF\u09B2\u09BF|\u09AE\u09BF\u0997\u09CD\u09B0\u09BE|\u099A\u09BE\u09AE\u099A|\u09AB\u09CB\u0981\u099F\u09BE)/; // milli, migra, chamoch, fota (draft)
const DOSE_UNITS = ["mg", "ml", "mcg", "g", "tsp", "tbsp", "drops?", "tablets?"];

export function lintText(text, allowedUnits = [], qmarks = false) {
  const out = [];
  if (text.includes(EM_DASH)) out.push(["style", "em dash"]);
  if (text.includes("\uFFFD")) out.push(["encoding", "U+FFFD"]);
  // A run of '?' is what a lossy save leaves where Bangla letters were (gap noted by CL-03).
  // Opt-in (--qmarks): the live app data still holds such runs in derivation notes, so the default gate stays green until they are restored.
  if (qmarks && /\?{3,}/.test(text)) out.push(["encoding", "run of ? (lost characters)"]);
  for (const [cat, re] of PHRASES) {
    const m = re.exec(text);
    if (m) out.push([cat, `"${m[0]}"`]);
  }
  const units = DOSE_UNITS.filter((u) => !allowedUnits.includes(u));
  const dose = new RegExp(`\\b\\d+(?:[.,]\\d+)?\\s*(?:${units.join("|")})\\b`, "i").exec(text);
  if (dose) out.push(["dose", `"${dose[0]}"`]);
  const bn = BN_DOSE.exec(text);
  if (bn) out.push(["dose", `"${bn[0]}" (bn, draft list)`]);
  return out;
}

function quoteSet(root) {
  const p = path.join(root, "docs/clinical/quotes.json");
  if (!fs.existsSync(p)) return new Set();
  try {
    return new Set(JSON.parse(readText(root, "docs/clinical/quotes.json")).filter((q) => q.verified === true && q.quote).map((q) => norm(q.quote)));
  } catch {
    return new Set();
  }
}

export function checkCopy(root, onlyApp, qmarks = false) {
  const findings = [];
  const quotes = quoteSet(root);
  const appsDir = path.join(root, "apps");
  const apps = fs.existsSync(appsDir) ? fs.readdirSync(appsDir).sort() : [];
  const targets = [];
  const scopeOf = (app) => {
    const p = path.join(appsDir, app, "lint-scope.json");
    return fs.existsSync(p) ? (JSON.parse(readText(root, `apps/${app}/lint-scope.json`)).allowedUnits ?? []) : [];
  };
  if (!onlyApp) {
    for (const f of ["README.md", ...walk(root, "docs/devpost"), ...walk(root, "docs/demo")]) {
      if (fs.existsSync(path.join(root, f)) && /\.(md|txt|json)$/.test(f) && !/\/fixtures\//.test(f)) targets.push([f, []]);
    }
  }
  for (const app of apps) {
    if (onlyApp && app !== onlyApp) continue;
    const allowed = scopeOf(app);
    for (const f of walk(root, `apps/${app}/src`)) {
      if (/\.(ts|tsx|json)$/.test(f) && !/\.test\./.test(f)) targets.push([f, allowed]);
    }
  }
  for (const [rel, allowed] of targets) {
    for (const p of textPieces(rel, readText(root, rel))) {
      if (p.kind === "comment" && !/\.(md)$/.test(rel)) {
        // comments are code notes, but an em dash there still breaks the house style
        if (!p.text.includes(EM_DASH) && !p.text.includes("\uFFFD")) continue;
      }
      if (quotes.has(norm(p.text))) continue;
      for (const [code, what] of lintText(p.text, allowed, qmarks)) findings.push({ file: rel, line: p.line, code, message: what });
    }
  }
  return findings;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const a = parseArgs(process.argv.slice(2), import.meta.url);
  process.exit(report("check:copy", checkCopy(a.root, a.values.app, a.flags.has("qmarks"))));
}
