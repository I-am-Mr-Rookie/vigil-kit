// Tests OF the guardrail checks (not catches). Each check must fail on a planted problem and pass on a clean tree.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import zlib from "node:zlib";
import { afterAll, describe, expect, it } from "vitest";
import fc from "fast-check";

const here = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"));
const repoRoot = path.resolve(here, "../..");
const runs = Number(process.env["FC_RUNS"] ?? "50");
const tmpRoots: string[] = [];

function tree(files: Record<string, string>): string {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "gq-"));
  tmpRoots.push(root);
  for (const [rel, text] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true });
    fs.writeFileSync(path.join(root, rel), text);
  }
  return root;
}

function run(check: string, root: string, ...extra: string[]): { code: number; out: string } {
  const r = spawnSync(process.execPath, [path.join(here, `${check}.mjs`), "--root", root, ...extra], { encoding: "utf8" });
  return { code: r.status ?? -1, out: `${r.stdout}${r.stderr}` };
}

afterAll(() => {
  for (const r of tmpRoots) fs.rmSync(r, { recursive: true, force: true });
});

describe("check:skeleton", () => {
  it("passes a clean skeleton, including 'feedback' (token-aware)", () => {
    const root = tree({ "skeleton/a.ts": "export const feedback = 'ok';\nexport const durationMs = 5000;\n" });
    expect(run("skeleton", root).code).toBe(0);
  });
  it("fails planted words in identifiers, comments, strings and json", () => {
    for (const [name, text] of [
      ["skeleton/a.ts", "export const lastFeedTime = 1;\n"],
      ["skeleton/b.ts", "// counts dengue cases\nexport const x = 1;\n"],
      ["skeleton/c.json", '{"label":"Platelet count"}\n'],
    ] as const) {
      const r = run("skeleton", tree({ [name]: text }));
      expect(r.code, name).toBe(1);
      expect(r.out).toContain(name);
    }
  });
  it("fails planted clinical numbers", () => {
    expect(run("skeleton", tree({ "skeleton/a.ts": "export const s = 'wait 4 hours';\n" })).code).toBe(1);
    expect(run("skeleton", tree({ "skeleton/a.ts": "// 38 °C\nexport const s = 1;\n" })).code).toBe(1);
  });
  it("fails imports from apps", () => {
    expect(run("skeleton", tree({ "skeleton/a.ts": "import { x } from '../apps/witching-hour/src/x';\nexport { x };\n" })).code).toBe(1);
    expect(run("skeleton", tree({ "skeleton/a.ts": "import { x } from '@vigil/dengue-vigil';\nexport { x };\n" })).code).toBe(1);
  });
  it("property: any forbidden word planted on any line is reported with that file and line", () => {
    const words = (JSON.parse(fs.readFileSync(path.join(here, "forbidden-words.json"), "utf8")) as { words: string[] }).words;
    fc.assert(
      fc.property(fc.constantFrom(...words), fc.integer({ min: 0, max: 5 }), (word, at) => {
        const lines = Array.from({ length: 6 }, (_, i) => `export const v${i} = ${i};`);
        lines[at] = `// ${word} here`;
        const r = run("skeleton", tree({ "skeleton/p.ts": lines.join("\n") }));
        return r.code === 1 && r.out.includes(`skeleton/p.ts:${at + 1}`);
      }),
      { numRuns: Math.min(runs, 40) },
    );
  });
});

describe("check:size", () => {
  const dist = (js: string) =>
    tree({ "apps/a/dist/index.html": '<script type="module" src="/assets/i.js"></script>', "apps/a/dist/assets/i.js": js });
  it("passes a small bundle and fails over the limit", () => {
    expect(run("size", dist("console.log(1)")).code).toBe(0);
    const big = Array.from({ length: 4000 }, (_, i) => `var v${i}="${Math.imul(i, 2654435761).toString(36)}${i * 7919}";`).join("");
    expect(zlib.gzipSync(big).length).toBeGreaterThan(2000);
    expect(run("size", dist(big), "--limit", "2000").code).toBe(1);
  });
  it("fails when the build is missing", () => {
    expect(run("size", tree({ "apps/a/package.json": "{}" })).code).toBe(1);
  });
});

describe("check:citations", () => {
  const quote = { id: "Q-1", source_id: "S-1", url: "https://x", locator: "p1", quote: "wait 6 hours", derivation: "6 hours", accessed: "2026-12-03", verified: true, verifier_note: "t" };
  it("passes a traced rule", () => {
    const root = tree({
      "docs/clinical/quotes.json": JSON.stringify([quote]),
      "apps/a/src/data/rules.json": JSON.stringify([{ id: "r", citation: { quoteId: "Q-1" }, params: { hours: 6 } }]),
    });
    expect(run("citations", root).code).toBe(0);
  });
  it("fails uncited rules, untraced numbers, missing fields and U+FFFD", () => {
    const mk = (rule: object, q: object = quote) => tree({ "docs/clinical/quotes.json": JSON.stringify([q]), "apps/a/src/data/rules.json": JSON.stringify([rule]) });
    expect(run("citations", mk({ id: "r", params: { hours: 6 } })).out).toContain("uncited");
    expect(run("citations", mk({ id: "r", citation: { quoteId: "Q-1" }, params: { hours: 4 } })).out).toContain("untraced-number");
    expect(run("citations", mk({ id: "r", citation: { quoteId: "Q-1" } }, { ...quote, verifier_note: "" })).code).toBe(1);
    expect(run("citations", mk({ id: "r", citation: { quoteId: "Q-1" } }, { ...quote, quote: "wait 6 hours\uFFFD" })).out).toContain("encoding");
  });
});

