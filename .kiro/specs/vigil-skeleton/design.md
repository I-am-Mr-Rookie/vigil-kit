# Design: Vigil_Core (`/skeleton`)

Status: G1 draft by the spec steward, 2026-12-03. The interface contract in section 3 is the critical path. App stewards write against it. After G2 it is frozen; changes need conductor approval and one merge that updates both apps.

Requirement ids (R1..R15) refer to `requirements.md` in this folder.

## 1. Stack decisions

| Concern | Choice | Why |
|---|---|---|
| Language | TypeScript 5.x, `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noImplicitOverride`. No `any`, no `@ts-ignore`, no `as unknown as`. ESLint bans them in `/skeleton`. | Tech steering: strict types, no escape hatches. |
| Build | Vite 6 (ES modules, one entry per app) | Small, standard, tree-shakes well. |
| UI | Preact 10 (about 4 KB gz) with TSX | The ≤200 KB gz JS cap per app, and mid-range phones. React costs 40 KB for nothing we need. |
| State | Plain functions plus a tiny `subscribe` store in core. No state library. | Core is pure. UI only subscribes. |
| Unit and property tests | Vitest + fast-check | Shrinking, seeds, replay. |
| End to end, a11y | Playwright (Chromium and WebKit) + `@axe-core/playwright` | Real browser engine, offline mode, request log. Owned by the Guardrails lane. |
| Offline | Hand-rolled service worker (about 60 lines) with a build-time precache manifest from a small Vite plugin in `skeleton/pwa`. No Workbox. | Deterministic, auditable, zero runtime deps. Update flow: new SW installs, takes over on next launch or on user tap. |
| Storage | IndexedDB, hand-rolled wrapper (about 120 lines). No idb library. | One object store per concern. Atomic transactions give R1.1 and R1.7. |
| Hash | WebCrypto SHA-256 for the Bundle integrity check. A pure-TS fallback is used in Node tests that lack `crypto.subtle`. | No dependency. |
| QR (P1, R7.4) | Decide at task SK-31. Candidates: `qrcode-generator` (MIT) to draw, `BarcodeDetector` where present, else `jsqr` (Apache-2.0) to read. Lazy-loaded chunk. | Keeps first-load JS small. File transfer (P0) works without it. |
| Package layout | npm workspaces: `skeleton`, `apps/*`, `tools`. Node pinned in `.nvmrc` and `engines`. Lockfile committed. | Tech steering: reproducible. |
| Runtime deps (whole repo) | `preact` only (plus P1 QR libraries). Everything else is a dev dependency. | Minimal, OSI licensed. Recorded in `docs/THIRD-PARTY.md`. |

The skeleton's package name is `@vigil/core`. Apps import only from these entry points:

| Entry | Content | Loaded |
|---|---|---|
| `@vigil/core` | Pure core: model, log, rules, dose guard, handoff, bundle, storage, i18n, demo. No DOM. | always |
| `@vigil/core/ui` | Preact primitives and theme tokens. | always |
| `@vigil/core/pwa` | Vite plugin and service worker source. Build time only. | build only |
| `@vigil/core/testing` | fast-check arbitraries, reference model, fake clock, in-memory store. Dev only. | tests only |

## 2. Module layout

```
skeleton/
  src/
    constants.ts            the only file allowed to hold numeric constants (see 7)
    time/clock.ts           Clock, SystemClock, FakeClock
    time/format.ts          relative and absolute time, digit styles
    model/types.ts          Event, Watch, Instant, ids (section 3.1)
    model/ids.ts            IdSource
    log/eventLog.ts         validate, append, void, order
    log/merge.ts            mergeLogs (CRDT-style set union)
    log/project.ts          effective events, projections
    rules/types.ts          RuleSpec, Citation, Episode
    rules/load.ts           loadRules: citation check, disable, param binding
    rules/kinds/*.ts        one file per rule kind: episodes()
    rules/engine.ts         evaluate(): episodes -> Alert[]
    dose/guard.ts           checkDose, doseViolations, nextAllowed
    handoff/summary.ts      buildHandoff, renderHandoffText
    bundle/bundle.ts        exportBundle, importBundle
    bundle/hash.ts          sha256Hex
    storage/store.ts        EventStore interface
    storage/idb.ts          IndexedDB implementation, migrations
    storage/memory.ts       in-memory implementation
    i18n/catalog.ts         Catalog, t(), review status
    demo/scenario.ts        Scenario, DemoSession
    app/createVigil.ts      the facade apps use (section 3.9)
    app/appConfig.ts        AppConfig (section 3.10)
    index.ts                public exports only
  ui/                       Preact primitives (section 3.11)
  pwa/                      vite plugin, sw.ts
  testing/                  arbitraries, reference model, fakes
  test/                     unit and property tests (section 6)
  scripts/                  skeleton checks call into tools/checks
tools/checks/               vocab and number check, citation check, copy lint (outside /skeleton on purpose, because the forbidden word list is itself vocabulary)
```

Dependency direction: `model` ← `log` ← `rules`, `dose` ← `handoff` ← `bundle` ← `app`. `storage` depends only on `model`. `ui` depends on `app` types and never on storage internals. No cycles (checked by `madge` in CI, dev only).

## 3. Public interface contract

All code below is TypeScript and is the contract. Names and shapes are frozen at G2. Comments marked `APP` say what an app supplies.

### 3.1 Model

