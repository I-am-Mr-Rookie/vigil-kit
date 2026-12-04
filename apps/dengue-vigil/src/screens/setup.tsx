// First setup: who is sick and when the fever started. Shown on Today and Log until the illness start is recorded.
import { useState } from "preact/hooks";
import { asInstant, type ScreenContext, type VigilEvent } from "@vigil/core";
import { MS_PER_DAY } from "../data/constants.js";
import { logNow } from "./common.js";

export function Setup(props: { ctx: ScreenContext; onLogged: (e: VigilEvent | null) => void }) {
  const { ctx } = props;
  const [age, setAge] = useState<string | null>(null);
  const start = (daysAgo: number) =>
    void logNow(ctx, "illness_start", { ageGroup: age ?? "adult" }, asInstant(ctx.snapshot.now - daysAgo * MS_PER_DAY)).then(props.onLogged);
  if (age !== null)
    return (
      <section class="vk-panel dv-setup">
        <p class="dv-q">{ctx.t("dv.setup.started")}</p>
        <div class="dv-grid">
          {[0, 1, 2, 3, 4, 5, 6].map((n) => (
            <button key={n} type="button" class="vk-btn vk-primary dv-tile" onClick={() => start(n)}>
              {n === 0 ? ctx.t("dv.setup.today") : ctx.t("dv.setup.daysAgo", { n: ctx.fmt.number(n) })}
            </button>
          ))}
        </div>
      </section>
    );
  return (
    <section class="vk-panel dv-setup">
      <p class="vk-dim">{ctx.t("dv.home.never")}</p>
      <p class="dv-q">{ctx.t("dv.setup.prompt")}</p>
      <button type="button" class="vk-btn vk-primary dv-tile dv-i-child" onClick={() => setAge("child")}>
        {ctx.t("dv.setup.child")}
      </button>{" "}
      <button type="button" class="vk-btn vk-primary dv-tile dv-i-adult" onClick={() => setAge("adult")}>
        {ctx.t("dv.setup.adult")}
      </button>
    </section>
  );
}

