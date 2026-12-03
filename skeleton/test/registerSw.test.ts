// @vitest-environment happy-dom
import { describe, expect, it, vi } from "vitest";
import { reloadOnUpdate, watchUpdates, whenIdle } from "../ui/registerSw.js";

const fake = (controller: object | null) => {
  let fire = (): void => {};
  return {
    sw: { controller, addEventListener: (_: "controllerchange", f: () => void): void => { fire = f; } },
    fire: () => fire(),
  };
};

describe("reloadOnUpdate", () => {
  it("does not reload on first install", () => {
    const { sw, fire } = fake(null);
    const reload = vi.fn();
    reloadOnUpdate(sw, reload);
    fire();
    expect(reload).not.toHaveBeenCalled();
  });
  it("reloads once on update", () => {
    const { sw, fire } = fake({});
    const reload = vi.fn();
    reloadOnUpdate(sw, reload);
    fire();
    fire();
    expect(reload).toHaveBeenCalledTimes(1);
  });
});

describe("watchUpdates", () => {
  const mk = () => {
    const w = {
      state: "installing", fire: () => {}, postMessage: (_m: string): void => {}, addEventListener: (_t: "statechange", f: () => void): void => { w.fire = f; },
    };
    let found = (): void => {};
    const reg = { waiting: null, installing: w, addEventListener: (_t: string, f: () => void): void => { found = f; } };
    return { reg, w, found: () => found() };
  };
  it("first install, even when the browser claims before 'installed': ready, no update", () => {
    const { reg, w, found } = mk();
    const up = vi.fn(), ready = vi.fn();
    watchUpdates(reg, false, up, ready);
    found(); w.state = "installed"; w.fire();
    expect(up).not.toHaveBeenCalled();
    expect(ready).toHaveBeenCalledTimes(1);
  });
  it("update when an older worker controlled the page", () => {
    const { reg, w, found } = mk();
    const up = vi.fn(), ready = vi.fn();
    watchUpdates(reg, true, up, ready);
    found(); w.state = "installed"; w.fire();
    expect(up).toHaveBeenCalledTimes(1);
    expect(ready).not.toHaveBeenCalled();
  });
});

describe("whenIdle", () => {
  it("runs now when nothing is open", () => {
    const root = document.createElement("div");
    const fn = vi.fn();
    whenIdle(root, fn);
    expect(fn).toHaveBeenCalledTimes(1);
  });
  it("waits while a sheet or form is open, then runs once", async () => {
    const root = document.createElement("div");
    root.innerHTML = '<section class="vk-sheet"></section>';
    const fn = vi.fn();
    whenIdle(root, fn);
    await Promise.resolve();
    expect(fn).not.toHaveBeenCalled();
    root.innerHTML = "<p>home</p>";
    await new Promise((r) => setTimeout(r, 0));
    expect(fn).toHaveBeenCalledTimes(1);
  });
});