```ts
/** Milliseconds since Unix epoch, UTC. Integer. */
export type Instant = number & { readonly __brand: "Instant" };
export type Duration = number & { readonly __brand: "Duration" }; // ms, integer >= 0
export type WatchId = string & { readonly __brand: "WatchId" };
export type EventId = string & { readonly __brand: "EventId" };

export interface Watch {
  readonly id: WatchId;
  readonly label: string;          // free text typed once, e.g. a name or nickname
  readonly createdAt: Instant;
  readonly isDemo: boolean;
}

/** Immutable. Stored exactly as recorded (R1.2). */
export interface VigilEvent {
  readonly id: EventId;            // unique across devices (see IdSource)
  readonly watchId: WatchId;
  readonly type: string;           // APP types, or a reserved "core." type
  readonly occurredAt: Instant;    // when it happened (caregiver may backdate)
  readonly recordedAt: Instant;    // when it was entered; from Clock
  readonly tzOffsetMin: number;    // recording device offset from UTC, minutes (R9.1)
  readonly caregiver: string;      // device label, e.g. "Ma"
  readonly data: EventData;        // validated by the app's EventTypeDef
}
export type EventData = { readonly [key: string]: JsonValue };
export type JsonValue =
  | string | number | boolean | null
  | readonly JsonValue[] | { readonly [k: string]: JsonValue };

/** Reserved core event types. Apps never define types that start with "core.". */
export type CoreEventType =
  | "core.void"      // data: { voids: EventId, reason?: string }
  | "core.ack"       // data: { alertId: string }
  | "core.handoff"   // data: { periodStart: Instant, periodEnd: Instant }
  | "core.plan"      // data: MedicinePlanData (section 3.6)
  | "core.dose";     // data: { planId: string, override?: { reason: string } }

/** Total order used everywhere: occurredAt, then recordedAt, then id (string compare). */
export function compareEvents(a: VigilEvent, b: VigilEvent): number;
```

Time is always an integer in epoch milliseconds. Display time zone never enters a computation (P-SK-9).

### 3.2 Clock and ids

```ts
export interface Clock {
  now(): Instant;
  tzOffsetMin(): number;           // offset for `now()` on this device
}
export const SystemClock: Clock;
export class FakeClock implements Clock {
  constructor(start: Instant, tzOffsetMin?: number);
  advance(by: Duration): void;
  set(to: Instant): void;
  setTzOffsetMin(m: number): void;
  now(): Instant; tzOffsetMin(): number;
}

/** Deterministic in tests. In production: deviceId + monotonic counter + clock. */
export interface IdSource { nextEventId(): EventId; nextWatchId(): WatchId; }
export function deviceIdSource(deviceId: string, clock: Clock, counter: CounterStore): IdSource;
export function seededIdSource(seed: string): IdSource;
```

`Date.now()`, `new Date()` with no argument, and `Math.random` are banned in `/skeleton/src` by ESLint (`no-restricted-globals` and `no-restricted-properties`). The `SystemClock` file is the single exempt line, with a comment.

### 3.3 Event log

```ts
export interface EventTypeDef {
  readonly type: string;                     // e.g. an app event type id
  readonly labelKey: string;                 // i18n key
  readonly iconId: string;                   // APP icon id, resolved by APP theme
  readonly fields: readonly FieldDef[];      // drives validation and quick-entry sheets
  readonly quickLog: boolean;                // true: one tap logs it with no sheet (R11.1)
  readonly singleton?: boolean;              // APP hint for UI only
}
export type FieldDef =
  | { name: string; kind: "choice"; options: readonly string[]; labelKey: string; required: boolean }
  | { name: string; kind: "count";  min: number; max: number;   labelKey: string; required: boolean }
  | { name: string; kind: "value";  min: number; max: number; unitKey: string; labelKey: string; required: boolean }
  | { name: string; kind: "flag";   labelKey: string }
  | { name: string; kind: "checklist"; itemIds: readonly string[]; labelKey: string };
  // No free-text field kind exists (design-language: logging needs no typing).
  // Free text is only allowed in core: Watch.label, caregiver label, plan name, override reason, void reason.

export type LogResult<T> =
  | { ok: true; value: T }
  | { ok: false; error: LogError };
export type LogError =
  | { code: "future"; maxAllowed: Instant }                 // R1.4
  | { code: "invalid"; field: string; messageKey: string }  // R1.6
  | { code: "unknown_type"; type: string }
  | { code: "unknown_watch" }
  | { code: "reserved_type" }
  | { code: "dose_blocked"; check: DoseCheck }              // R5.3
  | { code: "storage"; message: string };

export interface NewEvent {
  readonly watchId: WatchId;
  readonly type: string;
  readonly occurredAt?: Instant;       // default: clock.now()
  readonly data: EventData;
}

/** Pure functions over arrays. The facade (3.9) applies them to storage. */
export function effectiveEvents(all: readonly VigilEvent[]): readonly VigilEvent[];
   // sorted by compareEvents, with voided events and "core.void" events removed (R2.2).
   // A void of an unknown id is kept pending: it takes effect if the target arrives later (merge).
   // A void whose target is itself a void is ignored. Voiding is idempotent.
export function validateEvent(def: EventTypeDef, data: EventData): LogResult<EventData>;
```

### 3.4 Rules, citations, alerts

