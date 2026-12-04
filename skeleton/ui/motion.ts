// UI v2 motion engine (U2-I01, DESIGN-SPEC 7.1). Values are the approved prototype's (dv-app.html): push 280 ms with a
// 28 px slide, rise 260 ms with a 36 px lift, fade 180 ms, all on cubic-bezier(.2,.8,.2,1).
// Motion is off when the caregiver chose "Reduced" (html[data-motion="reduced"]) or the device asks for reduced motion.
// Screens are drawn first and animated with WAAPI after, so a missing API or a tap during a move never blocks anything.
import type { MetaStore } from "../src/i18n/prefs.js";

export const EASE_OUT = "cubic-bezier(0.2, 0.8, 0.2, 1)";
export const PUSH_MS = 280;
export const PUSH_PX = 28;
export const RISE_MS = 260;
export const RISE_PX = 36;
export const FADE_MS = 180;

export type Motion = "on" | "reduced";
export const MOTION_META_KEY = "core.motion";
export type ScreenMove = "push" | "back" | "rise" | "fade";

/** True when the device asks for reduced motion or the caregiver switched motion to Reduced. */
export function motionReduced(win: { matchMedia?: Window["matchMedia"]; document?: Document } | undefined = typeof window === "undefined" ? undefined : window): boolean {
  if (win?.document?.documentElement?.dataset["motion"] === "reduced") return true;
  return win?.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true;
}

/** Sets the caregiver's choice on the page. CSS and every animation helper read it from there. */
export function applyMotion(m: Motion, doc: Document = document): void {
  if (m === "reduced") doc.documentElement.dataset["motion"] = "reduced";
  else delete doc.documentElement.dataset["motion"];
}

export async function loadMotion(store: MetaStore): Promise<Motion> {
  return (await store.getMeta<string>(MOTION_META_KEY)) === "reduced" ? "reduced" : "on";
}

export function saveMotion(store: MetaStore, m: Motion): Promise<void> {
  return store.setMeta(MOTION_META_KEY, m);
}

const FRAMES: Readonly<Record<ScreenMove, { keys: Keyframe[]; ms: number; easing: string }>> = {
  push: { keys: [{ opacity: 0, transform: `translateX(${PUSH_PX}px)` }, { opacity: 1, transform: "none" }], ms: PUSH_MS, easing: EASE_OUT },
  back: { keys: [{ opacity: 0, transform: `translateX(-${PUSH_PX}px)` }, { opacity: 1, transform: "none" }], ms: PUSH_MS, easing: EASE_OUT },
  rise: { keys: [{ opacity: 0, transform: `translateY(${RISE_PX}px)` }, { opacity: 1, transform: "none" }], ms: RISE_MS, easing: EASE_OUT },
  fade: { keys: [{ opacity: 0 }, { opacity: 1 }], ms: FADE_MS, easing: "ease-out" },
};

/** Screen entrance. Does nothing under reduced motion or without WAAPI. A new move cancels the one still running. */
export function moveIn(el: HTMLElement, move: ScreenMove): Animation | null {
  if (typeof el.animate !== "function" || motionReduced(el.ownerDocument.defaultView ?? undefined)) return null;
  for (const a of el.getAnimations?.() ?? []) a.cancel();
  const f = FRAMES[move];
  const a = el.animate(f.keys, { duration: f.ms, easing: f.easing });
  a.finished.catch(() => undefined);
  return a;
}

/** Which way a screen moves: forward (right to left) when its rank is higher, else back. */
export const moveFor = (from: number, to: number): ScreenMove => (to >= from ? "push" : "back");
