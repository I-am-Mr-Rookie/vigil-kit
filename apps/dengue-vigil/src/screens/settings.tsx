// Settings, app part (U2-D02, Run D): the title, Language and Check every as two chevron rows. The core draws Digits, Motion, the
// Auto / Day / Night choice (with its hint) and About; CSS puts the Screen group right after the title (see appCss.ts).
import { useState } from "preact/hooks";
import type { ScreenContext } from "@vigil/core";
import { Sheet } from "@vigil/core/ui";
import { saveInterval, storedEvery, MS_PER_MINUTE } from "./interval.js";
import { G, IntervalChoice, intervalOptions } from "./today.js";

export const NIGHT_FROM_H = 6; // 6 pm
export const NIGHT_TO_H = 6; // 6 am

export function SettingsTop(props: { ctx: ScreenContext }) {
  const { ctx } = props;
  const [every, setEvery] = useState<number | null>(() => {
    const ms = storedEvery(ctx.snapshot.watch.id);
    return ms === null ? null : ms / MS_PER_MINUTE;
  });
  const [open, setOpen] = useState(false);
  const other = ctx.lang === "en" ? "bn" : "en";
  const everyLabel = every === null ? null : (intervalOptions(ctx.t, ctx.fmt).find((o) => o.id === every)?.label ?? `${ctx.fmt.number(every)} ${ctx.t("core.unit.min")}`);
  return (
    <>
      <h1 class="dv-pt dv-set-title">{ctx.t("dv.page.settings")}</h1>
      <ul class="dv-grp dv-set-rows">
        <li>
          <button type="button" class="dv-setrow" data-lang-row onClick={() => ctx.setLang?.(other)}>
            <span class="dv-row-tx">
              <b>{ctx.t("core.lang.label")}</b>
            </span>
            <em lang={ctx.lang}>{ctx.t(`core.lang.${ctx.lang}`)}</em>
            <G id="chevron" size={20} class="dv-set-chev" />
          </button>
        </li>
        <li>
          <button type="button" class="dv-setrow" data-every-row aria-haspopup="dialog" onClick={() => setOpen(true)}>
            <span class="dv-row-tx">
              <b>{ctx.t("dv.check.interval")}</b>
              <span>{ctx.t("dv.check.fromLabel")}</span>
            </span>
            {everyLabel === null ? null : <em>{everyLabel}</em>}
            <G id="chevron" size={20} class="dv-set-chev" />
          </button>
        </li>
      </ul>
      <Sheet id="dv-every" title={ctx.t("dv.check.interval")} eyebrow={ctx.t("dv.check.fromLabel")} open={open} onClose={() => setOpen(false)}>
        {open ? (
          <div class="dv-start">
            <IntervalChoice
              t={ctx.t}
              fmt={ctx.fmt}
              valueMin={every}
              onChoose={(m) => {
                setEvery(m);
                saveInterval(ctx, m);
                setOpen(false);
              }}
            />
          </div>
        ) : null}
      </Sheet>
    </>
  );
}
