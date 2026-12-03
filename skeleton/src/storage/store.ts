import { stableJson } from "../internal.js";
import { compareEvents, type JsonValue, type VigilEvent, type Watch, type WatchId } from "../model/types.js";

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
  /** Removes one watch, its events and its per-watch meta (keys that end with the watch id). */
  deleteWatch(w: WatchId): Promise<void>;
  eventsOf(w: WatchId): Promise<readonly VigilEvent[]>;
  /** Atomic. Resolves after durable commit. Ignores ids that already exist with identical content. */
  append(events: readonly VigilEvent[]): Promise<void>;
  deleteAll(): Promise<void>;
  getMeta<T extends JsonValue>(key: string): Promise<T | null>;
  setMeta(key: string, v: JsonValue): Promise<void>;
  subscribe(fn: () => void): () => void;
  readonly schemaVersion: number;
}
const clone = <T>(v: T): T => structuredClone(v);

/** Shared by both stores. Throws if one id appears with different content, so a bad append changes nothing. */
function newEventsOf(
  existing: (id: string) => VigilEvent | undefined,
  events: readonly VigilEvent[],
): VigilEvent[] {
  const fresh = new Map<string, VigilEvent>();
  for (const e of events) {
    const seen = existing(e.id) ?? fresh.get(e.id);
    if (seen === undefined) fresh.set(e.id, e);
    else if (stableJson(seen) !== stableJson(e)) throw new Error(`event id reused with different content: ${e.id}`);
  }
  return [...fresh.values()];
}

/** In-memory store: tests, demo sessions. Same contract as the IndexedDB store. */
export function memoryStore(): EventStore {
  const watches = new Map<string, Watch>();
  const events = new Map<string, VigilEvent>();
  const meta = new Map<string, JsonValue>();
  const subs = new Set<() => void>();
  const changed = (): void => {
    for (const fn of [...subs]) fn();
  };
  return {
    schemaVersion: 1,
    watches: () => Promise.resolve([...watches.values()].map(clone)),
    putWatch: (w) => {
      watches.set(w.id, clone(w));
      changed();
      return Promise.resolve();
    },
    deleteWatch: (w) => {
      watches.delete(w);
      for (const [id, e] of events) if (e.watchId === w) events.delete(id);
      for (const k of [...meta.keys()]) if (k.endsWith(`:${w}`)) meta.delete(k);
      changed();
      return Promise.resolve();
    },
    eventsOf: (w) =>
      Promise.resolve(
        [...events.values()]
          .filter((e) => e.watchId === w)
          .sort(compareEvents)
          .map(clone),
      ),
    append: (batch) => {
      try {
        const fresh = newEventsOf((id) => events.get(id), batch);
        for (const e of fresh) events.set(e.id, clone(e));
        if (fresh.length > 0) changed();
        return Promise.resolve();
      } catch (err) {
        return Promise.reject(err instanceof Error ? err : new Error(String(err)));
      }
    },
    deleteAll: () => {
      watches.clear();
      events.clear();
      meta.clear();
      changed();
      return Promise.resolve();
    },
    getMeta: <T extends JsonValue>(key: string) => {
      const v = meta.get(key);
      return Promise.resolve(v === undefined ? null : (clone(v) as T));
    },
    setMeta: (key, v) => {
      meta.set(key, clone(v));
      changed();
      return Promise.resolve();
    },
    subscribe: (fn) => {
      subs.add(fn);
      return () => {
        subs.delete(fn);
      };
    },
  };
}

const EVENTS = "events";
const WATCHES = "watches";
const META = "meta";
const BY_WATCH = "byWatch";

function done<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => {
      resolve(req.result);
    };
    req.onerror = () => {
      reject(req.error ?? new Error("indexeddb request failed"));
    };
  });
}

/** Resolves after the transaction commits (durable), rejects if it aborts. */
function committed(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => {
      resolve();
    };
    tx.onabort = () => {
      reject(tx.error ?? new Error("indexeddb transaction aborted"));
    };
    tx.onerror = () => {
      reject(tx.error ?? new Error("indexeddb transaction failed"));
    };
  });
}

/**
 * IndexedDB store. One object store per kind; `append` is a single read-write transaction.
 * shortcut: migrations receive only `fromVersion` (the contract's MigrationTx); stores are created here.
 * Widen MigrationTx when a real data migration appears (SK-73).
 */
