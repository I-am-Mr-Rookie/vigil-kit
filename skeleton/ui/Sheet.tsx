// UI v2 bottom sheet (DESIGN-SPEC SK-4) and the More sheet. Fixed layer above the content and under the dock bar:
// the dock and urgent pill stay visible and usable above the scrim. No portal: nothing above it in the tree makes a
// stacking context, so the fixed layer and its z-index are enough (DECISIONS 2026-12-03, UI2-03).
import type { ComponentChildren } from "preact";
import { useLayoutEffect, useRef, useState } from "preact/hooks";
import type { MoreRow } from "../src/app/appConfig.js";
import { SHEET_CLOSE_MS, SHEET_SWIPE_CLOSE_PX } from "../src/constants.js";
import type { Translate } from "../src/i18n/catalog.js";
import { MORE_ID } from "./Dock.js";
import { Row } from "./controls.js";
import { FALLBACK_GLYPHS } from "./Frame.js";
import { motionReduced } from "./motion.js";

const EASE_PUSH = "cubic-bezier(0.2, 0.8, 0.2, 1)";
const EASE_FADE = "cubic-bezier(0.4, 0, 0.2, 1)";

/** True when the user asked for reduced motion, on the device or with the Motion switch in Settings. */
export function prefersReducedMotion(win: { matchMedia?: Window["matchMedia"] } | undefined = typeof window === "undefined" ? undefined : window): boolean {
  return motionReduced(win);
}

type HistoryState = { vkSheet?: string } | null;
const ours = (id: string): boolean => {
  const s = history.state as HistoryState;
  return s !== null && typeof s === "object" && s.vkSheet === id;
};

// One popstate listener for all sheets. A Back we trigger ourselves (to drop the entry of a sheet closed by a tap)
// arrives later as a popstate; it is counted and ignored, so it can never close a sheet opened in the meantime.
let ownPops = 0;
let onBack: (() => void) | null = null;
let listening = false;
function listen(): void {
  if (listening) return;
  listening = true;
  globalThis.addEventListener("popstate", () => {
    if (ownPops > 0) {
      ownPops--;
      return;
    }
    onBack?.();
  });
}
/** Drops the open sheet's history entry without closing anything else. */
function dropEntry(id: string): void {
  if (!ours(id)) return;
  ownPops++;
  history.back();
}

/**
 * Bottom sheet, controlled by `open`. Focus moves into it on open and back to the opener when it closes (if focus was
 * still inside). Closes on scrim tap, Escape, the browser Back (one history entry while open) and a downward drag on
 * its top: each calls `onClose`, and the parent sets `open` to false. The close animation (reverse T5) then plays with
 * the sheet inert, so a tap during it reaches the dock; setting `open` again during it reopens at once.
 */
