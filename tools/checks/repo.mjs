// RD-02: repo check. MIT licence, tracked .kiro, layout, first-commit date, optional public visibility.
// Usage: node tools/checks/repo.mjs [--root <dir>] [--remote <owner/name>]   (--remote needs the gh CLI)
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs, report } from "./lib.mjs";

const LAYOUT = ["skeleton", "apps/witching-hour", "apps/dengue-vigil", "docs", ".kiro/steering", ".kiro/specs", "LICENSE"];

const git = (root, ...args) => execFileSync("git", args, { cwd: root, encoding: "utf8" }).trim();

export function checkRepo(root, remote) {
  const findings = [];
  const add = (file, code, message) => findings.push({ file, code, message });
  for (const p of LAYOUT) if (!fs.existsSync(path.join(root, p))) add(p, "layout", "required path is missing");
  const lic = path.join(root, "LICENSE");
  if (fs.existsSync(lic) && !/^\s*MIT License/i.test(fs.readFileSync(lic, "utf8"))) add("LICENSE", "license", "not an MIT licence text");
  try {
    if (!git(root, "ls-files", ".kiro")) add(".kiro", "kiro-untracked", "no tracked files under .kiro");
    if (git(root, "check-ignore", ".kiro/specs")) add(".gitignore", "kiro-ignored", ".kiro is ignored");
  } catch {
    // check-ignore exits 1 when nothing matches: that is the good case. ls-files failing means no git repo.
    if (!fs.existsSync(path.join(root, ".git"))) add(".git", "no-git", "not a git repository");
  }
  try {
    const first = git(root, "log", "--reverse", "--format=%cI").split("\n")[0];
    if (!first) add(".git", "no-commits", "no commits");
    else console.log(`check:repo: first commit ${first}`);
  } catch {
    add(".git", "no-commits", "cannot read history");
  }
  if (remote) {
    try {
      const v = JSON.parse(execFileSync("gh", ["repo", "view", remote, "--json", "visibility,licenseInfo"], { encoding: "utf8" }));
      if (v.visibility !== "PUBLIC") add(remote, "not-public", `visibility is ${v.visibility}`);
      if (v.licenseInfo?.key !== "mit") add(remote, "license-undetected", `GitHub detects ${v.licenseInfo?.key ?? "none"}`);
    } catch (e) {
      add(remote, "remote", `gh failed: ${String(e.message).split("\n")[0]}`);
    }
  }
  return findings;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const a = parseArgs(process.argv.slice(2), import.meta.url);
  process.exit(report("check:repo", checkRepo(a.root, a.values.remote)));
}
