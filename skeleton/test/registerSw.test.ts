import { describe, expect, it, vi } from "vitest";
import { reloadOnUpdate } from "../ui/registerSw.js";

const fake = (controller: object | null) => {
  let fire = (): void => {};
  return {
    sw: { controller: controller as ServiceWorker | null, addEventListener: (_: string, f: () => void) => { fire = f; } } as unknown as ServiceWorkerContainer,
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
