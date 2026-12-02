import { notImplemented } from "../internal.js";
import type { JsonValue, VigilEvent, Watch, WatchId } from "../model/types.js";

export interface MigrationTx {
  readonly fromVersion: number;
}
export interface Migration {
  readonly to: number;
  run(tx: MigrationTx): void;
}

/** No update or delete of one event exists: immutability is in the type. */
export interface EventStore {
  watches(): Promise<readonly Watch[]>;
  putWatch(w: Watch): Promise<void>;
  eventsOf(w: WatchId): Promise<readonly VigilEvent[]>;
  /** Atomic. Resolves after durable commit. Ignores ids that already exist with identical content. */
  append(events: readonly VigilEvent[]): Promise<void>;
  deleteAll(): Promise<void>;
  getMeta<T extends JsonValue>(key: string): Promise<T | null>;
  setMeta(key: string, v: JsonValue): Promise<void>;
  subscribe(fn: () => void): () => void;
  readonly schemaVersion: number;
}
export function openIdbStore(_dbName: string, _migrations: readonly Migration[]): Promise<EventStore> {
  return notImplemented("openIdbStore");
}
export function memoryStore(): EventStore {
  return notImplemented("memoryStore");
}
