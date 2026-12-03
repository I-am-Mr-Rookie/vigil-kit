import type { VNode } from "preact";
import type { Catalogs } from "../i18n/catalog.js";
import type { EventTypeDef } from "../log/eventLog.js";
import type { Instant, VigilEvent } from "../model/types.js";
import type { Scenario } from "../demo/scenario.js";
import type { Migration } from "../storage/store.js";
import type { RuleSpec, Citation } from "../rules/types.js";
import type { ThemeTokens } from "../theme/tokens.js";
import type { Formatter, Lang } from "../time/format.js";
import type { Translate } from "../i18n/catalog.js";
import type { Vigil, WatchSnapshot } from "./createVigil.js";

export interface ScreenContext {
  readonly vigil: Vigil;
  readonly snapshot: WatchSnapshot;
  readonly t: Translate;
  readonly fmt: Formatter;
  readonly lang: Lang;
}

export interface ScreenRegistry {
  readonly home: (ctx: ScreenContext) => VNode;
  readonly extraTabs?: ReadonlyArray<{ id: string; labelKey: string; render: (ctx: ScreenContext) => VNode }>;
  readonly signature: (ctx: ScreenContext) => VNode;
}

/** App-owned escalation content, behind the always-visible help button. Shape added in SK-A; apps fill it. */
export interface HelpConfig {
  readonly buttonLabelKey: string;
  readonly titleKey: string;
  /** Cited list shown on the help screen. */
  readonly items: ReadonlyArray<{ id: string; textKey: string; citation: Citation | null }>;
  /** Phone numbers shown only when verified on an official source. */
  readonly numbers: ReadonlyArray<{ labelKey: string; number: string; citation: Citation }>;
  /** App-supplied entries in the help panel: a link to one of the app's tabs, or a component drawn in the panel. */
  readonly extras?: ReadonlyArray<{
    id: string;
    labelKey: string;
    /** Opens this tab (an `extraTabs` id, or "home"). */
    tabId?: string;
    /** Drawn under the label when no `tabId` is set. */
    render?: (ctx: ScreenContext) => VNode;
  }>;  /** Shown when `numbers` is empty. */
  readonly fallbackKey: string;
}

/** Content for first run and About. Shape added in SK-A; apps fill it. */
export interface FirstRunConfig {
  readonly titleKey: string;
  readonly doesKeys: readonly string[];
  readonly doesNotKeys: readonly string[];
  readonly seekCareKey: string;
}

export interface CaregiverParamDef {
  readonly key: string;
  readonly labelKey: string;
  readonly unitKey: string;
  readonly min: number;
  readonly max: number;
  readonly fromLabelKey: string;
}

/** Pure. Extra handoff lines from the app; sorted after core lines. Errors are caught by the core and the lines omitted. */
export type HandoffExtras = (input: {
  events: readonly VigilEvent[];
  periodStart: Instant;
  periodEnd: Instant;
  t: Instant;
  fmt: Formatter;
  tr: Translate;
}) => readonly string[];

export interface AppConfig {
  /** Used by Bundle and storage names. */
  readonly appId: string;
  readonly schemaVersion: number;
  readonly migrations: readonly Migration[];
  readonly eventTypes: readonly EventTypeDef[];
  readonly rules: readonly RuleSpec[];
  readonly caregiverParams: readonly CaregiverParamDef[];
  readonly catalogs: Catalogs;
  readonly defaultLang: Lang;
  readonly theme: ThemeTokens;
  readonly themes?: Readonly<Record<string, ThemeTokens>>;
  readonly screens: ScreenRegistry;
  readonly help: HelpConfig;
  readonly firstRun: FirstRunConfig;
  readonly scenarios: readonly Scenario[];
  readonly handoffLabels?: readonly string[];
  readonly handoffExtras?: HandoffExtras;
  /** Core views the shell mounts as tabs. Off unless set. */
  readonly shell?: {
    readonly handoff?: boolean;
    readonly transfer?: boolean;
    /** Several people watched at once: a switcher in the shell, every person's alerts always shown. Off by default. */
    readonly subjects?: boolean;
  };
}
