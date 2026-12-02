import { notImplemented } from "../internal.js";
import type { Bundle } from "../bundle/bundle.js";
import type { DemoSession } from "../demo/scenario.js";
import type { MedicinePlan, MedicinePlanData } from "../dose/guard.js";
import type { HandoffSummary } from "../handoff/summary.js";
import type { LogResult, NewEvent } from "../log/eventLog.js";
import type { IdSource } from "../model/ids.js";
import type { EventId, Instant, VigilEvent, Watch, WatchId } from "../model/types.js";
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

export function createVigil(_deps: {
  config: AppConfig;
  store: EventStore;
  clock: Clock;
  ids: IdSource;
}): Promise<Vigil> {
  return notImplemented("createVigil");
}
