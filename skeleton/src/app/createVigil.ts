import { FUTURE_SKEW_MS, REFRESH_TICK_MS } from "../constants.js";
import { ACK_ALERT_FIELD, notImplemented, VOID_TARGET_FIELD } from "../internal.js";
import { decodeBundle, exportBundle as exportBundleFn, planImport, type Bundle } from "../bundle/bundle.js";
import { withCore } from "../i18n/core.js";
import { makeTranslator } from "../i18n/catalog.js";
import { mergeLogs } from "../log/merge.js";
import { makeFormatter } from "../time/format.js";
import type { DemoSession } from "../demo/scenario.js";
import { checkDose, plansOf, type MedicinePlan, type MedicinePlanData } from "../dose/guard.js";
import { buildHandoff, type HandoffSummary } from "../handoff/summary.js";
import { effectiveEvents, validateEvent, type LogError, type LogResult, type NewEvent } from "../log/eventLog.js";
import type { IdSource } from "../model/ids.js";
import { asInstant, type EventId, type Instant, type VigilEvent, type Watch, type WatchId } from "../model/types.js";
import { evaluate, loadRules, type Alert, type CaregiverParams, type EvalResult, type LoadedRules } from "../rules/types.js";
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

/** Open and acknowledged alerts of one watch (one person being watched). */
export interface SubjectAlerts {
  readonly watch: Watch;
  readonly alerts: readonly Alert[];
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
  /** Changes the label of a watch. Resolves to false when the watch is unknown or the label is empty. */
  renameWatch(watchId: WatchId, label: string): Promise<boolean>;
  /** Removes a watch with its events and settings. Cannot be undone. */
  deleteWatch(watchId: WatchId): Promise<void>;
  /** Open and acknowledged alerts of every watch, in creation order. */
  alertsAll(): Promise<readonly SubjectAlerts[]>;
  alertsAll$(fn: (s: readonly SubjectAlerts[]) => void): () => void;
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
const PARAMS_META = "params:";
const RECEIVED_META = "received:";
type ReceivedList = Array<{ caregiver: string; at: number }>;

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

  /** shortcut: a rule that fails loadRules is dropped here, not reported in the UI; the build-time citation check is the gate. */
  let rules: LoadedRules | null = null;
  const getRules = (): LoadedRules => {
    if (rules !== null) return rules;
    const specs = config.rules;
    const keys = new Set(Object.keys(config.catalogs[config.defaultLang]));
    const first = loadRules(specs, { catalogKeys: keys });
    if (first.ok) return (rules = first.rules);
    const bad = new Set(first.errors.map((e) => e.ruleId));
    const second = loadRules(specs.filter((s) => !bad.has(s.id)), { catalogKeys: keys });
    return (rules = second.ok ? second.rules : { _brand: "LoadedRules", all: [] });
  };
  const received = async (watchId: WatchId): Promise<ReadonlyArray<{ caregiver: string; at: Instant }>> =>
    ((await store.getMeta<ReceivedList>(RECEIVED_META + watchId)) ?? []).map((c) => ({ caregiver: c.caregiver, at: asInstant(c.at) }));
  const snapshot = async (watchId: WatchId): Promise<WatchSnapshot> => {
    const watch = (await store.watches()).find((w) => w.id === watchId);
    if (watch === undefined) throw new Error("unknown watch");
    const events = await store.eventsOf(watchId);
    const now = clock.now();
    const caregiverParams: CaregiverParams = (await store.getMeta<{ [k: string]: number }>(PARAMS_META + watchId)) ?? {};
    return {
      watch,
      now,
      events: effectiveEvents(events),
      eval: evaluate({ rules: getRules(), events, watchId, now, caregiverParams }),
      plans: plansOf(events),
      lastReceived: await received(watchId),
    };
  };

