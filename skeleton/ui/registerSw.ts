/** Registers sw.js under the build base (production only): "./sw.js" for a relative build, "/sw.js" with scope "/" for `base: "/"`. Calls `onWaiting(apply)` when a new version is ready. */
export function registerServiceWorker(onWaiting: (apply: () => void) => void, onReady?: () => void): void {
  if (!import.meta.env.PROD || !("serviceWorker" in navigator)) return;
  const sw = navigator.serviceWorker;
  // Read before register(): the first install claims the page, and some browsers (WebKit) report that before "installed".
  const hadController = sw.controller !== null;
  void sw.register(`${import.meta.env.BASE_URL}sw.js`).then((reg) => watchUpdates(reg, hadController, onWaiting, onReady));
  reloadOnUpdate(sw, () => location.reload());
}

/** A new worker is an update only if an older one controlled the page when it loaded. Otherwise it is the first install: offline ready, no update prompt. */
/** The parts of ServiceWorker and ServiceWorkerRegistration used here, so tests can fake them. */
export interface SwLike {
  readonly state: string;
  addEventListener: (type: "statechange", f: () => void) => void;
  postMessage: (m: string) => void;
}
export interface RegLike {
  readonly waiting: SwLike | null;
  readonly installing: SwLike | null;
  addEventListener: (type: "updatefound", f: () => void) => void;
}

export function watchUpdates(
  reg: RegLike,
  hadController: boolean,
  onWaiting: (apply: () => void) => void,
  onReady?: () => void,
): void {
  const announce = (worker: SwLike): void => {
    if (hadController) onWaiting(() => worker.postMessage("skip-waiting"));
    else onReady?.();
  };
  if (reg.waiting) announce(reg.waiting);
  reg.addEventListener("updatefound", () => {
    const next = reg.installing;
    next?.addEventListener("statechange", () => {
      if (next.state === "installed") announce(next);
    });
  });
}

/** Runs `fn` now if nothing is open, else when the open sheet, form or help panel closes. */
export function whenIdle(root: Element, fn: () => void): void {
  const busy = (): boolean => root.querySelector(".vk-sheet, form, #vk-help-title") !== null;
  if (!busy()) return fn();
  const MO = root.ownerDocument.defaultView?.MutationObserver ?? MutationObserver;
  const mo = new MO(() => {
    if (busy()) return;
    mo.disconnect();
    fn();
  });
  mo.observe(root, { childList: true, subtree: true });
}
/** Reloads once when a new worker takes over an already-controlled page (an update). The first install claims the page too; that must not reload. */
export function reloadOnUpdate(sw: { controller: unknown; addEventListener: (type: "controllerchange", f: () => void) => void }, reload: () => void): void {
  let hadController = sw.controller !== null;
  sw.addEventListener("controllerchange", () => {
    if (!hadController) {
      hadController = true;
      return;
    }
    hadController = false;
    reload();
  });
}