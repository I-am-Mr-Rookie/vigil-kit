import { HEX_BASE, PAD_WIDTH } from "../constants.js";
import { stableJson } from "../internal.js";
import { compareEvents, type Instant, type JsonValue, type VigilEvent, type Watch, type WatchId } from "../model/types.js";

export const BUNDLE_SCHEMA_VERSION = 1 as const;

export interface Bundle {
  readonly schema: number;
  readonly app: string;
  readonly exportedAt: Instant;
  readonly exporter: string;
  readonly watches: ReadonlyArray<{ watch: Watch; events: readonly VigilEvent[] }>;
  /** Hex SHA-256 of the canonical JSON of everything above. */
  readonly sha256: string;
}
export type BundleError = "malformed" | "integrity" | "schema_unsupported" | "wrong_app";
export type BundleResult = { ok: true; bundle: Bundle } | { ok: false; code: BundleError; detail: string };
export interface ImportPlan {
  readonly perWatch: ReadonlyArray<{ watchId: WatchId; added: readonly VigilEvent[] }>;
}

const bad = (detail: string): { ok: false; code: BundleError; detail: string } => ({ ok: false, code: "malformed", detail });

/** Sorted keys, no whitespace. Throws on a number that is not finite (JSON cannot carry it). */
export function canonicalJson(v: JsonValue): string {
  return canon(v);
}
function canon(v: unknown): string {
  const check = (x: unknown): void => {
    if (typeof x === "number" && !Number.isFinite(x)) throw new Error("canonicalJson: non-finite number");
    if (Array.isArray(x)) x.forEach(check);
    else if (typeof x === "object" && x !== null) Object.values(x).forEach(check);
  };
  check(v);
  return stableJson(v);
}

/** shortcut: WebCrypto only (browsers and Node 20+ have it); add a pure-TS fallback if an old runtime appears. */
async function sha256Hex(text: string): Promise<string> {
  const digest = await globalThis.crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(HEX_BASE).padStart(PAD_WIDTH, "0")).join("");
}

type Body = Omit<Bundle, "sha256">;
const hashOf = (b: Body): Promise<string> =>
  sha256Hex(canon({ schema: b.schema, app: b.app, exportedAt: b.exportedAt, exporter: b.exporter, watches: b.watches }));

export async function exportBundle(input: {
  app: string;
  watches: ReadonlyArray<{ watch: Watch; events: readonly VigilEvent[] }>;
  exporter: string;
  now: Instant;
}): Promise<Bundle> {
  const watches = [...input.watches]
    .sort((a, b) => (a.watch.id < b.watch.id ? -1 : a.watch.id > b.watch.id ? 1 : 0))
    .map((w) => ({ watch: w.watch, events: [...w.events].sort(compareEvents) }));
  const body: Body = { schema: BUNDLE_SCHEMA_VERSION, app: input.app, exportedAt: input.now, exporter: input.exporter, watches };
  return { ...body, sha256: await hashOf(body) };
}

export function encodeBundle(b: Bundle): string {
  return canon(b);
}

const isRec = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const isInt = (v: unknown): v is number => typeof v === "number" && Number.isInteger(v);
const isStr = (v: unknown): v is string => typeof v === "string";

function shapeError(w: unknown): string | null {
  if (!isRec(w) || !isRec(w["watch"]) || !Array.isArray(w["events"])) return "watch entry";
  const wa = w["watch"];
  if (!isStr(wa["id"]) || !isStr(wa["label"]) || !isInt(wa["createdAt"]) || typeof wa["isDemo"] !== "boolean") return "watch";
  for (const e of w["events"] as unknown[]) {
    if (!isRec(e) || !isStr(e["id"]) || e["watchId"] !== wa["id"] || !isStr(e["type"]) || !isStr(e["caregiver"])) return "event";
    if (!isInt(e["occurredAt"]) || !isInt(e["recordedAt"]) || !isInt(e["tzOffsetMin"]) || !isRec(e["data"])) return "event fields";
  }
  return null;
}

/** Shape was checked above; JSON.parse output has no brands, so this is a type-only step. */
const parsed = (raw: Record<string, unknown>): Bundle => Object.assign({} as Bundle, raw);

/** Order of checks: malformed, schema_unsupported, integrity. `wrong_app` needs the app id and is checked by the facade. */
export async function decodeBundle(text: string): Promise<BundleResult> {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return bad("not JSON");
  }
  if (!isRec(raw) || !isInt(raw["schema"])) return bad("no schema");
  if (raw["schema"] !== BUNDLE_SCHEMA_VERSION) return { ok: false, code: "schema_unsupported", detail: String(raw["schema"]) };
  if (!isStr(raw["app"]) || !isStr(raw["exporter"]) || !isInt(raw["exportedAt"]) || !isStr(raw["sha256"]) || !Array.isArray(raw["watches"])) {
    return bad("fields");
  }
  for (const w of raw["watches"] as unknown[]) {
    const err = shapeError(w);
    if (err !== null) return bad(err);
  }
  const bundle = parsed(raw);
  try {
    if ((await hashOf(bundle)) !== bundle.sha256) return { ok: false, code: "integrity", detail: "hash mismatch" };
  } catch {
    return bad("not canonical");
  }
  return { ok: true, bundle };
}

/** Pure: events of the bundle whose id the local log does not hold. */
export function planImport(
  local: ReadonlyArray<{ watchId: WatchId; events: readonly VigilEvent[] }>,
  bundle: Bundle,
): ImportPlan {
  return {
    perWatch: bundle.watches.map((w) => {
      const have = new Set(local.filter((l) => l.watchId === w.watch.id).flatMap((l) => l.events.map((e) => e.id)));
      return { watchId: w.watch.id, added: w.events.filter((e) => !have.has(e.id)) };
    }),
  };
}