  const alertsAll = async (): Promise<readonly SubjectAlerts[]> => {
    const all = [...(await store.watches())].sort((a, b) => a.createdAt - b.createdAt || (a.id < b.id ? -1 : 1));
    return Promise.all(
      all.map(async (watch) => ({ watch, alerts: (await snapshot(watch.id)).eval.alerts.filter((a) => a.state !== "resolved") })),
    );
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
    renameWatch: async (watchId, label) => {
      const w = (await store.watches()).find((x) => x.id === watchId);
      const name = label.trim();
      if (w === undefined || name === "") return false;
      await store.putWatch({ ...w, label: name });
      return true;
    },
    deleteWatch: (watchId) => store.deleteWatch(watchId),
    alertsAll,
    alertsAll$: (fn) => {
      let live = true;
      let seq = 0;
      const push = (): void => {
        const mine = ++seq;
        void alertsAll().then(
          (s) => {
            if (live && mine === seq) fn(s);
          },
          () => undefined,
        );
      };
      const unsub = store.subscribe(push);
      const timer = setInterval(push, REFRESH_TICK_MS);
      push();
      return () => {
        live = false;
        unsub();
        clearInterval(timer);
      };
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
    logDose: async (d) => {
      const events = await store.eventsOf(d.watchId);
      const plan = plansOf(events).find((p) => p.planId === d.planId);
      if (plan === undefined || plan.archived) return fail({ code: "invalid", field: "planId", messageKey: "dose.invalid.plan" });
      const now = clock.now();
      const occurredAt = d.occurredAt ?? now;
      if (!Number.isInteger(occurredAt)) return fail({ code: "invalid", field: "occurredAt", messageKey: "log.invalid.time" });
      const maxAllowed = asInstant(now + FUTURE_SKEW_MS);
      if (occurredAt > maxAllowed) return fail({ code: "future", maxAllowed });
      const check = checkDose({ plan, events, proposedAt: occurredAt });
      const reason = d.override?.reason.trim() ?? "";
      if (!check.allowed && d.override === undefined) return fail({ code: "dose_blocked", check });
      if (d.override !== undefined && reason === "") return fail({ code: "invalid", field: "override", messageKey: "dose.invalid.reason" });
      const data = d.override === undefined ? { planId: d.planId } : { planId: d.planId, override: { reason } };
      return persist(await stamp(d.watchId, "core.dose", occurredAt, data));
    },
    acknowledge: async (watchId, alertId) => {
      const s = await snapshot(watchId);
      if (!s.eval.alerts.some((a) => a.id === alertId)) return fail({ code: "invalid", field: "alertId", messageKey: "core.ack.unknown" });
      return persist(await stamp(watchId, "core.ack", clock.now(), { [ACK_ALERT_FIELD]: alertId }));
    },
    savePlan: async (watchId, p) => {
      if (!(await store.watches()).some((w) => w.id === watchId)) return fail({ code: "unknown_watch" });
      const isCount = (v: number): boolean => Number.isInteger(v) && v >= 1;
      if (p.name.trim() === "") return fail({ code: "invalid", field: "name", messageKey: "plan.invalid.name" });
      if (!isCount(p.minGapMin)) return fail({ code: "invalid", field: "minGapMin", messageKey: "plan.invalid.gap" });
      if (!isCount(p.maxPer24h)) return fail({ code: "invalid", field: "maxPer24h", messageKey: "plan.invalid.max" });
      const data = {
        planId: p.planId ?? String(ids.nextEventId()),
        name: p.name.trim(),
        minGapMin: p.minGapMin,
        maxPer24h: p.maxPer24h,
        ...(p.archived === true ? { archived: true } : {}),
      };
      return persist(await stamp(watchId, "core.plan", clock.now(), data));
    },
    setCaregiverParam: async (watchId, key, value) => {
      const def = config.caregiverParams.find((c) => c.key === key);
      if (def === undefined || !Number.isFinite(value) || value < def.min || value > def.max) {
        throw new Error(`invalid caregiver parameter: ${key}`);
      }
      const cur = (await store.getMeta<{ [k: string]: number }>(PARAMS_META + watchId)) ?? {};
      await store.setMeta(PARAMS_META + watchId, { ...cur, [key]: value });
    },
    snapshot: (watchId) => snapshot(watchId),
    watch$: (watchId, fn) => {
      let live = true;
      let seq = 0;
      const push = (): void => {
        const mine = ++seq;
        void snapshot(watchId).then(
          (s) => {
            if (live && mine === seq) fn(s);
          },
          () => undefined,
        );
      };
      const unsub = store.subscribe(push);
      const timer = setInterval(push, REFRESH_TICK_MS);
      push();
      return () => {
        live = false;
        unsub();
        clearInterval(timer);
      };
    },
    handoff: async (watchId, periodStart) => {
      const watch = (await store.watches()).find((w) => w.id === watchId);
      if (watch === undefined) throw new Error("unknown watch");
      const events = await store.eventsOf(watchId);
      const params = (await store.getMeta<{ [k: string]: number }>(PARAMS_META + watchId)) ?? {};
      const now = clock.now();
      const hasHandoff = events.some((e) => e.type === "core.handoff");
      const start = periodStart ?? (hasHandoff ? undefined : watch.createdAt);
      const s0 = buildHandoff({
        rules: getRules(),
        events,
        watchId,
        now,
        caregiverParams: params,
        ...(start === undefined ? {} : { periodStart: start }),
      });
      // With several subjects, every other subject's open alerts ride along so none is dropped at handover.
      const others =
        config.shell?.subjects === true
          ? (await alertsAll())
              .filter((x) => x.watch.id !== watchId && x.alerts.length > 0)
              .map((x) => ({ watchId: x.watch.id, label: x.watch.label, alerts: x.alerts }))
          : [];
      const s = others.length > 0 ? { ...s0, others } : s0;
      if (config.handoffExtras === undefined) return s;
      try {
        const tr = makeTranslator(config.defaultLang, withCore(config.catalogs), () => undefined);
        const fmt = makeFormatter(config.defaultLang, "western", tr);
        const lines = config.handoffExtras({
          events: effectiveEvents(events),
          periodStart: s.periodStart,
          periodEnd: s.periodEnd,
          t: now,
          fmt,
          tr,
        });
        return { ...s, extraLines: [...lines] };
      } catch {
        return s;
      }
    },
    confirmHandoff: async (h) =>
      persist(await stamp(h.watchId, "core.handoff", clock.now(), { periodStart: h.periodStart, periodEnd: h.periodEnd })),
    exportBundle: async (watchIds) => {
      const all = await store.watches();
      const watches = await Promise.all(
        all.filter((w) => watchIds.includes(w.id)).map(async (watch) => ({ watch, events: await store.eventsOf(watch.id) })),
      );
      return exportBundleFn({ app: config.appId, watches, exporter: await caregiver(), now: clock.now() });
    },
    importBundle: async (text) => {
      const fail2 = (code: NonNullable<ImportReport["error"]>["code"], detail: string): ImportReport => ({
        ok: false,
        added: 0,
        perWatch: [],
        error: { code, detail },
      });
      const r = await decodeBundle(text);
      if (!r.ok) return fail2(r.code, r.detail);
      const { bundle } = r;
      if (bundle.app !== config.appId) return fail2("wrong_app", bundle.app);
      const local = await Promise.all(
        bundle.watches.map(async (w) => ({ watchId: w.watch.id, events: await store.eventsOf(w.watch.id) })),
      );
      // Same id with different content would make the append throw; refuse before anything is written.
      for (const w of bundle.watches) {
        const mine = local.find((l) => l.watchId === w.watch.id)?.events ?? [];
        if (mergeLogs(mine, w.events).conflicts.length > 0) return fail2("integrity", "event id reused with different content");
      }
      const plan = planImport(local, bundle);
      const me = await caregiver();
      try {
        await store.append(plan.perWatch.flatMap((p) => p.added));
        const known = new Set((await store.watches()).map((w) => w.id));
        for (const w of bundle.watches) if (!known.has(w.watch.id)) await store.putWatch(w.watch);
        for (const p of plan.perWatch) {
          const key = RECEIVED_META + p.watchId;
          const cur = (await store.getMeta<ReceivedList>(key)) ?? [];
          const best = new Map(cur.map((c) => [c.caregiver, c.at]));
          for (const e of p.added) {
            if (e.caregiver === me) continue;
            best.set(e.caregiver, Math.max(best.get(e.caregiver) ?? e.recordedAt, e.recordedAt));
          }
          if (p.added.length > 0) await store.setMeta(key, [...best].map(([c, at]) => ({ caregiver: c, at })));
        }
      } catch (err) {
        return fail2("malformed", err instanceof Error ? err.message : String(err));
      }
      const perWatch = plan.perWatch.map((p) => ({ watchId: p.watchId, added: p.added.length }));
      return { ok: true, added: perWatch.reduce((n, p) => n + p.added, 0), perWatch };
    },
    lastReceivedFrom: async (watchId) => received(watchId),
    startDemo: () => notImplemented("startDemo"),
  };
  return Promise.resolve(vigil);
}
