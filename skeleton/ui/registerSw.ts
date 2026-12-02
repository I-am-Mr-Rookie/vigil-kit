/** Registers ./sw.js (production only). Calls `onWaiting(apply)` when a new version is ready. */
export function registerServiceWorker(onWaiting: (apply: () => void) => void): void {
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
        if (next.state === "installed" && sw.controller) announce(next);
      });
    });
  });
  let reloaded = false;
  sw.addEventListener("controllerchange", () => {
    if (reloaded) return;
    reloaded = true;
    location.reload();
  });
}
