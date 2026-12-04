// Settings, app part (U2-D02): what Auto does with the screen colors, and the check interval. The core draws the rest
// (language, digits, motion, Day / Night / Auto, About). CSS puts the Screen group first (see appCss.ts).
import { useState } from "preact/hooks";
import type { ScreenContext } from "@vigil/core";
import { saveInterval, storedEvery, MS_PER_MINUTE } from "./interval.js";
import { IntervalChoice } from "./today.js";

const NIGHT_FROM_H = 6; // 6 pm
const NIGHT_TO_H = 6; // 6 am

export function SettingsTop(props: { ctx: ScreenContext }) {
  const { ctx } = props;
  const [every, setEvery] = useState<number | null>(() => {
    const ms = storedEvery(ctx.snapshot.watch.id);
    return ms === null ? null : ms / MS_PER_MINUTE;
  });
  return (
    <>
      <p class="dv-set-note">{ctx.t("dv.settings.autoNote", { a: ctx.fmt.number(NIGHT_FROM_H), b: ctx.fmt.number(NIGHT_TO_H) })}</p>
      <section class="dv-set-interval">
        <h2 class="dv-caps">{`${ctx.t("dv.check.interval")} \u00B7 ${ctx.t("dv.check.fromLabel")}`}</h2>
        <IntervalChoice
          t={ctx.t}
          fmt={ctx.fmt}
          valueMin={every}
          onChoose={(m) => {
            setEvery(m);
            saveInterval(ctx, m);
          }}
        />
      </section>
    </>
  );
}