describe("check:copy", () => {
  const app = (text: string, scope?: object) =>
    tree({ "apps/a/src/strings.json": JSON.stringify({ s: text }), ...(scope ? { "apps/a/lint-scope.json": JSON.stringify(scope) } : {}) });
  it("passes plain copy", () => {
    expect(run("copy", app("If in doubt, seek care now.")).code).toBe(0);
  });
  it("fails em dashes, reassurance, dose amounts and U+FFFD", () => {
    for (const t of ["Wait \u2014 then call", "There is nothing to worry about", "Give 5 ml now", "Baby is normal", "bad \uFFFD char"]) {
      expect(run("copy", app(t)).code, t).toBe(1);
    }
  });
  it("fails a run of question marks (lost Bangla characters) but not one", () => {
    const bad = run("copy", app("?????? ???"), "--qmarks");
    expect(bad.code).toBe(1);
    expect(bad.out).toContain("encoding");
    expect(run("copy", app("Is it urgent?"), "--qmarks").code).toBe(0);
    expect(run("copy", app("?????? ???")).code).toBe(0); // opt-in only
  });
  it("applies per-app unit scope", () => {
    expect(run("copy", app("Bottle 120 ml", { allowedUnits: ["ml"] })).code).toBe(0);
    expect(run("copy", app("Bottle 120 ml", {})).code).toBe(1);
  });
  it("lets a verified quote through verbatim", () => {
    const q = "Do not wait \u2014 seek care";
    const root = tree({
      "docs/clinical/quotes.json": JSON.stringify([{ id: "Q", verified: true, quote: q }]),
      "apps/a/src/strings.json": JSON.stringify({ s: q }),
    });
    expect(run("copy", root).code).toBe(0);
  });
});

describe("check:secrets", () => {
  it("fails a planted token and a tracked .env, passes a clean tree", () => {
    const fake = `${"gh"}${"p_"}${"a1B2".repeat(9)}`; // assembled at runtime so this file stays clean
    expect(run("secrets", tree({ "a.txt": `token ${fake}\n` }), "--all-files").code).toBe(1);
    expect(run("secrets", tree({ ".env": "X=1\n" }), "--all-files").code).toBe(1);
    expect(run("secrets", tree({ "a.txt": "hello\n" }), "--all-files").code).toBe(0);
  });
  it("does not print the secret value", () => {
    const fake = `${"gh"}${"p_"}${"a1B2".repeat(9)}`;
    expect(run("secrets", tree({ "a.txt": fake }), "--all-files").out).not.toContain(fake);
  });
});

describe("check:repo", () => {
  it("fails on an empty directory", () => {
    expect(run("repo", tree({ "x.txt": "1" })).code).toBe(1);
  });
  it("passes on this repository", () => {
    expect(run("repo", repoRoot).code).toBe(0);
  });
});

describe("kiro hooks (tests of the hook files, not catches)", () => {
  const dir = path.join(repoRoot, ".kiro/hooks");
  type Hook = { name: string; trigger: string; matcher?: string; action: { type: string; command: string } };
  const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith(".json")) : [];
  const hooks: Hook[] = files.flatMap((f) => (JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")) as { hooks: Hook[] }).hooks);
  const scripts = (JSON.parse(fs.readFileSync(path.join(repoRoot, "package.json"), "utf8")) as { scripts: Record<string, string> }).scripts;
  it("has hooks", () => expect(hooks.length).toBeGreaterThanOrEqual(5));
  it.each(hooks.map((h) => [h.name, h] as const))("%s is valid and runs an existing npm script", (_n, h) => {
    expect(h.name).toBeTruthy();
    expect(h.trigger).toBeTruthy();
    const cmd = h.action.command;
    if (cmd.startsWith("npm run")) {
      const m = /^npm run (?:--silent )?([\w:-]+)$/.exec(cmd);
      expect(m?.[1] && scripts[m[1]]).toBeTruthy();
    } else {
      expect(h.trigger).toBe("SessionStart");
      expect(cmd).toBe("git status --short --branch");
    }
    if (h.trigger === "PostFileSave") {
      expect(h.matcher).toBeTruthy();
      expect(() => new RegExp(h.matcher ?? "")).not.toThrow();
    }
  });
  it("the on-save skeleton hook command fails on a planted word", () => {
    const root = tree({ "skeleton/a.ts": "export const urineCount = 1;\n" });
    expect(run("skeleton", root).code).toBe(1);
  });
});

describe("CL-04 citations.ts", () => {
  const ts = fs.readFileSync(path.join(repoRoot, "apps/dengue-vigil/src/data/citations.ts"), "utf8");
  const quotes = JSON.parse(fs.readFileSync(path.join(repoRoot, "docs/clinical/quotes.json"), "utf8")) as { id: string; quote: string; locator: string }[];
  it("has no run of ? and no U+FFFD", () => {
    expect(ts).not.toMatch(/\?{3,}|\uFFFD/);
  });
  it("holds every used quote and locator verbatim from quotes.json", () => {
    const body = ts.slice(ts.indexOf("= {") + 2, ts.lastIndexOf("}") + 1);
    const cit = JSON.parse(body.replace(/,(\s*)\}$/, "$1}")) as Record<string, { quote: string; locator: string }>;
    expect(Object.keys(cit).length).toBeGreaterThan(20);
    for (const [id, c] of Object.entries(cit)) {
      const q = quotes.find((x) => x.id === id);
      expect(q, id).toBeTruthy();
      expect(c.quote, id).toBe(q?.quote);
      expect(c.locator, id).toBe(q?.locator);
    }
  });
  it("is current with the generator", () => {
    const r = spawnSync("node", ["scripts/gen-citations.mjs", "--check"], { cwd: repoRoot, encoding: "utf8" });
    expect(r.status).toBe(0);
  });
});
