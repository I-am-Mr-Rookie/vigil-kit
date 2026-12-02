import { notImplemented } from "../internal.js";
import type { Instant, JsonValue, VigilEvent, Watch, WatchId } from "../model/types.js";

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

export function canonicalJson(_v: JsonValue): string {
  return notImplemented("canonicalJson");
}
export function exportBundle(_input: {
  app: string;
  watches: ReadonlyArray<{ watch: Watch; events: readonly VigilEvent[] }>;
  exporter: string;
  now: Instant;
}): Promise<Bundle> {
  return notImplemented("exportBundle");
}
export function encodeBundle(_b: Bundle): string {
  return notImplemented("encodeBundle");
}
export function decodeBundle(_text: string): Promise<BundleResult> {
  return notImplemented("decodeBundle");
}
export function planImport(
  _local: ReadonlyArray<{ watchId: WatchId; events: readonly VigilEvent[] }>,
  _bundle: Bundle,
): ImportPlan {
  return notImplemented("planImport");
}
