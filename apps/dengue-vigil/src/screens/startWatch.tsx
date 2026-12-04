// DV-S3b Start the watch (U2-G01): "The fever has come down" opens a sheet with the two verified quotes (Q-005, Q-002),
// the interval chips with none selected, and a Start button that is always enabled. Start logs the Fever_Break first, so
// nothing the caregiver chooses can block it; a chosen interval is saved after it.
import { useState } from "preact/hooks";
import type { ScreenContext } from "@vigil/core";
import { Sheet } from "@vigil/core/ui";
import { clock12 } from "../logic/clock.js";
import { logNow } from "./common.js";
import { Quote } from "./quote.js";
import { IntervalChoice } from "./today.js";

function StartBody(props: { ctx: ScreenContext; onStart: (min: number | null) => void }) {
  const { ctx } = props;
  const [chip, setChip] = useState<number | null>(null);
  const time = clock12(ctx.snapshot.now, ctx.vigil.clock.tzOffsetMin(), ctx.lang, ctx.fmt);
  return (
    <div class="dv-start">
      <p class="dv-cap">{`${ctx.t("dv.break.manual")} \u00B7 ${time}`}</p>
      <Quote ctx={ctx} id="Q-005" textKey="dv.fever.dropQuote" card />
      <Quote ctx={ctx} id="Q-002" card />
      <p class="dv-caps dv-start-caps">{`${ctx.t("dv.check.interval")} \u00B7 ${ctx.t("dv.check.fromLabel")}`}</p>
      <IntervalChoice t={ctx.t} fmt={ctx.fmt} valueMin={chip} onChoose={(m) => setChip((c) => (c === m ? null : m))} />
      <button type="button" class="dv-primary" onClick={() => props.onStart(chip)}>
        {ctx.t("dv.watch.start")}
      </button>
    </div>
  );
}

/** The button that opens the sheet, and the sheet. `onChoose` receives the interval the caregiver picked (minutes), if any. */
export function FeverBreak(props: { ctx: ScreenContext; onChoose: (min: number) => void; cls?: string }) {
  const { ctx } = props;
  const [open, setOpen] = useState(false);
  const start = (min: number | null): void => {
    void logNow(ctx, "fever_break").then(() => {
      if (min !== null) props.onChoose(min);
    });
    setOpen(false);
  };
  return (
    <>
      <button type="button" class={props.cls ?? "dv-primary"} onClick={() => setOpen(true)}>
        {ctx.t("dv.break.manual")}
      </button>
      <Sheet id="dv-start" title={ctx.t("dv.break.confirm")} eyebrow={ctx.t("dv.watch.title")} open={open} onClose={() => setOpen(false)}>
        {open ? <StartBody ctx={ctx} onStart={start} /> : null}
      </Sheet>
    </>
  );
}
