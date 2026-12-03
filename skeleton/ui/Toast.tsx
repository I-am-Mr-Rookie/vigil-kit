// UI v2 undo toast (DESIGN-SPEC SK-5, T6 drain). Same window and props as UndoBar; only the look changes.
import { useEffect, useRef, useState } from "preact/hooks";
import { MS_PER_SECOND, TOAST_RING_R, UNDO_WINDOW_MS } from "../src/constants.js";
import type { Translate } from "../src/i18n/catalog.js";
import type { VigilEvent } from "../src/model/types.js";
import type { Formatter } from "../src/time/format.js";
import { FALLBACK_GLYPHS } from "./Frame.js";
import { prefersReducedMotion } from "./Sheet.js";

const RING_C = 2 * Math.PI * TOAST_RING_R;

/** Share of the undo window still left at `now`: 1 at `t0`, 0 at `t0 + windowMs`, linear between, clamped to [0, 1]. */
export function ringRemaining(t0: number, now: number, windowMs: number): number {
  if (!(windowMs > 0)) return 0;
  return Math.min(1, Math.max(0, 1 - (now - t0) / windowMs));
}

/** stroke-dashoffset for a remaining share: 0 is a full ring; the start edge moves clockwise from 12 o'clock as it drains. */
export const ringOffset = (remaining: number): number => -RING_C * (1 - remaining);

/**
 * Floating toast: "{event} logged, {time}" with Undo, for UNDO_WINDOW_MS. One at a time (the shell keeps one).
 * The ring drains linearly over the window; under reduced motion it is text only ("{s} s left").
 */
export function Toast(props: {
  event: VigilEvent;
  label: string;
  time: string;
  t: Translate;
  fmt?: Formatter;
  onUndo: (e: VigilEvent) => void;
  onExpire?: () => void;
  /** Test hook; defaults to performance.now. */
  now?: () => number;
}) {
  const now = props.now ?? (() => performance.now());
  const reduced = prefersReducedMotion();
  const t0 = useRef(now());
  const arc = useRef<SVGCircleElement>(null);
  const [left, setLeft] = useState(Math.round(UNDO_WINDOW_MS / MS_PER_SECOND));
  const { onExpire } = props;
  useEffect(() => {
    t0.current = now();
    setLeft(Math.round(UNDO_WINDOW_MS / MS_PER_SECOND));
    const done = setTimeout(() => onExpire?.(), UNDO_WINDOW_MS);
    const tick = setInterval(() => setLeft(Math.max(0, Math.ceil((ringRemaining(t0.current, now(), UNDO_WINDOW_MS) * UNDO_WINDOW_MS) / MS_PER_SECOND))), MS_PER_SECOND);
    const el = arc.current;
    const anim =
      !reduced && el !== null && typeof el.animate === "function"
        ? el.animate([{ strokeDashoffset: String(ringOffset(1)) }, { strokeDashoffset: String(ringOffset(0)) }], { duration: UNDO_WINDOW_MS, easing: "linear", fill: "forwards" })
        : null;
    // cancel() rejects `finished`; nothing waits on it.
    anim?.finished.catch(() => undefined);
    return () => {
      clearTimeout(done);
      clearInterval(tick);
      anim?.cancel();
    };
  }, [props.event.id]);
  return (
    <div class="vk-toast" role="status">
      {reduced ? null : (
        <svg class="vk-toast-ring" viewBox="0 0 30 30" width="30" height="30" aria-hidden="true" focusable="false">
          <circle class="vk-toast-track" cx="15" cy="15" r={TOAST_RING_R} fill="none" stroke-width="2.5" />
          <circle
            ref={arc}
            class="vk-toast-arc"
            cx="15"
            cy="15"
            r={TOAST_RING_R}
            fill="none"
            stroke-width="2.5"
            stroke-dasharray={String(RING_C)}
            stroke-dashoffset="0"
            transform="rotate(-90 15 15)"
          />
          <path d={FALLBACK_GLYPHS["tick"]} transform="translate(8.4 8.4) scale(0.55)" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      )}
      <span class="vk-toast-text">
        <strong>{props.label}</strong> {props.t("core.toast.logged", { time: props.time })}
        {reduced ? <span class="vk-toast-left"> {props.t("core.undo.left", { s: props.fmt ? props.fmt.number(left) : left })}</span> : null}
      </span>
      <button type="button" class="vk-toast-btn" onClick={() => props.onUndo(props.event)}>
        <span>{props.t("core.undo.undo")}</span>
      </button>
    </div>
  );
}

/** A toast-shaped notice with one button (offline ready, update ready). */
export function Notice(props: { text?: string; button: string; onPress: () => void }) {
  return (
    <div class="vk-toast" role="status">
      {props.text !== undefined ? <span class="vk-toast-text">{props.text}</span> : null}
      <button type="button" class="vk-toast-btn" onClick={props.onPress}>
        <span>{props.button}</span>
      </button>
    </div>
  );
}
