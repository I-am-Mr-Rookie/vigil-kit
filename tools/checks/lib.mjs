// Shared helpers for the guardrail checks. Deterministic: sorted walks, sorted findings.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const SKIP_DIRS = new Set(["node_modules", "dist", ".git", ".worktrees", "coverage", "test-results", "playwright-report"]);

/** Sorted list of files under dir (relative paths with forward slashes). */
export function walk(root, dir = ".") {
  const abs = path.join(root, dir);
  if (!fs.existsSync(abs)) return [];
  const out = [];
  for (const name of fs.readdirSync(abs).sort()) {
    if (SKIP_DIRS.has(name)) continue;
    const rel = dir === "." ? name : `${dir}/${name}`;
    const st = fs.statSync(path.join(root, rel));
    if (st.isDirectory()) out.push(...walk(root, rel));
    else out.push(rel);
  }
  return out;
}

export function readText(root, rel) {
  return fs.readFileSync(path.join(root, rel), "utf8").replace(/^\uFEFF/, "");
}

export function sortFindings(findings) {
  return [...findings].sort(
    (a, b) => a.file.localeCompare(b.file) || (a.line ?? 0) - (b.line ?? 0) || a.code.localeCompare(b.code) || a.message.localeCompare(b.message),
  );
}

export function report(check, findings) {
  const sorted = sortFindings(findings);
  for (const f of sorted) console.error(`${check}: ${f.file}${f.line ? `:${f.line}` : ""} [${f.code}] ${f.message}`);
  if (sorted.length) console.error(`${check}: FAILED with ${sorted.length} finding(s)`);
  else console.log(`${check}: ok`);
  return sorted.length ? 1 : 0;
}

/** Parse "--root <dir>" style args. Default root is the repo root (two levels above this file). */
export function parseArgs(argv, here) {
  const args = { root: path.resolve(path.dirname(fileURLToPath(here)), "../.."), flags: new Set(), values: {} };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--root") args.root = path.resolve(argv[++i] ?? ".");
    else if (a.startsWith("--") && argv[i + 1] && !argv[i + 1].startsWith("--")) args.values[a.slice(2)] = argv[++i];
    else if (a.startsWith("--")) args.flags.add(a.slice(2));
  }
  return args;
}

/**
 * Text pieces of a file that a person could read: string literals, template text, JSX text
 * and comments for TS/JS; every string value for JSON; whole lines for anything else.
 * Returns { text, line, kind } where kind is "string" | "comment" | "line".
 */
export function textPieces(rel, source) {
  const ext = path.extname(rel).toLowerCase();
  const lineOf = (pos, sf) => sf.getLineAndCharacterOfPosition(pos).line + 1;
  if ([".ts", ".tsx", ".js", ".jsx", ".mjs"].includes(ext)) {
    const kind = ext === ".tsx" || ext === ".jsx" ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
    const sf = ts.createSourceFile(rel, source, ts.ScriptTarget.ES2022, true, kind);
    const out = [];
    const visit = (n) => {
      if (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) out.push({ text: n.text, line: lineOf(n.getStart(sf), sf), kind: "string" });
      else if (ts.isTemplateHead(n) || ts.isTemplateMiddle(n) || ts.isTemplateTail(n)) out.push({ text: n.text, line: lineOf(n.getStart(sf), sf), kind: "string" });
      else if (ts.isJsxText(n)) out.push({ text: n.text, line: lineOf(n.getStart(sf), sf), kind: "string" });
      ts.forEachChild(n, visit);
    };
    visit(sf);
    // Comments: scan trivia with the scanner.
    const sc = ts.createScanner(ts.ScriptTarget.ES2022, false, ts.LanguageVariant.Standard, source);
    for (let t = sc.scan(); t !== ts.SyntaxKind.EndOfFileToken; t = sc.scan()) {
      if (t === ts.SyntaxKind.SingleLineCommentTrivia || t === ts.SyntaxKind.MultiLineCommentTrivia) {
        out.push({ text: sc.getTokenText(), line: lineOf(sc.getTokenStart(), sf), kind: "comment" });
      }
    }
    return out;
  }
  if (ext === ".json") {
    const out = [];
    const lines = source.split("\n");
    const lineFor = (s) => {
      const needle = JSON.stringify(s).slice(1, 41);
      const i = lines.findIndex((l) => l.includes(needle));
      return i < 0 ? 1 : i + 1;
    };
    const visit = (v) => {
      if (typeof v === "string") out.push({ text: v, line: lineFor(v), kind: "string" });
      else if (Array.isArray(v)) v.forEach(visit);
      else if (v && typeof v === "object") Object.values(v).forEach(visit);
    };
    try {
      visit(JSON.parse(source));
    } catch {
      return source.split("\n").map((text, i) => ({ text, line: i + 1, kind: "line" }));
    }
    return out;
  }
  return source.split("\n").map((text, i) => ({ text, line: i + 1, kind: "line" }));
}

/** Split an identifier or phrase into lower-case word tokens (camelCase, snake_case, kebab-case, digits). */
export function wordsOf(text) {
  return text
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2")
    .split(/[^A-Za-z]+/)
    .filter(Boolean)
    .map((w) => w.toLowerCase());
}
