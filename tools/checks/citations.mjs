// CG citation check (pure script, no app data needed yet).
// 1. docs/clinical/quotes.json: required fields, unique ids, verified => verbatim quote + date.
// 2. U+FFFD (broken encoding) anywhere in docs/clinical and apps/*/src/data fails.
// 3. apps/*/src/data/**/*.json rule records ({id, citation:{quoteId}, params?}): quote exists and is verified,
//    and every numeric param appears in the quote or its derivation note.
// Usage: node tools/checks/citations.mjs [--root <dir>]
import path from "node:path";
import { fileURLToPath } from "node:url";
import fs from "node:fs";
import { parseArgs, readText, report, walk } from "./lib.mjs";

const REQUIRED = ["id", "source_id", "url", "locator", "derivation", "accessed", "verified", "verifier_note"];
const DATE = /^\d{4}-\d{2}-\d{2}$/;

function numbersIn(text) {
  return new Set((text.match(/\d+(?:[.,]\d+)?/g) ?? []).map((n) => n.replace(",", ".")));
}

export function checkCitations(root) {
  const findings = [];
  const add = (file, code, message, line) => findings.push({ file, code, message, ...(line ? { line } : {}) });
  const dataFiles = walk(root, "apps").filter((f) => /\/src\/data\/.*\.json$/.test(f));
  const clinicalFiles = walk(root, "docs/clinical").filter((f) => /\.(md|json)$/.test(f));

  for (const rel of [...clinicalFiles, ...dataFiles]) {
    const t = readText(root, rel);
    const i = t.indexOf("\uFFFD");
    if (i >= 0) add(rel, "encoding", "contains U+FFFD (broken character)", t.slice(0, i).split("\n").length);
  }

  const quotesPath = "docs/clinical/quotes.json";
  const quotes = new Map();
  if (fs.existsSync(path.join(root, quotesPath))) {
    let list;
    try {
      list = JSON.parse(readText(root, quotesPath));
    } catch (e) {
      add(quotesPath, "parse", `invalid JSON: ${e.message}`);
      list = [];
    }
    for (const r of list) {
      for (const k of REQUIRED) if (r[k] === undefined || r[k] === null || r[k] === "") add(quotesPath, "missing-field", `${r.id}: missing ${k}`);
      if (quotes.has(r.id)) add(quotesPath, "duplicate-id", `${r.id}: duplicate id`);
      quotes.set(r.id, r);
      if (r.verified === true) {
        if (typeof r.quote !== "string" || !r.quote) add(quotesPath, "no-quote", `${r.id}: verified without quote`);
        if (!DATE.test(r.accessed ?? "")) add(quotesPath, "no-date", `${r.id}: verified without accessed date`);
      }
    }
    for (const r of list) if (r.parent_id && !quotes.has(r.parent_id)) add(quotesPath, "bad-parent", `${r.id}: unknown parent_id ${r.parent_id}`);
  }

  for (const rel of dataFiles) {
    let data;
    try {
      data = JSON.parse(readText(root, rel));
    } catch (e) {
      add(rel, "parse", `invalid JSON: ${e.message}`);
      continue;
    }
    const rules = Array.isArray(data) ? data : Array.isArray(data?.rules) ? data.rules : [];
    for (const r of rules) {
      if (!r || typeof r !== "object" || r.status === "disabled") continue;
      const id = r.id ?? "(no id)";
      const q = quotes.get(r.citation?.quoteId);
      if (!q) {
        add(rel, "uncited", `${id}: no citation to a known quote`);
        continue;
      }
      if (q.verified !== true) add(rel, "unverified", `${id}: quote ${q.id} is not verified`);
      const traced = numbersIn(`${q.quote ?? ""} ${q.derivation ?? ""}`);
      for (const [name, v] of Object.entries(r.params ?? {})) {
        if (typeof v === "number" && !traced.has(String(v))) add(rel, "untraced-number", `${id}: param ${name}=${v} not in quote or derivation of ${q.id}`);
      }
      for (const name of r.callerEntered ?? []) if (r.params && name in r.params) add(rel, "default-for-caregiver-param", `${id}: ${name} must have no default`);
    }
  }
  return findings;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exit(report("check:citations", checkCitations(parseArgs(process.argv.slice(2), import.meta.url).root)));
}