```ts
export interface Citation {
  readonly sourceId: string;        // id in docs/clinical source registry
  readonly sourceName: string;
  readonly locator: string;         // page or section
  readonly quote: string;           // verbatim
  readonly quoteLang: "en" | "bn";
  readonly derivation: string;      // how the quote gives the number
  readonly accessed: string;        // ISO date YYYY-MM-DD
  readonly url: string;
  readonly verified: boolean;       // verification record exists; the citation check fails the build if false for a shipped rule
}

export type Severity = "info" | "due" | "urgent";

/** Selects which events feed a rule. */
export interface EventSelector {
  readonly type: string;
  readonly where?: ReadonlyArray<{ field: string; equals: JsonValue }>;
}

/** A value an app rule needs, from the rule file or from the caregiver. */
export type Param<T> =
  | { readonly kind: "fixed"; readonly value: T }              // cited, lives in app data
  | { readonly kind: "caregiver"; readonly key: string };      // R3.4: no default exists

interface RuleBase {
  readonly id: string;                 // unique, stable; part of Alert ids
  readonly enabled: boolean;           // R3.6
  readonly severity: Severity;
  readonly messageKey: string;         // i18n key, plain language
  readonly citation: Citation;         // required (R3.2)
}

export type RuleSpec = RuleBase & (
  | { kind: "elapsed";  event: EventSelector; after: Param<Duration> }
      // fires `after` past each qualifying event unless a later qualifying event exists.
  | { kind: "interval"; event: EventSelector; minGap: Param<Duration> }
      // fires for each qualifying event that follows the previous one by less than minGap.
  | { kind: "count";    event: EventSelector; window: Duration; op: "gte" | "lte"; n: number }
      // rolling window ending at now; episode while the comparison holds.
  | { kind: "threshold"; event: EventSelector; field: string; op: "gte" | "lte" | "eq"; value: number }
      // fires for the latest qualifying event whose recorded value meets the test.
  | { kind: "checklist"; event: EventSelector; itemIds: readonly string[]; op: "any" | "all" }
      // fires for the latest qualifying event whose checklist answers meet the test.
  | { kind: "phase";    anchor: EventSelector;
      phases: ReadonlyArray<{ id: string; from: Duration; to: Duration | null; alertSeverity?: Severity }> }
      // yields a PhaseState; an Alert only for phases that set alertSeverity (open while inside the phase).
);

export interface CaregiverParams { readonly [key: string]: number | undefined }

export type RuleLoadError =
  | { code: "missing_citation_field"; ruleId: string; field: keyof Citation }
  | { code: "unverified_citation"; ruleId: string }
  | { code: "duplicate_id"; ruleId: string }
  | { code: "unknown_kind"; ruleId: string }
  | { code: "unknown_message_key"; ruleId: string; key: string };

export function loadRules(
  specs: readonly RuleSpec[],
  ctx: { catalogKeys: ReadonlySet<string>; allowUnverified?: false }
): { ok: true; rules: LoadedRules } | { ok: false; errors: readonly RuleLoadError[] };
export interface LoadedRules { readonly _brand: "LoadedRules"; readonly all: readonly RuleSpec[]; }
  // Disabled rules are kept in `all` and skipped by evaluate().

export type AlertState = "open" | "acknowledged" | "resolved";

export interface Alert {
  readonly id: string;               // `${ruleId}|${watchId}|${episodeKey}`, deterministic
  readonly ruleId: string;
  readonly watchId: WatchId;
  readonly severity: Severity;
  readonly messageKey: string;
  readonly citation: Citation;       // required by type, so every alert is explainable (R4.1, R4.6)
  readonly state: AlertState;
  readonly firedAt: Instant;         // when the condition became true (may be before now)
  readonly resolvedAt: Instant | null;
  readonly acknowledgedBy: string | null;
  readonly acknowledgedAt: Instant | null;
  readonly cause: readonly EventId[]; // events that feed the alert; shown in "Why"
}

/** Pure. Same inputs, same output (P-SK-4). Order: severity desc, firedAt desc, id. */
export function evaluate(input: {
  rules: LoadedRules;
  events: readonly VigilEvent[];          // raw log of ONE watch (voids included)
  watchId: WatchId;
  now: Instant;
  caregiverParams: CaregiverParams;       // missing key => the rule is "needs input", never evaluated
}): EvalResult;

export interface EvalResult {
  readonly alerts: readonly Alert[];             // open + acknowledged + resolved history
  readonly phases: readonly PhaseState[];
  readonly needsInput: readonly { ruleId: string; key: string }[];  // R3.4
}
export interface PhaseState {
  readonly ruleId: string; readonly phaseId: string | null; // null before the first phase
  readonly anchorEventId: EventId | null; readonly sinceAnchor: Duration | null;
  readonly phaseStartedAt: Instant | null; readonly phaseEndsAt: Instant | null;
}
```

Episode semantics (closed form, so the reference model can restate them simply):

- `elapsed`: for qualifying events e1..en sorted, episode i has `firedAt = ei.occurredAt + after`, `resolvedAt = e(i+1).occurredAt` (or null). An episode exists at `now` iff `firedAt <= now` and, when resolved, `resolvedAt > firedAt`. State is resolved when `resolvedAt <= now`.
- `interval`: for each ei (i ≥ 2) with `ei.occurredAt - e(i-1).occurredAt < minGap`: episode with `firedAt = ei.occurredAt`, key = ei.id. It stays "open" until acknowledged, never auto-resolves, but resolves if either event is voided.
- `count`: episode for the contiguous time span where `count(events in (t - window, t]) op n` holds. Only the span containing `now` is open; earlier spans are resolved. Boundaries are computed at event times and event times + window.
- `threshold` and `checklist`: episode keyed by the qualifying event; resolved when a later event of the same selector no longer meets the test, or when voided.

Acknowledgement is derived from `core.ack` events, so it syncs between phones and is part of the log. `acknowledgedBy` is the `caregiver` of the earliest non-voided ack for that alert id. An ack of a resolved alert is allowed and ignored.

### 3.5 Projections

```ts
export interface Projection {
  lastOf(sel: EventSelector): VigilEvent | null;
  countIn(sel: EventSelector, window: Duration): number;       // events in (now - window, now]
  sinceLast(sel: EventSelector): Duration | null;
  sumField(sel: EventSelector, field: string, window: Duration): number;
}
export function projectionAt(effective: readonly VigilEvent[], now: Instant): Projection;
```

Events with `occurredAt > now` (within the 5-minute skew allowance) are treated as occurring at `now` for projections only. This keeps "time since" non-negative. Stored data is unchanged.

### 3.6 Medicine plan and Dose_Guard

```ts
/** data of a "core.plan" event. The latest non-voided core.plan per planId (by compareEvents) wins. */
export interface MedicinePlanData {
  readonly planId: string;             // caregiver-chosen or generated id
  readonly name: string;               // free text, copied from the label
  readonly minGapMin: number;          // integer minutes >= 1, from the prescription/label
  readonly maxPer24h: number;          // integer >= 1, from the prescription/label
  readonly archived?: boolean;
}
export interface MedicinePlan {
  readonly planId: string; readonly name: string;
  readonly minGap: Duration; readonly maxPer24h: number; readonly archived: boolean;
}

export interface DoseCheck {
  readonly allowed: boolean;                  // false => blocked unless overridden
  readonly reasons: ReadonlyArray<"too_soon" | "max_in_24h">;
  readonly lastDose: VigilEvent | null;       // latest dose at or before proposedAt
  readonly nextAllowedAt: Instant | null;     // latest.occurredAt + minGap, or the window-full time if later
  readonly conflictingDoses: readonly VigilEvent[]; // doses within minGap of proposedAt, plus the window set
}

/** Pure. Counts doses from every caregiver and every merged bundle. */
export function checkDose(input: {
  plan: MedicinePlan;
  events: readonly VigilEvent[];     // raw log of one watch
  proposedAt: Instant;
}): DoseCheck;

/** Doses already in the log that break the plan without an override (after merges). */
export function doseViolations(plan: MedicinePlan, events: readonly VigilEvent[]): readonly DoseViolation[];
export interface DoseViolation { readonly dose: VigilEvent; readonly kind: "too_soon" | "max_in_24h"; readonly against: readonly EventId[]; }
export function plansOf(events: readonly VigilEvent[]): readonly MedicinePlan[];
```

