/** Registers ./sw.js (production only). Calls `onWaiting(apply)` when a new version is ready. */
export function registerServiceWorker(onWaiting: (apply: () => void) => void, onReady?: () => void): void {
  if (!import.meta.env.PROD || !("serviceWorker" in navigator)) return;
  const sw = navigator.serviceWorker;
  void sw.register("./sw.js").then((reg) => {
    const announce = (worker: ServiceWorker): void => {
      onWaiting(() => worker.postMessage("skip-waiting"));
    };
    if (reg.waiting && sw.controller) announce(reg.waiting);
    reg.addEventListener("updatefound", () => {
      const next = reg.installing;
      next?.addEventListener("statechange", () => {
        if (next.state === "installed") {
          if (sw.controller) announce(next);
          else onReady?.();
        }
      });
    });
  });
  reloadOnUpdate(sw, () => location.reload());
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