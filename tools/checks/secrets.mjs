// RD-03: secret scan. Scans git-tracked files (or all files when not a git repo / --all-files).
// --history also scans every added line in the full git history (run at Freeze and tag).
// Usage: node tools/checks/secrets.mjs [--root <dir>] [--history] [--all-files]
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs, report, walk } from "./lib.mjs";

export const PATTERNS = [
  ["github-token", /\bgh[pousr]_[A-Za-z0-9]{36,}\b/],
  ["github-pat", /\bgithub_pat_[A-Za-z0-9_]{50,}\b/],
  ["aws-access-key", /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/],
  ["slack-token", /\bxox[abposr]-[A-Za-z0-9-]{10,}\b/],
  ["api-key-sk", /\bsk-[A-Za-z0-9_-]{32,}\b/],
  ["private-key", /-----BEGIN (?:[A-Z]+ )?PRIVATE KEY-----/],
  ["generic-assignment", /\b(?:api[_-]?key|secret|token|password|passwd)\b["']?\s*[:=]\s*["'][A-Za-z0-9_\-+/=]{20,}["']/i],
];

export function scanText(text) {
  const hits = [];
  text.split("\n").forEach((l, i) => {
    for (const [code, re] of PATTERNS) if (re.test(l)) hits.push({ line: i + 1, code });
  });
  return hits;
}

const BINARY = /\.(png|jpe?g|gif|webp|ico|woff2?|ttf|zip|gz|mp4|webm|pdf|lock)$/i;

function trackedFiles(root, allFiles) {
  if (!allFiles) {
    try {
      return execFileSync("git", ["ls-files"], { cwd: root, encoding: "utf8" }).split("\n").filter(Boolean).sort();
    } catch {
      /* fall through to a plain walk */
    }
  }
  return walk(root);
}

export function checkSecrets(root, { history = false, allFiles = false } = {}) {
  const findings = [];
  for (const rel of trackedFiles(root, allFiles)) {
    const base = path.posix.basename(rel);
    if (/^\.env(\..*)?$/.test(base) && base !== ".env.example") findings.push({ file: rel, code: "env-file", message: "env file is tracked" });
    if (BINARY.test(rel) || !fs.existsSync(path.join(root, rel))) continue;
    const text = fs.readFileSync(path.join(root, rel), "utf8");
    for (const h of scanText(text)) findings.push({ file: rel, line: h.line, code: h.code, message: "possible secret (value not printed)" });
  }
  if (history) {
    const log = execFileSync("git", ["log", "--all", "-p", "--no-color", "--format=commit %H"], { cwd: root, encoding: "utf8", maxBuffer: 1 << 29 });
    let commit = "";
    for (const l of log.split("\n")) {
      if (l.startsWith("commit ")) commit = l.slice(7, 19);
      else if (l.startsWith("+") && !l.startsWith("+++")) for (const [code, re] of PATTERNS) if (re.test(l)) findings.push({ file: `history:${commit}`, code, message: "possible secret in history (value not printed)" });
    }
  }
  return findings;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const a = parseArgs(process.argv.slice(2), import.meta.url);
  process.exit(report("check:secrets", checkSecrets(a.root, { history: a.flags.has("history"), allFiles: a.flags.has("all-files") })));
}
