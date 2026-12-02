import type { Citation, LoadedRules, RuleLoadError, RuleSpec } from "./types.js";

const KINDS: ReadonlySet<string> = new Set(["elapsed", "interval", "count", "threshold", "checklist", "phase"]);
const TEXT_FIELDS = ["sourceId", "sourceName", "locator", "quote", "derivation", "accessed", "url"] as const;
const LANGS: ReadonlySet<string> = new Set(["en", "bn"]);

/** Citation gate (R3.2): every field present and non-empty, and verified. Collects every error. */
export function loadRuleSpecs(
  specs: readonly RuleSpec[],
  catalogKeys: ReadonlySet<string>,
): { ok: true; rules: LoadedRules } | { ok: false; errors: readonly RuleLoadError[] } {
  const errors: RuleLoadError[] = [];
  const seen = new Set<string>();
  for (const r of specs) {
    const c: Partial<Record<keyof Citation, unknown>> = r.citation as Partial<Record<keyof Citation, unknown>>;
    for (const f of TEXT_FIELDS) {
      const v = c[f];
      if (typeof v !== "string" || v.trim() === "") errors.push({ code: "missing_citation_field", ruleId: r.id, field: f });
    }
    if (typeof c.quoteLang !== "string" || !LANGS.has(c.quoteLang)) {
      errors.push({ code: "missing_citation_field", ruleId: r.id, field: "quoteLang" });
    }
    if (c.verified !== true) errors.push({ code: "unverified_citation", ruleId: r.id });
    if (seen.has(r.id)) errors.push({ code: "duplicate_id", ruleId: r.id });
    seen.add(r.id);
    if (!KINDS.has(r.kind)) errors.push({ code: "unknown_kind", ruleId: r.id });
    if (!catalogKeys.has(r.messageKey)) errors.push({ code: "unknown_message_key", ruleId: r.id, key: r.messageKey });
  }
  if (errors.length > 0) return { ok: false, errors };
  return { ok: true, rules: { _brand: "LoadedRules", all: [...specs] } };
}