Definition (this tightens R5.2, see the review log). Let D be the effective, non-voided `core.dose` events of the plan (all caregivers, all merged bundles), and `p` the proposed occurred-at time.

- `too_soon` iff some `d` in D has `|p - d.occurredAt| < minGap`. Checking both sides makes a backdated dose safe too.
- `max_in_24h` iff `count{ d in D : p - 24h < d.occurredAt <= p } >= maxPer24h`, or adding p makes any later 24 h window exceed the max (`count` over every window of 24 h containing p, including p, is greater than maxPer24h).
- `allowed = reasons is empty`. `nextAllowedAt` is the earliest instant `t >= p` where a dose would be allowed.

A dose that carries `override` is exempt from `doseViolations` but stays in D for all later checks. `doseViolations` raises an app-independent Alert (severity `urgent`, message key `core.dose.violation`, citation of kind "caregiver-entered" described in 3.4a below) so a merge that breaks a plan is visible (R5.6).

3.4a Dose alerts have no clinical source. `Citation` for a core-produced alert uses `sourceId: "caregiver-plan"`, `sourceName` from i18n, `quote` = the plan as entered ("from your prescription/label"), `verified: true`. This is the one non-clinical citation form and it is generated, never hand-written.

### 3.7 Handoff_Summary

```ts
export interface HandoffSummary {
  readonly watchId: WatchId;
  readonly asOf: Instant;
  readonly periodStart: Instant;                 // default: latest core.handoff periodEnd, else watch createdAt
  readonly periodEnd: Instant;                   // = asOf
  readonly lastByType: ReadonlyArray<{ type: string; event: VigilEvent }>;
  readonly counts: ReadonlyArray<{ type: string; count: number }>;
  readonly plans: ReadonlyArray<{ plan: MedicinePlan; lastDose: VigilEvent | null; nextAllowedAt: Instant | null }>;
  readonly overrides: readonly VigilEvent[];     // doses with override in the period
  readonly alerts: readonly Alert[];             // EVERY alert with state open or acknowledged, regardless of period (R6.2)
  readonly phases: readonly PhaseState[];
}
export function buildHandoff(input: {
  rules: LoadedRules; events: readonly VigilEvent[]; watchId: WatchId; now: Instant;
  caregiverParams: CaregiverParams; periodStart?: Instant;
}): HandoffSummary;

/** Plain text for copy and share. Uses the catalog; times in the display zone. */
export function renderHandoffText(s: HandoffSummary, fmt: Formatter, t: Translate, opts: { tzOffsetMin: number }): string;
```

### 3.8 Merge and Bundle

```ts
export function mergeLogs(a: readonly VigilEvent[], b: readonly VigilEvent[]): MergeResult;
export interface MergeResult {
  readonly events: readonly VigilEvent[];      // set union by id, sorted by compareEvents
  readonly added: number;                      // events in b not in a
  readonly conflicts: readonly EventId[];      // same id, different content: keep the one with the smaller canonical JSON, report both ids
}

export const BUNDLE_SCHEMA_VERSION: 1;
export interface Bundle {
  readonly schema: number;                     // BUNDLE_SCHEMA_VERSION
  readonly app: string;                        // AppConfig.appId; import refuses a different app
  readonly exportedAt: Instant;
  readonly exporter: string;                   // caregiver label
  readonly watches: ReadonlyArray<{ watch: Watch; events: readonly VigilEvent[] }>;
  readonly sha256: string;                     // hex of canonical JSON of everything above except this field
}
export function canonicalJson(v: JsonValue): string;        // sorted keys, no whitespace, integers only
export function exportBundle(input: { app: string; watches: ...; exporter: string; now: Instant }): Promise<Bundle>;
export function encodeBundle(b: Bundle): string;            // compact text for a file or QR chunks
export function decodeBundle(text: string): Promise<BundleResult>;
export type BundleResult =
  | { ok: true; bundle: Bundle }
  | { ok: false; code: "malformed" | "integrity" | "schema_unsupported" | "wrong_app"; detail: string };
export function planImport(local: ..., bundle: Bundle): ImportPlan;  // pure: what would be added, per watch
```

Import is applied by the facade inside one storage transaction. Failure changes nothing (R7.3).

### 3.9 Storage and the facade

```ts
export interface EventStore {
  watches(): Promise<readonly Watch[]>;
  putWatch(w: Watch): Promise<void>;
  eventsOf(w: WatchId): Promise<readonly VigilEvent[]>;
  /** Atomic. Resolves only after durable commit (R1.1). Ignores ids that already exist with identical content. */
  append(events: readonly VigilEvent[]): Promise<void>;
  deleteAll(): Promise<void>;                              // R8.5
  getMeta<T extends JsonValue>(key: string): Promise<T | null>;
  setMeta(key: string, v: JsonValue): Promise<void>;       // device id, caregiver label, settings, lastReceived
  subscribe(fn: () => void): () => void;                   // any change, including other tabs
  readonly schemaVersion: number;
}
export function openIdbStore(dbName: string, migrations: readonly Migration[]): Promise<EventStore>;
export function memoryStore(): EventStore;
export interface Migration { readonly to: number; run(tx: MigrationTx): void }
```

There is no `update` or `delete` of one event in the interface. Immutability is enforced by the type.

