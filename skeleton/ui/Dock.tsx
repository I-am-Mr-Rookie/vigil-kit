// UI v2 dock (DESIGN-SPEC SK-2) and urgent pill (SK-3). Every label and glyph comes from the app.
import type { DockItem, MoreRow } from "../src/app/appConfig.js";
import { DOCK_ITEM_COUNT } from "../src/constants.js";
import type { Translate } from "../src/i18n/catalog.js";
import { FALLBACK_GLYPHS, Glyph } from "./Frame.js";

export const MORE_ID = "more";

/**
 * Problems with a dock and More list, or [] when valid: exactly DOCK_ITEM_COUNT items, ids unique, the last is "more",
 * the others are known tab ids, and every More row with a tab target points at a known tab.
 */
export function dockProblems(items: readonly DockItem[], tabIds: readonly string[], more: readonly MoreRow[] = []): string[] {
  const out: string[] = [];
  if (items.length !== DOCK_ITEM_COUNT) out.push(`dock has ${items.length} items, needs ${DOCK_ITEM_COUNT}`);
  const ids = items.map((i) => i.id);
  if (new Set(ids).size !== ids.length) out.push("dock ids repeat");
  if (ids[ids.length - 1] !== MORE_ID) out.push(`last dock item must be "${MORE_ID}"`);
  for (const id of ids.slice(0, -1)) if (!tabIds.includes(id)) out.push(`dock item "${id}" is not a tab`);
  for (const r of more) if (r.target.kind === "tab" && !tabIds.includes(r.target.id)) out.push(`More row "${r.id}" points at unknown tab "${r.target.id}"`);
  if (new Set(more.map((r) => r.id)).size !== more.length) out.push("More row ids repeat");
  return out;
}

const glyphOf = (glyphs: Readonly<Record<string, string>>, id: string): string | undefined => glyphs[id] ?? FALLBACK_GLYPHS[id];

/** Floating dock pill: `nav` named "Main", the active item has aria-current="page". More reports aria-expanded. */
export function Dock(props: {
  items: readonly DockItem[];
  active: string | null;
  moreOpen: boolean;
  /** More opens a page (`UiConfig.morePage`), not a sheet: it is a current-page item, not a popup. */
  morePage?: boolean;
  label: string;
  t: Translate;
  glyphs: Readonly<Record<string, string>>;
  onPick: (id: string) => void;
}) {
  return (
    <nav class="vk-dock" aria-label={props.label}>
      {props.items.map((i) => {
        const more = i.id === MORE_ID;
        return (
          <button
            key={i.id}
            type="button"
            class="vk-dock-item"
            data-dock={i.id}
            aria-current={(!more || props.morePage === true) && props.active === i.id ? "page" : undefined}
            aria-haspopup={more && props.morePage !== true ? "dialog" : undefined}
            aria-expanded={more && props.morePage !== true ? props.moreOpen : undefined}
            onClick={() => props.onPick(i.id)}
          >
            <Glyph d={glyphOf(props.glyphs, i.glyph)} />
            <span class="vk-dock-label">{props.t(i.labelKey)}</span>
          </button>
        );
      })}
    </nav>
  );
}

/** The urgent action beside the dock. `line2` is the label in the other language (DV). Never covered by a sheet. */
export function UrgentPill(props: {
  variant: "filled" | "ring";
  glyph: string | undefined;
  line1: string;
  line2?: { text: string; lang: string } | null;
  current: boolean;
  alertOpen: boolean;
  onPress: () => void;
}) {
  const cls = ["vk-urgent", `vk-urgent-${props.variant}`, props.alertOpen ? "is-alert" : "", props.current ? "is-current" : ""].filter(Boolean).join(" ");
  return (
    <button type="button" class={cls} aria-current={props.current ? "page" : undefined} onClick={props.onPress}>
      <Glyph d={props.glyph} class="vk-urgent-icon" />
      <span class="vk-urgent-text">
        <span class="vk-urgent-l1">{props.line1}</span>
        {props.line2 ? (
          <span class="vk-urgent-l2" lang={props.line2.lang}>
            {props.line2.text}
          </span>
        ) : null}
      </span>
    </button>
  );
}