export function openIdbStore(_dbName: string, _migrations: readonly Migration[]): Promise<EventStore> {
  const version = Math.max(1, ..._migrations.map((m) => m.to));
  const open = indexedDB.open(_dbName, version);
  open.onupgradeneeded = (ev) => {
    const db = open.result;
    if (!db.objectStoreNames.contains(EVENTS)) {
      db.createObjectStore(EVENTS, { keyPath: "id" }).createIndex(BY_WATCH, "watchId");
    }
    if (!db.objectStoreNames.contains(WATCHES)) db.createObjectStore(WATCHES, { keyPath: "id" });
    if (!db.objectStoreNames.contains(META)) db.createObjectStore(META);
    for (const m of [..._migrations].sort((a, b) => a.to - b.to)) {
      if (m.to > ev.oldVersion) m.run({ fromVersion: ev.oldVersion });
    }
  };
  return done(open).then((db) => {
    const subs = new Set<() => void>();
    let channel: BroadcastChannel | null = null;
    const notify = (): void => {
      for (const fn of [...subs]) fn();
    };
    const changed = (): void => {
      channel?.postMessage("changed");
      notify();
    };
    db.onversionchange = () => {
      db.close();
    };
    const tx = (stores: string[], mode: IDBTransactionMode): IDBTransaction => db.transaction(stores, mode);
    return {
      schemaVersion: version,
      watches: () => done(tx([WATCHES], "readonly").objectStore(WATCHES).getAll() as IDBRequest<Watch[]>),
      putWatch: async (w) => {
        const t = tx([WATCHES], "readwrite");
        t.objectStore(WATCHES).put(w);
        await committed(t);
        changed();
      },
      deleteWatch: async (w) => {
        const keys = (await done(tx([EVENTS], "readonly").objectStore(EVENTS).index(BY_WATCH).getAllKeys(w))) as IDBValidKey[];
        const metaKeys = ((await done(tx([META], "readonly").objectStore(META).getAllKeys())) as IDBValidKey[]).filter(
          (k) => typeof k === "string" && k.endsWith(`:${w}`),
        );
        const t = tx([EVENTS, WATCHES, META], "readwrite");
        t.objectStore(WATCHES).delete(w);
        for (const k of keys) t.objectStore(EVENTS).delete(k);
        for (const k of metaKeys) t.objectStore(META).delete(k);
        await committed(t);
        changed();
      },
      eventsOf: async (w) => {
        const all = await done(
          tx([EVENTS], "readonly").objectStore(EVENTS).index(BY_WATCH).getAll(w) as IDBRequest<VigilEvent[]>,
        );
        return all.sort(compareEvents);
      },
      append: async (batch) => {
        const t = tx([EVENTS], "readwrite");
        const store = t.objectStore(EVENTS);
        const outcome = committed(t);
        outcome.catch(() => undefined);
        const existing = new Map<string, VigilEvent>();
        try {
          for (const e of batch) {
            const found = (await done(store.get(e.id))) as VigilEvent | undefined;
            if (found !== undefined) existing.set(e.id, found);
          }
          const fresh = newEventsOf((id) => existing.get(id), batch);
          for (const e of fresh) store.put(e);
          await outcome;
          if (fresh.length > 0) changed();
        } catch (err) {
          try {
            t.abort();
          } catch {
            // already finished
          }
          throw err instanceof Error ? err : new Error(String(err));
        }
      },
      deleteAll: async () => {
        const t = tx([EVENTS, WATCHES, META], "readwrite");
        t.objectStore(EVENTS).clear();
        t.objectStore(WATCHES).clear();
        t.objectStore(META).clear();
        await committed(t);
        changed();
      },
      getMeta: async <T extends JsonValue>(key: string) => {
        const v = (await done(tx([META], "readonly").objectStore(META).get(key))) as T | undefined;
        return v === undefined ? null : v;
      },
      setMeta: async (key, v) => {
        const t = tx([META], "readwrite");
        t.objectStore(META).put(v, key);
        await committed(t);
        changed();
      },
      subscribe: (fn) => {
        subs.add(fn);
        if (channel === null && typeof BroadcastChannel !== "undefined") {
          channel = new BroadcastChannel(`vigil-${_dbName}`);
          channel.onmessage = notify;
        }
        return () => {
          subs.delete(fn);
          if (subs.size === 0 && channel !== null) {
            channel.close();
            channel = null;
          }
        };
      },
    };
  });
}