```ts
export interface Vigil {
  readonly config: AppConfig;
  readonly clock: Clock;                       // a demo session swaps this for a DemoClock
  watches(): Promise<readonly Watch[]>;
  createWatch(label: string): Promise<Watch>;
  log(e: NewEvent): Promise<LogResult<VigilEvent>>;            // validates, checks future skew, guards doses
  logDose(e: { watchId: WatchId; planId: string; occurredAt?: Instant; override?: { reason: string } }): Promise<LogResult<VigilEvent>>;
  undo(id: EventId): Promise<LogResult<VigilEvent>>;           // records core.void (R1.5)
  acknowledge(watchId: WatchId, alertId: string): Promise<LogResult<VigilEvent>>;
  savePlan(watchId: WatchId, p: Omit<MedicinePlanData, "planId"> & { planId?: string }): Promise<LogResult<VigilEvent>>;
  setCaregiverParam(watchId: WatchId, key: string, value: number): Promise<void>;
  snapshot(watchId: WatchId): Promise<WatchSnapshot>;          // one consistent read
  watch$(watchId: WatchId, fn: (s: WatchSnapshot) => void): () => void;  // refresh on change, every 30 s tick, within 1 s of a new event (R2.4)
  handoff(watchId: WatchId, periodStart?: Instant): Promise<HandoffSummary>;
  confirmHandoff(h: HandoffSummary): Promise<LogResult<VigilEvent>>;
  exportBundle(watchIds: readonly WatchId[]): Promise<Bundle>;
  importBundle(text: string): Promise<ImportReport>;
  lastReceivedFrom(watchId: WatchId): Promise<ReadonlyArray<{ caregiver: string; at: Instant }>>;
  deleteAllData(): Promise<void>;
  startDemo(scenarioId: string, at?: string): Promise<DemoSession>;
}
export interface WatchSnapshot {
  readonly watch: Watch; readonly now: Instant;
  readonly events: readonly VigilEvent[];      // effective, ordered
  readonly eval: EvalResult; readonly plans: readonly MedicinePlan[];
  readonly lastReceived: ReadonlyArray<{ caregiver: string; at: Instant }>;
}
export interface ImportReport {
  readonly ok: boolean; readonly added: number; readonly perWatch: ReadonlyArray<{ watchId: WatchId; added: number }>;
  readonly error?: { code: "malformed" | "integrity" | "schema_unsupported" | "wrong_app"; detail: string };
}
export function createVigil(deps: { config: AppConfig; store: EventStore; clock: Clock; ids: IdSource }): Promise<Vigil>;
```

`logDose` is the only way to create a `core.dose` event. `log()` returns `reserved_type` for any `core.` type. This makes the guard impossible to bypass from app code.

### 3.10 AppConfig: what an app supplies

```ts
export interface AppConfig {
  readonly appId: string;                         // "witching-hour" | "dengue-vigil"; used by Bundle and storage names
  readonly schemaVersion: number;                 // app data schema, with `migrations`
  readonly migrations: readonly Migration[];
  readonly eventTypes: readonly EventTypeDef[];
  readonly rules: readonly RuleSpec[];            // cited, in app data files that reference docs/clinical source ids
  readonly caregiverParams: ReadonlyArray<{ key: string; labelKey: string; unitKey: string; min: number; max: number; fromLabelKey: string }>;
  readonly catalogs: Readonly<Record<Lang, Catalog>>;
  readonly defaultLang: Lang;                     // "en" | "bn"
  readonly theme: ThemeTokens;                    // one per app; may have several named variants
  readonly themes?: Readonly<Record<string, ThemeTokens>>;
  readonly screens: ScreenRegistry;               // see 3.11
  readonly help: HelpConfig;                      // APP-owned escalation content, referenced by the persistent button
  readonly firstRun: FirstRunConfig;              // what it does / does not do / "If in doubt, seek care now."
  readonly scenarios: readonly Scenario[];        // demo scenarios
  readonly handoffLabels?: readonly string[];     // optional extra lines for handoff\n  readonly handoffExtras?: HandoffExtras;         // 3.14\n  readonly langs?: readonly Lang[];               // 3.14; default all
}

export type Lang = "en" | "bn";
export type ReviewStatus = "source-verbatim" | "reviewed" | "draft";
export interface CatalogEntry { readonly text: string; readonly status: ReviewStatus; readonly clinical?: boolean }
export type Catalog = Readonly<Record<string, CatalogEntry>>;
export type Translate = (key: string, params?: Readonly<Record<string, string | number>>) => string;
export function makeTranslator(lang: Lang, catalogs: Readonly<Record<Lang, Catalog>>, onMissing: (key: string) => void): Translate;
export function missingKeys(catalogs: Readonly<Record<Lang, Catalog>>): readonly { lang: Lang; key: string }[]; // test fails if non-empty (R12.5)
export function pendingReview(catalogs: Readonly<Record<Lang, Catalog>>, lang: Lang, keysShown: readonly string[]): boolean; // R12.3

export interface Formatter {
  relative(from: Instant, now: Instant): string;                       // "42 min ago", localized
  absolute(at: Instant, tzOffsetMin: number): string;
  duration(d: Duration): string;                                        // "2 h 05 min"
  number(n: number): string;                                            // digit style applied
}
export function makeFormatter(lang: Lang, digits: "native" | "western", t: Translate): Formatter;

export interface Scenario {
  readonly id: string; readonly titleKey: string;
  readonly startAt: string;                         // ISO instant in UTC; the demo clock starts here
  readonly events: ReadonlyArray<Omit<VigilEvent, "watchId" | "recordedAt" | "tzOffsetMin"> & { atOffsetMin: number }>;
  readonly caregiverParams: CaregiverParams;
  readonly moments: ReadonlyArray<{ id: string; labelKey: string; atOffsetMin: number }>; // scripted jump targets
  readonly steps: readonly Duration[];              // preset clock steps
}
export interface DemoSession {
  readonly watch: Watch;                            // isDemo: true, stored under a separate namespace
  readonly clock: FakeClock;
  advance(by: Duration): void; jumpTo(momentId: string): void; reset(): void; close(): void;
}
```

Demo link format: `#/demo/<scenarioId>?t=<momentId>|+<minutes>`. The router parses it (`parseDemoLink`), and `startDemo` applies it. Demo watches use an in-memory store, so closing leaves real data untouched (R14.4). Real watches never receive a `FakeClock` (R14.5): `createVigil` takes the real `SystemClock`, and `startDemo` builds a second `Vigil` over a `memoryStore`.

### 3.11 UI primitives (`@vigil/core/ui`)

All are Preact components. Props are data only; no component imports app copy.

