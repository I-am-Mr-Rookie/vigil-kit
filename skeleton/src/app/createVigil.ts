import { FUTURE_SKEW_MS } from "../constants.js";
import { notImplemented, VOID_TARGET_FIELD } from "../internal.js";
import type { Bundle } from "../bundle/bundle.js";
import type { DemoSession } from "../demo/scenario.js";
import type { MedicinePlan, MedicinePlanData } from "../dose/guard.js";
import type { HandoffSummary } from "../handoff/summary.js";
import { validateEvent, type LogError, type LogResult, type NewEvent } from "../log/eventLog.js";
import type { IdSource } from "../model/ids.js";
import { asInstant, type EventId, type Instant, type VigilEvent, type Watch, type WatchId } from "../model/types.js";
import type { EvalResult } from "../rules/types.js";
import type { EventStore } from "../storage/store.js";
import type { Clock } from "../time/clock.js";
import type { AppConfig } from "./appConfig.js";

export interface WatchSnapshot {
  readonly watch: Watch;
  readonly now: Instant;
  readonly events: readonly VigilEvent[];
  readonly eval: EvalResult;
  readonly plans: readonly MedicinePlan[];
  readonly lastReceived: ReadonlyArray<{ caregiver: string; at: Instant }>;
}

export interface ImportReport {
  readonly ok: boolean;
  readonly added: number;
  readonly perWatch: ReadonlyArray<{ watchId: WatchId; added: number }>;
  readonly error?: { code: "malformed" | "integrity" | "schema_unsupported" | "wrong_app"; detail: string };
}

export interface Vigil {
  readonly config: AppConfig;
  readonly clock: Clock;
  watches(): Promise<readonly Watch[]>;
  createWatch(label: string): Promise<Watch>;
  log(e: NewEvent): Promise<LogResult<VigilEvent>>;
  logDose(e: {
    watchId: WatchId;
    planId: string;
    occurredAt?: Instant;
    override?: { reason: string };
  }): Promise<LogResult<VigilEvent>>;
  undo(id: EventId): Promise<LogResult<VigilEvent>>;
  acknowledge(watchId: WatchId, alertId: string): Promise<LogResult<VigilEvent>>;
  savePlan(
    watchId: WatchId,
    p: Omit<MedicinePlanData, "planId"> & { planId?: string },
  ): Promise<LogResult<VigilEvent>>;
  setCaregiverParam(watchId: WatchId, key: string, value: number): Promise<void>;
  snapshot(watchId: WatchId): Promise<WatchSnapshot>;
  watch$(watchId: WatchId, fn: (s: WatchSnapshot) => void): () => void;
  handoff(watchId: WatchId, periodStart?: Instant): Promise<HandoffSummary>;
  confirmHandoff(h: HandoffSummary): Promise<LogResult<VigilEvent>>;
  exportBundle(watchIds: readonly WatchId[]): Promise<Bundle>;
  importBundle(text: string): Promise<ImportReport>;
  lastReceivedFrom(watchId: WatchId): Promise<ReadonlyArray<{ caregiver: string; at: Instant }>>;
  deleteAllData(): Promise<void>;
  startDemo(scenarioId: string, at?: string): Promise<DemoSession>;
}

const CAREGIVER_META = "caregiver";

const fail = (error: LogError): { ok: false; error: LogError } => ({ ok: false, error });

/**
 * Log path (SK-14): createWatch, log, undo, watches, deleteAllData.
 * Every other method still throws `not implemented: <name>` until its task lands.
 */
export function createVigil(_deps: {
  config: AppConfig;
  store: EventStore;
  clock: Clock;
  ids: IdSource;
}): Promise<Vigil> {
  const { config, store, clock, ids } = _deps;
  const caregiver = async (): Promise<string> => {
    const v = await store.getMeta<string>(CAREGIVER_META);
    return typeof v === "string" ? v : "";
  };
  const stamp = async (
    watchId: WatchId,
    type: string,
    occurredAt: Instant,
    data: VigilEvent["data"],
  ): Promise<VigilEvent> => ({
    id: ids.nextEventId(),
    watchId,
    type,
    occurredAt,
    recordedAt: clock.now(),
    tzOffsetMin: clock.tzOffsetMin(),
    caregiver: await caregiver(),
    data,
  });
  const persist = async (e: VigilEvent): Promise<LogResult<VigilEvent>> => {
    try {
      await store.append([e]);
      return { ok: true, value: e };
    } catch (err) {
      return fail({ code: "storage", message: err instanceof Error ? err.message : String(err) });
    }
  };
  const findEvent = async (id: EventId): Promise<VigilEvent | null> => {
    for (const w of await store.watches()) {
      const hit = (await store.eventsOf(w.id)).find((e) => e.id === id);
      if (hit !== undefined) return hit;
    }
    return null;
  };

  const vigil: Vigil = {
    config,
    clock,
    watches: () => store.watches(),
    createWatch: async (label) => {
      const w: Watch = { id: ids.nextWatchId(), label, createdAt: clock.now(), isDemo: false };
      await store.putWatch(w);
      return w;
    },
    log: async (e) => {
      if (e.type.startsWith("core.")) return fail({ code: "reserved_type" });
      const def = config.eventTypes.find((d) => d.type === e.type);
      if (def === undefined) return fail({ code: "unknown_type", type: e.type });
      if (!(await store.watches()).some((w) => w.id === e.watchId)) return fail({ code: "unknown_watch" });
      const now = clock.now();
      const occurredAt = e.occurredAt ?? now;
      if (!Number.isInteger(occurredAt)) return fail({ code: "invalid", field: "occurredAt", messageKey: "log.invalid.time" });
      const maxAllowed = asInstant(now + FUTURE_SKEW_MS);
      if (occurredAt > maxAllowed) return fail({ code: "future", maxAllowed });
      const valid = validateEvent(def, e.data);
      if (!valid.ok) return valid;
      return persist(await stamp(e.watchId, e.type, occurredAt, valid.value));
    },
    undo: async (id) => {
      const target = await findEvent(id);
      if (target === null) return fail({ code: "invalid", field: "id", messageKey: "log.undo.unknown" });
      if (target.type === "core.void") return fail({ code: "invalid", field: "id", messageKey: "log.undo.void" });
      const voided = (await store.eventsOf(target.watchId)).some(
        (e) => e.type === "core.void" && e.data[VOID_TARGET_FIELD] === id,
      );
      if (voided) return fail({ code: "invalid", field: "id", messageKey: "log.undo.already" });
      return persist(await stamp(target.watchId, "core.void", clock.now(), { [VOID_TARGET_FIELD]: id }));
    },
    deleteAllData: () => store.deleteAll(),
    logDose: () => notImplemented("logDose"),
    acknowledge: () => notImplemented("acknowledge"),
    savePlan: () => notImplemented("savePlan"),
    setCaregiverParam: () => notImplemented("setCaregiverParam"),
    snapshot: () => notImplemented("snapshot"),
    watch$: () => notImplemented("watch$"),
    handoff: () => notImplemented("handoff"),
    confirmHandoff: () => notImplemented("confirmHandoff"),
    exportBundle: () => notImplemented("exportBundle"),
    importBundle: () => notImplemented("importBundle"),
    lastReceivedFrom: () => notImplemented("lastReceivedFrom"),
    startDemo: () => notImplemented("startDemo"),
  };
  return Promise.resolve(vigil);
}
