import { fileURLToPath } from "node:url";
import ts from "typescript";
import { expect, it } from "vitest";

// SK-08: the public surface of every entry point is snapshotted. A diff here is an interface change
// and needs conductor approval after G2 (update with `npx vitest run -u skeleton/test/api-surface`).
const root = fileURLToPath(new URL("..", import.meta.url));
const entries = ["src/index.ts", "ui/index.ts", "pwa/index.ts", "testing/index.ts"];

function describeDecl(d: ts.Declaration, checker: ts.TypeChecker): string {
  const flat = (s: string): string => s.replace(/\s+/g, " ").trim();
  if (ts.isFunctionDeclaration(d) && d.body) return flat(d.getText().slice(0, d.body.getStart() - d.getStart()));
  if (ts.isClassDeclaration(d)) {
    return `class ${d.name?.text ?? "?"} { ${d.members.map((m) => flat(m.getText().replace(/\{[\s\S]*$/, ""))).join("; ")} }`;
  }
  if (ts.isVariableDeclaration(d)) {
    const type = checker.typeToString(checker.getTypeAtLocation(d), d, ts.TypeFormatFlags.NoTruncation);
    return `const ${d.name.getText()}: ${type}`;
  }
  return flat(d.getText());
}

function surface(): string {
  const files = entries.map((e) => root + e);
  const program = ts.createProgram(files, {
    strict: true,
    noEmit: true,
    jsx: ts.JsxEmit.ReactJSX,
    jsxImportSource: "preact",
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    module: ts.ModuleKind.ESNext,
    target: ts.ScriptTarget.ES2022,
    skipLibCheck: true,
    types: ["node"],
  });
  const checker = program.getTypeChecker();
  const out: string[] = [];
  for (const e of entries) {
    out.push(`## ${e}`);
    const sf = program.getSourceFile(root + e);
    const sym = sf ? checker.getSymbolAtLocation(sf) : undefined;
    const names: string[] = [];
    for (const s of sym ? checker.getExportsOfModule(sym) : []) {
      const target = s.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(s) : s;
      const decls = (target.declarations ?? []).map((d) => describeDecl(d, checker));
      names.push(`${s.name}: ${decls.join(" | ")}`);
    }
    out.push(...names.sort());
  }
  // Inferred types print absolute import paths; strip them so the snapshot is the same in every checkout or worktree.
  return out.join("\n").replace(/import\("[^"]*\/skeleton\//g, 'import("<skeleton>/') + "\n";
}

it("public API surface matches the committed snapshot", async () => {
  await expect(surface()).toMatchFileSnapshot("../api-surface.snap.txt");
});