| Component | Props (summary) | Requirement |
|---|---|---|
| `AppShell` | `vigil`, `config`, `watchId`, `children`, `helpSlot` | R11, R4.4 |
| `HelpButton` | `label`, `onPress`. Always rendered by `AppShell`, on every screen. | clinical-safety escalation |
| `Timer` | `since: Instant`, `now: Instant`, `label`, `shape?: "ring" \| "bar"`, `tone` | R11.1, 11.3 |
| `LogButton` | `def: EventTypeDef`, `onLog()`, size `"primary"` (≥56) or `"secondary"` (≥48) | R11.1 |
| `LogSheet` | `def`, `onSubmit(data)`, renders `FieldDef` choices and counters, no keyboard | R1.6 |
| `AlertBanner` | `alert`, `onAck`, `onWhy`. Urgent ones pinned by `AlertStack`. | R4 |
| `AlertStack` | `alerts`, pins urgent first, above everything | R4.4 |
| `WhyView` | `alert`, shows quote, source, locator, link, derivation, `quoteLang` | R4.5 |
| `UndoBar` | `event`, `onUndo`, 10 s countdown (reduced motion: text only) | R1.5 |
| `DoseSheet` | `plan`, `check: DoseCheck`, shows who/when/next allowed, override reason field | R5.3 to 5.4 |
| `PlanForm` | name, gap, max, label "from your prescription/label", no defaults | R5.1 |
| `HandoffView` | `summary`, copy, share, print buttons | R6 |
| `WatchSwitcher`, `Overview` (P1) | | R10 |
| `LanguageToggle`, `DigitStyleToggle`, `ReviewNotice` | | R12 |
| `Transfer` | export file, import file, QR send/receive (P1), last received list | R7 |
| `DemoBar` | step buttons, moment chips, reset, "Demo" label. Rendered only for demo sessions. | R14 |
| `FirstRun`, `About`, `DeleteAll` | content from `config.firstRun` | R8.5 |
| `WakeLockToggle` | uses Screen Wake Lock if present | R11.5 |

Theme tokens:

```ts
export interface ThemeTokens {
  readonly id: string;
  readonly color: { bg: string; surface: string; text: string; textDim: string; accent: string;
                    urgent: string; due: string; info: string; focus: string; border: string };
  readonly font: { body: string; display: string; numeric: string; scale: number };  // system or bundled files only, no remote fonts
  readonly radius: number; readonly spacing: number;
  readonly motion: { slow: number; reduced: boolean };   // reduced overrides to 0
  readonly glyphs: Readonly<Record<string, string>>;      // icon id to inline SVG path; app-owned
}
export function applyTheme(t: ThemeTokens, root: HTMLElement): void;   // sets CSS variables
export function contrastReport(t: ThemeTokens): ReadonlyArray<{ pair: string; ratio: number; pass: boolean }>; // WCAG 2.2 AA: 4.5 text, 3.0 large/UI
```

`contrastReport` is used by a unit test for every theme of every app. Severity is never color only: each of `info`, `due`, `urgent` has a fixed shape marker rendered by `AlertBanner` (circle, triangle, octagon) plus a text label from the catalog.

### 3.12 Screens

```ts
export interface ScreenRegistry {
  readonly home: (ctx: ScreenContext) => VNode;       // APP composes primitives and signature visuals
  readonly extraTabs?: ReadonlyArray<{ id: string; labelKey: string; render: (ctx: ScreenContext) => VNode }>;
  readonly signature: (ctx: ScreenContext) => VNode;  // ghost timer / critical watch
}
export interface ScreenContext {
  readonly vigil: Vigil; readonly snapshot: WatchSnapshot;
  readonly t: Translate; readonly fmt: Formatter; readonly lang: Lang;
}
```

The skeleton owns routing, shell, escalation button, first run, settings, handoff, transfer, demo bar. Apps own `home`, `signature`, and any extra tabs.

### 3.13 Boot helper

```ts
export function mountApp(config: AppConfig, root: HTMLElement): Promise<void>;
```

`mountApp` builds the store, the `Vigil`, the router, registers the service worker, applies the theme, and renders. An app's `main.ts` is three lines. This is what keeps the walking skeleton cheap: an empty `AppConfig` mounts.

### 3.14 App extension hooks (R16; accepted interface requests)

```ts
export type HandoffExtras = (input: {
  events: readonly VigilEvent[]; periodStart: Instant; periodEnd: Instant; t: Instant; fmt: Formatter; tr: Translate;
}) => readonly string[];                         // pure; lines sort after core lines, before notes; budget shared with core lines

export interface HelpConfig {
  readonly blocks: ReadonlyArray<{ titleKey: string; itemKeys: readonly string[]; citation?: Citation }>;
  readonly fixedLineKey: string;                 // e.g. "If in doubt, seek care now."
  readonly emergencyLabelKey: string;            // shown when no verified number exists
  readonly emergencyNumbers?: ReadonlyArray<{ labelKey: string; dial: string; citation: Citation }>; // only verified, official
  readonly tone?: "urgent" | "calm";
}
export interface FirstRunConfig {
  readonly doesKey: string; readonly doesNotKey: string; readonly fixedLineKey: string; readonly aboutKeys: readonly string[];
}
// FieldDef gains: | { name: string; kind: "date"; labelKey: string }   (Instant at local-day midnight)
// elapsed:   event: EventSelector | readonly EventSelector[]
// checklist: answers: "bool" | "tri" ("yes"|"no"|"unsure"); op: "any"|"all"; match?: readonly ("yes"|"unsure")[]
//            Alert.cause includes `itemIds` of the triggering items.
```

Rules: `handoffExtras` must not throw (errors are caught and the lines omitted, the core lines stay). Plan lines and open Alert lines are never dropped for budget. `AppShell` helpSlot sits above bottom navigation, minimum 56 x 56 px, and accepts a `tone` token. `quickLog` types log on one tap; the undo bar and backdate sheet open without an extra tap (confirms witching-hour SK-REQ-8). `plansOf` and `checkDose` are exported from `@vigil/core` (SK-REQ-5). The theme toggle shows when `themes` has more than one entry.

Declined (see requirements review log): core note type, `activeAfter`, banner-only phase Alerts, shared citation tool inside skeleton, timer markers, negative scenario offsets, per-entry quote links.
## 4. Behaviors that need a decision

