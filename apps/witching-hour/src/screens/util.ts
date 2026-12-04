import type { LogError, ScreenContext, Translate } from "@vigil/core";

export const defOf = (ctx: ScreenContext, type: string) => ctx.vigil.config.eventTypes.find((d) => d.type === type);

export function errText(t: Translate, e: LogError): string {
  switch (e.code) {
    case "future":
      return t("wh.err.future");
    case "invalid":
      return t("wh.err.invalid");
    case "storage":
      return t("wh.err.storage");
    default:
      return t("wh.err.generic");
  }
}

// Ids already drawn, per scope, kept outside components so a remount (the dial and Night are rebuilt on every screen change)
// does not forget them. The first call for a scope seeds it, so nothing animates on load.
const drawn = new Map<string, Set<string>>();
const freshUntil = new Map<string, number>();
const FRESH_MS = 700;

/** Ids first seen (`nowMs` comes from the injected clock) after the scope was seeded. An id stays fresh for FRESH_MS so a one-second tick cannot cut its animation short. */
export function freshIds(scope: string, ids: readonly string[], nowMs: number): ReadonlySet<string> {
  const seen = drawn.get(scope);
  if (seen === undefined) {
    drawn.set(scope, new Set(ids));
    return new Set();
  }
  for (const id of ids) {
    if (!seen.has(id)) {
      seen.add(id);
      freshUntil.set(`${scope}|${id}`, nowMs + FRESH_MS);
    }
  }
  return new Set(ids.filter((id) => (freshUntil.get(`${scope}|${id}`) ?? 0) > nowMs));
}
