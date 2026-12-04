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
  /** Opens a tab by id: an app tab, or "core.subjects" for the people screen. */
  readonly go?: (tabId: string) => void;
  /** Switches the app language and saves it, as the top bar language button does. Set only when the app has a frame (`ui`). */
  readonly setLang?: (l: Lang) => void;
  /** Opens the help panel (the screen behind the urgent action), as a tap on that action does. Set only when the app has a frame (`ui`). */
  readonly openHelp?: () => void;
  /** Note-level alerts, drawn by the core, when `UiConfig.notesInScreen` is on and the Home tab is open. The app places this node. */
  readonly notes?: VNode | null;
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
  }>;
  /**
   * When set, the app draws the whole help page and `items`, `extras`, `numbers` and the OK button are not shown. The page keeps
   * `aria-labelledby="vk-help-title"` on its region and calls `onClose` to leave and `onLink` to open one of the app's tabs.
   */
  readonly screen?: (ctx: ScreenContext, api: { readonly onClose: () => void; readonly onLink: (tabId: string) => void }) => VNode;
  /** Shown when `numbers` is empty. */
  readonly fallbackKey: string;
  /** Optional line under the title, for example who is speaking. */
  readonly leadKey?: string;
  /** Optional back button in the header (its accessible name). When set it replaces the bottom close button. */
  readonly backKey?: string;
  /** Draw each item's source name under it. */
  readonly itemSources?: boolean;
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
  /**
   * UI v2 frame (DESIGN-SPEC SK-1 to SK-5, SK-8): top bar, dock with 4 items plus a More sheet, urgent pill, sheets, toast.
   * Optional: without it the older tab bar renders (skeleton tests only).
   */
  readonly ui?: UiConfig;
}

/** Where a dock item or More row leads. Every `extraTabs` id and "home" is a valid tab. */
export type UiTarget =
  | { readonly kind: "tab"; readonly id: string }
  | { readonly kind: "core"; readonly id: "settings" | "handoff" | "transfer" | "about" | "subjects" }
  | { readonly kind: "href"; readonly href: string };

/** One dock destination. The first three are tab ids; the fourth has id "more" and opens the More sheet. */
export interface DockItem {
  readonly id: string;
  readonly labelKey: string;
  /** Key in `UiConfig.glyphs` (or a skeleton fallback glyph). */
  readonly glyph: string;
}

export interface MoreRow {
  readonly id: string;
  readonly labelKey: string;
  readonly subtitleKey?: string;
  readonly glyph: string;
  /** App-defined tint name for the icon tile, set as `data-tone`. */
  readonly tone?: string;
  /** With `UiConfig.morePage`: rows with the same group id share one card, in order. */
  readonly group?: string;
  readonly target: UiTarget;
}

export interface UrgentPillConfig {
  /** filled: solid urgent colour. ring: surface with an urgent ring, tinted while an urgent alert is open. */
  readonly variant: "filled" | "ring";
  readonly glyph: string;
  /** Adds a second, smaller line with the label in the other language. */
  readonly bilingual?: boolean;
}

/** What the app gets to draw in the top bar. */
export interface TopBarContext {
  readonly lang: Lang;
  readonly t: Translate;
  readonly setLang: (l: Lang) => void;
  /** Null during first run or while the snapshot loads. */
  readonly ctx: ScreenContext | null;
  /** The screen under the bar: its tab id ("home", an app tab, "core.settings", "core.more", ...), whether the help page is open, and whether it was opened from the More page. */
  readonly screen?: { readonly id: string; readonly help: boolean; readonly fromMore: boolean };
}

export interface UiConfig {
  /** Exactly 4 items; the last has id "more". */
  readonly dock: readonly [DockItem, DockItem, DockItem, DockItem];
  readonly more: readonly MoreRow[];
  /**
   * Where the urgent pill sits (DV revision R2). "beside" (default): in the dock row. "above": centred above a full-width dock.
   * (Named `dockPlacement` because `dock` is a tuple.)
   */
  readonly dockPlacement?: "beside" | "above";
  /** The app draws its own people button in the top bar (it opens "core.subjects" with `ScreenContext.go`), so the core chip row is not drawn. */
  readonly peopleInTopBar?: boolean;
  /** Urgent and due alerts stay above the screen; note-level alerts go to ScreenContext.notes on the Home tab so the app can place them below its main content. */
  readonly notesInScreen?: boolean;
  readonly urgent: UrgentPillConfig;
  /** Stroke path data, 24 x 24 grid, drawn with a 1.8 stroke and round caps. */
  readonly glyphs: Readonly<Record<string, string>>;
  readonly wordmark: (c: TopBarContext) => VNode;
  readonly topRight?: (c: TopBarContext) => VNode | null;
  /** A second top-bar row, for example a draft-language mark. */
  readonly topBelow?: (c: TopBarContext) => VNode | null;
  /** App controls drawn at the top of core Settings. */
  readonly settings?: (ctx: ScreenContext) => VNode;
  /**
   * More is a full page (rows in grouped cards) and not a sheet, and screens opened from it have a round Back button to it.
   * `titleKey` names the page (the app draws the title in its top bar). The page root is `#vk-more`.
   */
  readonly morePage?: { readonly titleKey: string };
  /** Hints under the Auto, Day and Night choices in Settings (for example when Auto turns night colors on). */
  readonly themeHints?: (ctx: ScreenContext) => Readonly<Partial<Record<"auto" | "day" | "night", string>>>;
  /** The app draws the language choice itself in `settings` (with `ScreenContext.setLang`), so core Settings omits it. */
  readonly settingsOwnsLanguage?: boolean;
}
