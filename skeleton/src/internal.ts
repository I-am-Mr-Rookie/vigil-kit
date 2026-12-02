/** Marks a contract function whose body lands in a later task. */
export function notImplemented(name: string): never {
  throw new Error(`not implemented: ${name}`);
}

/** Data key of a "core.void" event: the id of the event it voids. Not public API. */
export const VOID_TARGET_FIELD = "target";

/** JSON with object keys sorted, so equal content gives equal text. Not public API (public form: SK-40). */
export function stableJson(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map(stableJson).join(",")}]`;
  if (typeof v === "object" && v !== null) {
    const o = v as Record<string, unknown>;
    return `{${Object.keys(o)
      .sort()
      .map((k) => `${JSON.stringify(k)}:${stableJson(o[k])}`)
      .join(",")}}`;
  }
  return JSON.stringify(v) ?? "null";
}