export function Sheet(props: {
  id: string;
  title: string;
  open?: boolean;
  onClose: () => void;
  /** Where focus goes back to. Default: the focused element when the sheet opened (Safari does not focus a tapped button). */
  returnFocusTo?: () => Element | null;
  /** A short label above the title (for example the name of the watch). */
  eyebrow?: string;
  children?: ComponentChildren;
}) {
  const open = props.open ?? true;
  const [shown, setShown] = useState(open);
  const sheet = useRef<HTMLElement>(null);
  const scrim = useRef<HTMLDivElement>(null);
  const opener = useRef<Element | null>(null);
  const viaHistory = useRef(false);
  const exit = useRef<Animation[]>([]);
  const onClose = useRef(props.onClose);
  onClose.current = props.onClose;
  const drag = useRef<{ y0: number; dy: number } | null>(null);
  const requestClose = (fromHistory: boolean): void => {
    viaHistory.current = fromHistory;
    onClose.current();
  };

  useLayoutEffect(() => {
    for (const a of exit.current) a.cancel();
    exit.current = [];
    if (!open) {
      if (!shown) return;
      const el = sheet.current;
      if (el === null || typeof el.animate !== "function" || prefersReducedMotion()) return setShown(false);
      const opts = { duration: SHEET_CLOSE_MS, fill: "forwards" as const };
      const a = el.animate([{ transform: el.style.transform || "translateY(0)" }, { transform: "translateY(100%)" }], { ...opts, easing: EASE_PUSH });
      const s = scrim.current?.animate([{ opacity: 1 }, { opacity: 0 }], { ...opts, easing: EASE_FADE });
      exit.current = s ? [a, s] : [a];
      for (const x of exit.current) x.finished.catch(() => undefined);
      a.onfinish = () => setShown(false);
      return;
    }
    if (!shown) return setShown(true);
    // Open and drawn: take focus, add one history entry, listen for Escape and Back.
    const doc = sheet.current?.ownerDocument ?? document;
    if (sheet.current) sheet.current.style.transform = "";
    opener.current = props.returnFocusTo?.() ?? doc.activeElement;
    sheet.current?.focus();
    try {
      history.pushState({ vkSheet: props.id } satisfies HistoryState, "");
    } catch {
      // No history (sandboxed frame): Back cannot close the sheet; scrim, Escape and drag still do.
    }
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === "Escape") requestClose(false);
    };
    const back = (): void => requestClose(true);
    listen();
    onBack = back;
    viaHistory.current = false;
    doc.addEventListener("keydown", onKey);
    return () => {
      doc.removeEventListener("keydown", onKey);
      if (onBack === back) onBack = null;
      // Closed by a tap (scrim, Escape, a row, the dock): drop our history entry so Back is not wasted.
      if (!viaHistory.current) dropEntry(props.id);
      const to = opener.current;
      const active = doc.activeElement;
      const inside = active === null || active === doc.body || (sheet.current?.contains(active) ?? true);
      if (inside && to instanceof HTMLElement && to.isConnected) to.focus();
    };
  }, [open, shown]);

  const down = (e: PointerEvent): void => {
    drag.current = { y0: e.clientY, dy: 0 };
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
  };
  const move = (e: PointerEvent): void => {
    const d = drag.current;
    const el = sheet.current;
    if (d === null || el === null) return;
    d.dy = Math.max(0, e.clientY - d.y0);
    el.style.transform = `translateY(${d.dy}px)`;
  };
  const up = (): void => {
    const d = drag.current;
    drag.current = null;
    if (d === null) return;
    if (d.dy > SHEET_SWIPE_CLOSE_PX) return requestClose(false);
    if (sheet.current) sheet.current.style.transform = "";
  };

  if (!shown) return null;
  const titleId = `${props.id}-title`;
  const closing = !open;
  return (
    <>
      <div ref={scrim} class="vk-scrim" data-closing={closing ? "" : undefined} onClick={() => requestClose(false)} />
      <section
        ref={sheet}
        id={props.id}
        class="vk-lsheet"
        role="dialog"
        aria-modal="false"
        aria-labelledby={titleId}
        aria-hidden={closing ? "true" : undefined}
        data-closing={closing ? "" : undefined}
        inert={closing}
        tabIndex={-1}
      >
        <div class="vk-lsheet-grab" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
          <span class="vk-grabber" aria-hidden="true" />
          {props.eyebrow === undefined ? null : <p class="vk-lsheet-eyebrow">{props.eyebrow}</p>}
          <h2 id={titleId} class="vk-lsheet-title">
            {props.title}
          </h2>
        </div>
        {props.children}
      </section>
    </>
  );
}
/** The More page (`UiConfig.morePage`): rows in grouped cards, in order. Rows without a group, or with different groups, get their own card. */
export function MorePage(props: { rows: readonly MoreRow[]; t: Translate; glyphs: Readonly<Record<string, string>>; label: string; onPick: (row: MoreRow) => void }) {
  const { t } = props;
  const groups: MoreRow[][] = [];
  for (const r of props.rows) {
    const last = groups[groups.length - 1];
    if (last !== undefined && r.group !== undefined && last[0]?.group === r.group) last.push(r);
    else groups.push([r]);
  }
  return (
    <section id="vk-more" class="vk-morepage" aria-label={props.label}>
      {groups.map((g) => (
        <ul key={g[0]?.id} class="vk-mrows vk-mgroup">
          {g.map((r) => (
            <li key={r.id}>
              <Row
                id={r.id}
                title={t(r.labelKey)}
                subtitle={r.subtitleKey === undefined ? undefined : t(r.subtitleKey)}
                glyph={props.glyphs[r.glyph] ?? FALLBACK_GLYPHS[r.glyph]}
                tone={r.tone}
                onPress={() => props.onPick(r)}
              />
            </li>
          ))}
        </ul>
      ))}
    </section>
  );
}

/** The More sheet: one row per destination, from `AppConfig.ui.more`. */
export function MoreSheet(props: {
  open: boolean;
  title: string;
  rows: readonly MoreRow[];
  t: Translate;
  glyphs: Readonly<Record<string, string>>;
  onPick: (row: MoreRow) => void;
  onClose: () => void;
}) {
  const { t } = props;
  return (
    <Sheet id="vk-more" open={props.open} title={props.title} onClose={props.onClose} returnFocusTo={() => document.querySelector(`.vk-dock [data-dock="${MORE_ID}"]`)}>
      <ul class="vk-mrows">
        {props.rows.map((r) => (
          <li key={r.id}>
            <Row
              id={r.id}
              title={t(r.labelKey)}
              subtitle={r.subtitleKey === undefined ? undefined : t(r.subtitleKey)}
              glyph={props.glyphs[r.glyph] ?? FALLBACK_GLYPHS[r.glyph]}
              tone={r.tone}
              onPress={() => props.onPick(r)}
            />
          </li>
        ))}
      </ul>
    </Sheet>
  );
}
