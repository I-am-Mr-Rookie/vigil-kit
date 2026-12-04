// UI v2 page frame (DESIGN-SPEC SK-1) and top bar (SK-8). Labels, glyphs and the wordmark come from the app.
import type { ComponentChildren } from "preact";
import { FRAME_NARROW, FRAME_NARROW_BELOW_PX, FRAME_WIDE } from "../src/constants.js";

export type FrameMetrics = typeof FRAME_WIDE | typeof FRAME_NARROW;

/** Frame and dock geometry for a viewport width. The shell CSS is built from both tables, so this is the one source. */
export function frameMetrics(viewportWidth: number): FrameMetrics {
  return viewportWidth < FRAME_NARROW_BELOW_PX ? FRAME_NARROW : FRAME_WIDE;
}

/** Neutral fallback glyphs (24 grid, stroke). Apps add their own in `UiConfig.glyphs`. */
export const FALLBACK_GLYPHS: Readonly<Record<string, string>> = {
  more: "M5 12a1 1 0 1 0 2 0a1 1 0 1 0-2 0M11 12a1 1 0 1 0 2 0a1 1 0 1 0-2 0M17 12a1 1 0 1 0 2 0a1 1 0 1 0-2 0",
  back: "M15 5l-7 7 7 7",
  chevron: "M9.5 6l6 6-6 6",
  settings: "M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4",
  book: "M6 4h11a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H6zM6 14h12",
  person: "M12 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM5 20a7 7 0 0 1 14 0",
  handoff: "M4 8.5h13M14 5.5l3 3-3 3M20 15.5H7M10 12.5l-3 3 3 3",
  send: "M7 3h10a1.5 1.5 0 0 1 1.5 1.5v15A1.5 1.5 0 0 1 17 21H7a1.5 1.5 0 0 1-1.5-1.5v-15A1.5 1.5 0 0 1 7 3zM12 8v7M9.5 12.5L12 15l2.5-2.5",
  list: "M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01",
  card: "M5 5h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM7 10h6M7 14h9",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2",
  alert: "M12 4l9 16H3zM12 10v4M12 17h.01",
  tick: "M5 12.5l4.5 4.5L19 7.5",
  play: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM10 8.5v7l6-3.5z",
};

/** A 24 x 24 stroke glyph in currentColor. Decorative: the label next to it carries the meaning. */
export function Glyph(props: { d: string | undefined; size?: number; class?: string }) {
  const s = props.size ?? 22;
  return (
    <svg
      class={props.class}
      viewBox="0 0 24 24"
      width={s}
      height={s}
      aria-hidden="true"
      focusable="false"
      fill="none"
      stroke="currentColor"
      stroke-width="1.8"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d={props.d ?? FALLBACK_GLYPHS["more"]} />
    </svg>
  );
}

/** Frame root: one scroll region (the document), gutters and bottom padding from CSS variables. */
export function Frame(props: { children?: ComponentChildren }) {
  return <div class="vk-frame">{props.children}</div>;
}

/** Back chip for sub-screens, labelled with where it goes. The accessible name adds "Back to". */
export function BackChip(props: { label: string; name: string; glyph?: string | undefined; onBack: () => void }) {
  return (
    <button type="button" class="vk-backchip" aria-label={props.name} onClick={props.onBack}>
      <Glyph d={props.glyph ?? FALLBACK_GLYPHS["back"]} size={18} />
      <span>{props.label}</span>
    </button>
  );
}

/** Round Back button (a 44 px circle with a chevron), for apps that use `UiConfig.morePage`. The accessible name says where it goes. */
export function BackCircle(props: { name: string; glyph?: string | undefined; onBack: () => void }) {
  return (
    <button type="button" class="vk-backcircle" aria-label={props.name} onClick={props.onBack}>
      <Glyph d={props.glyph ?? FALLBACK_GLYPHS["back"]} size={22} />
    </button>
  );
}

/** Top bar: left (wordmark or back chip), right (app controls), an optional second row. Scrolls with the page. */
export function TopBar(props: { left: ComponentChildren; right?: ComponentChildren; below?: ComponentChildren }) {
  return (
    <header class="vk-topbar">
      <div class="vk-topbar-left">{props.left}</div>
      {props.right ? <div class="vk-topbar-right">{props.right}</div> : null}
      {props.below ? <div class="vk-topbar-below">{props.below}</div> : null}
    </header>
  );
}