| Topic | Decision |
|---|---|
| Event id | `${deviceId}-${base36 recordedAt}-${counter}`. `deviceId` is 8 random chars made once, from `crypto.getRandomValues`, stored in meta. Ids are unique across phones without coordination. |
| Future events | Rejected if `occurredAt > now + 5 min` (R1.4). Imported events skip this check, because the sender's clock may differ. |
| Tie order | `compareEvents`: occurredAt, recordedAt, id. Merge-order independent. |
| Void rules | A void applies to any event, from any caregiver. The void event keeps the voider's label. Voiding an ack reopens the alert. |
| Same id, different content | Cannot happen for honest devices. On conflict keep the smaller canonical JSON and report it. Keeps merge commutative. |
| Clock change | `recordedAt` comes from the Clock, but ordering for Projections uses `occurredAt` only. If the device clock jumps back, new events have earlier `recordedAt`, which only matters as a tie-break. |
| Time zone | Store `tzOffsetMin` per event. Format with the current device offset. Computation uses epoch ms only. |
| Alerts when closed | Alerts are computed when the app opens and on the 30 s tick. The About screen says so (R8.6). No push in v1. |
| Persistent storage | `navigator.storage.persist()` on first log. If denied or iOS Safari without install, show an export suggestion after each handoff. |
| Counts in `lastReceived` | Per watch, per caregiver label: max `recordedAt` of events whose caregiver differs from this device's label and that arrived via import. Stored in meta at import. |
| Update flow | New SW waits. The shell shows "Update ready". Tapping applies it. Data migrations run at store open and are atomic per version step. |

## 5. Vocabulary and number check (R13.1)

Lives in `tools/checks/vocab.mjs`, so the forbidden list is outside `/skeleton`. Run by `npm run check:skeleton` and by CI.

