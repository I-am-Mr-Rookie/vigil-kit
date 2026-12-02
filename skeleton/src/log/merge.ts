import { notImplemented } from "../internal.js";
import type { EventId, VigilEvent } from "../model/types.js";

export interface MergeResult {
  readonly events: readonly VigilEvent[];
  readonly added: number;
  readonly conflicts: readonly EventId[];
}
export function mergeLogs(_a: readonly VigilEvent[], _b: readonly VigilEvent[]): MergeResult {
  return notImplemented("mergeLogs");
}
