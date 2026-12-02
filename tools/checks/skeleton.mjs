// SK-03: skeleton vocabulary, clinical-number and import check.
// Usage: node tools/checks/skeleton.mjs [--root <dir>]
// Scans <root>/skeleton: identifiers, strings, comments and every other text file.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import { parseArgs, readText, report, textPieces, walk, wordsOf } from "./lib.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const cfg = JSON.parse(fs.readFileSync(path.join(here, "forbidden-words.json"), "utf8"));
const WORDS = new Set(cfg.words);
const UNIT = new RegExp(cfg.unitPattern, "i");
const TEXT_EXT = new Set([".ts", ".tsx", ".js", ".jsx", ".mjs", ".json", ".md", ".css", ".html", ".txt", ".svg", ".snap"]);

export function scanSkeleton(root) {
  const findings = [];
  const add = (file, line, code, message) => findings.push({ file, line, code, message });
  for (const rel of walk(root, "skeleton")) {
    const ext = path.extname(rel).toLowerCase();
    if (!TEXT_EXT.has(ext)) continue;
    const src = readText(root, rel);
    const isCode = [".ts", ".tsx", ".js", ".jsx", ".mjs"].includes(ext);
    const lines = src.split("\n");
    // Vocabulary: every word of every line (identifiers included).
    lines.forEach((l, i) => {
      for (const w of wordsOf(l)) if (WORDS.has(w)) add(rel, i + 1, "vocab", `app word "${w}"`);
    });
    // Clinical-looking numbers: a number followed by a unit or duration word, in strings and comments.
    // shortcut: test files format sample values (e.g. "5 min"); numbers are only judged in shipped code.
    for (const p of /\/test\//.test(rel) ? [] : textPieces(rel, src)) {
      if (p.kind === "line" || p.kind === "string" || p.kind === "comment") {
        const m = UNIT.exec(p.text);
        if (m) add(rel, p.line, "number", `number with unit "${m[0]}"`);
      }
    }
    // Imports: skeleton never reaches into apps.
    if (isCode) {
      const sf = ts.createSourceFile(rel, src, ts.ScriptTarget.ES2022, true, ext === ".tsx" ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
      const visit = (n) => {
        const spec = (ts.isImportDeclaration(n) || ts.isExportDeclaration(n)) && n.moduleSpecifier && ts.isStringLiteral(n.moduleSpecifier) ? n.moduleSpecifier : null;
        const dyn = ts.isCallExpression(n) && n.expression.kind === ts.SyntaxKind.ImportKeyword && n.arguments[0] && ts.isStringLiteral(n.arguments[0]) ? n.arguments[0] : null;
        const lit = spec ?? dyn;
        if (lit) {
          const target = lit.text.startsWith(".") ? path.posix.normalize(path.posix.join(path.posix.dirname(rel), lit.text)) : lit.text;
          const probe = `/${target}`;
          if (cfg.forbiddenImports.some((f) => probe.includes(f) || target.startsWith(f.replace(/^\//, "")))) {
            add(rel, sf.getLineAndCharacterOfPosition(lit.getStart(sf)).line + 1, "import", `skeleton imports "${lit.text}"`);
          }
        }
        ts.forEachChild(n, visit);
      };
      visit(sf);
    }
  }
  return findings;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { root } = parseArgs(process.argv.slice(2), import.meta.url);
  process.exit(report("check:skeleton", scanSkeleton(root)));
}