1. **Words.** Parse every `.ts` and `.tsx` file under `skeleton/src`, `skeleton/ui`, `skeleton/pwa`, `skeleton/testing`, and `skeleton/test` with the TypeScript compiler API. Collect identifiers, string literals, template text, and comments. Split into tokens on non-letters and camelCase boundaries, lower-case, and strip a trailing `s` or `es`. Fail on any token in `tools/checks/forbidden-words.json` (feed, diaper, nappy, dengue, platelet, vomit, urine, fever, plus: baby, infant, newborn, patient, hospital, breast, bottle, wet, dehydration, plasma, hematocrit, paracetamol, ibuprofen, temperature, bleeding, and the Bangla equivalents of the first group). Whole tokens only, so `feedback` passes and `feed` fails.
2. **Numbers.** Fail on any numeric literal in `skeleton/src`, `skeleton/ui`, and `skeleton/pwa` other than `-1, 0, 1, 2` and the named constants in `skeleton/src/constants.ts`. `constants.ts` holds only time units (`MS_PER_SECOND`, `MS_PER_MINUTE`, `MS_PER_HOUR`), the dose window (`DOSE_WINDOW_MS`, 24 h, a plan parameter's unit and not a clinical threshold), `FUTURE_SKEW_MS` (5 min), `UNDO_WINDOW_MS` (10 s), `REFRESH_TICK_MS` (30 s), `TOUCH_PRIMARY_PX` (56), `TOUCH_SECONDARY_PX` (48), `MAX_BUNDLE_QR_CHUNK`. Every constant has a comment saying why it is not clinical. The check prints the file and line of each hit. A tiny fixture directory proves the check fails on a planted word and a planted number (a test of the check, labeled as such).
3. **Imports.** `skeleton` may not import from `apps/`. Apps may import only `@vigil/core`, `@vigil/core/ui`, `@vigil/core/pwa`, and (tests) `@vigil/core/testing`. Enforced by an ESLint `no-restricted-imports` rule and by the check script.
4. **Tests under `skeleton/test`** use neutral generated event types such as `"t0".."t9"` and `"unit"` names. Apps get their realistic scenarios in their own folders.

## 6. Correctness properties

Each property has one test file under `skeleton/test/props/`. Default `numRuns` is 1,000 in `npm run test:full` and 50 in `npm run test:fast` (via `FC_RUNS`). A failure prints the seed and the shrunk counterexample, and the counterexample is copied into `skeleton/test/regressions/<property>.json` (P-SK-18).

Shared arbitraries live in `skeleton/testing/arb.ts`: `arbEvents(typeIds, maxN)`, `arbShuffleOf(events)`, `arbRuleSpec(kind)`, `arbPlan()`, `arbTimeline()`. Time values stay in a bounded range of about 60 days so shrinking is fast.

| Id | Property | Requirements | Test file |
|---|---|---|---|
| P-SK-1 | **Order independence.** For any events and any permutation or split-and-merge of them, `evaluate`, `projectionAt`, `buildHandoff` give equal output. | R15.1.1, R2.1, R7.2 | `order.prop.test.ts` |
| P-SK-2 | **Export/import round trip.** `decodeBundle(encodeBundle(exportBundle(x)))` gives a log equal to `x`. | R15.1.2, R7.1 | `bundle.prop.test.ts` |
| P-SK-3 | **Merge laws.** `mergeLogs` is commutative, associative, idempotent, and `added` equals the count of new ids. | R15.1.3, R7.2 | `merge.prop.test.ts` |
| P-SK-4 | **Determinism.** Same inputs give deeply equal output, across repeated calls and with a shuffled input array. No call reads a global clock (a spy on `Date` and `Math.random` stays untouched). | R2.1, R3.3, R9.3 | `determinism.prop.test.ts` |
| P-SK-5 | **Rule engine equals reference model.** For generated rule specs of every kind and generated logs, `evaluate` matches `testing/reference.ts` (a naive implementation using nested loops and recomputing from scratch at each probe time). Compared on alert id, state, firedAt, resolvedAt. | R3.1, R3.3, R4.1, R4.3 | `engine-vs-reference.prop.test.ts` |
| P-SK-6 | **Dose never early.** Build a history only through `logDose` without overrides, with any event order, any caregivers, and merges of two such histories passed through `doseViolations`. In an accepted-without-override history, every pair of doses of one plan is at least `minGap` apart, and every 24 h window has at most `maxPer24h` doses. If a merge breaks this, `doseViolations` is non-empty and the engine yields an urgent alert. | R5.2, R5.3, R5.6, R15.1.4 | `dose-never-early.prop.test.ts` |
| P-SK-7 | **Dose guard equals reference.** `checkDose` matches a brute-force check over all doses. `nextAllowedAt`, if shown, is itself allowed, and no earlier instant after `p` is allowed. | R5.2, R5.3 | `dose-reference.prop.test.ts` |
| P-SK-8 | **Handoff never drops an alert.** For any log and time, every alert from `evaluate` with state open or acknowledged appears in `buildHandoff(...).alerts` and in `renderHandoffText`. This includes alerts fired before `periodStart`. | R6.2, R15.1.5 | `handoff.prop.test.ts` |
| P-SK-9 | **Time-zone independence.** Changing every event's `tzOffsetMin` and the display offset changes no projection, alert, or handoff content other than formatted text. | R9.1, R9.4, R15.1.9 | `timezone.prop.test.ts` |
| P-SK-10 | **Void equals absent.** For any log and any subset of events voided, outputs equal outputs of the log with those events and their voids removed. A void that arrives before its target (merge order) gives the same result. | R2.2, R3.5, R15.1.6 | `void.prop.test.ts` |
| P-SK-11 | **Rolling count equals brute force.** `countIn` and the `count` rule match a brute-force loop at every probe time, including window edges (exclusive left, inclusive right). | R15.1.7, R3.1 | `count.prop.test.ts` |
| P-SK-12 | **Elapsed alerts persist.** For `elapsed` rules, if the alert is open at `t` and no qualifying event or void changes the inputs, it is open at every `t' >= t`. | R15.1.8, R4.1 | `elapsed-monotone.prop.test.ts` |
| P-SK-13 | **Immutability and persistence.** After any sequence of `log`, `undo`, `importBundle`, the stored events of earlier steps are byte-identical. Restarting the store (re-open from the same memory snapshot) gives the same log. Failed validation or failed import leaves the log unchanged. | R1.2, R1.6, R1.7, R7.3 | `store.prop.test.ts` |
| P-SK-14 | **Future-skew rule.** `log` rejects exactly when `occurredAt > now + 5 min`, and accepts any past time. Result ordering follows `occurredAt`. | R1.3, R1.4 | `log.prop.test.ts` |
| P-SK-15 | **Citation gate and no defaults.** `loadRules` rejects every rule that has any empty citation field or `verified: false`, naming the field. A rule with a `caregiver` param never evaluates without a value and reports `needsInput`. Rules with `enabled: false` never fire. | R3.2, R3.4, R3.6, R4.6 | `rules-load.prop.test.ts` |
| P-SK-16 | **Alerts only from rules.** Every alert in `evaluate` has a `ruleId` from the loaded set (core-generated dose alerts are produced by the reserved `core.dose.violation` rule). Every alert carries a complete citation. | R4.6, R4.1 | `alert-source.prop.test.ts` |
| P-SK-17 | **Watch isolation.** Events from watch B never change the output for watch A (all functions). | R10.3 | `isolation.prop.test.ts` |
| P-SK-18 | **Counterexample archive.** Every file in `test/regressions` is replayed as a plain test, and its property still passes. | R15.3 | `regressions.test.ts` |
| P-SK-19 | **Performance.** `evaluate` plus projections plus `buildHandoff` over 5,000 events and a full rule set: under 100 ms (median of 20 runs, Node, test budget doubled on CI and recorded). | R2.3 | `perf.test.ts` (not property based; labeled so) |
| P-SK-20 | **Catalog completeness.** `missingKeys` is empty for each app config (tested in the app packages with `@vigil/core/testing`), and `pendingReview` is true iff a shown clinical key is `draft`. | R12.2, R12.3, R12.5 | `i18n.prop.test.ts` |
| P-SK-21 | **Contrast.** For each theme given, every text/background pair in `contrastReport` passes AA. Skeleton ships a neutral test theme that passes. Apps run the same check on their themes. | R11.3 | `theme.test.ts` |

Notes on how generated inputs stay meaningful: `arbEvents` uses 3 to 6 neutral type ids, time gaps with a heavy tail around the rule thresholds (so boundaries are hit), duplicate timestamps, backdated entries, and voids of earlier, later, and unknown ids.

Traceability to requirements is also kept in `tasks.md` (task → property → requirement).

## 7. Performance and size

- JS budget: Preact 4 KB + core under 25 KB + ui under 25 KB gzipped, leaving over 140 KB for each app. A size check in CI fails above 200 KB gz of first-load JS (`tools/checks/size.mjs`, uses `zlib.gzipSync` on the built `dist`).
- Evaluate in one pass per rule over a sorted array. Sorting once per snapshot. Target O(n log n + r·n). Verified by P-SK-19.
- Demo and fonts: system font stack plus at most one bundled subset font per app (Bangla needs a bundled face; stored in the app, not in the skeleton). No remote fonts.

## 8. Error handling

- Every function that can fail for a user reason returns a result type. Exceptions are reserved for bugs.
- Storage failure on `append` surfaces `{ code: "storage" }`. The UI keeps the entered data on screen and says the log was not saved. It never shows a confirmation before commit.
- Rule loading errors fail the app build (citation check) and, if reached at runtime, disable only the broken rule and show a visible "rule unavailable" notice, never a silent skip.

## 9. Testing strategy summary

| Layer | Tool | Where |
|---|---|---|
| Types | `tsc --noEmit -p skeleton` | merge gate |
| Unit and properties | Vitest + fast-check | `skeleton/test` |
| Reference model | `skeleton/testing/reference.ts` | P-SK-5, P-SK-7, P-SK-11 |
| Checks | `tools/checks/*.mjs` | vocab, numbers, imports, size |
| Walking skeleton e2e | Playwright against `vite preview` | Guardrails lane: shell loads, offline reload, zero third-party requests |
| Accessibility | axe in Playwright, plus `contrastReport` | per app P0 screens |

## 10. Open questions (decided here, reversible)

| Question | Decision | Reverse by |
|---|---|---|
| Preact or no framework | Preact | swap `ui` only; contract is data |
| One shared SW or per app | Per app, built from shared source | n/a |
| Core-owned dose event type vs app-owned | Core-owned `core.dose` | would break guard guarantee; do not reverse |
