// Dengue Vigil screens. They read the snapshot and log through the Vigil facade. No clinical text lives here: every
// sentence is a catalog key, every threshold is a rule in data/rules.ts. Go to hospital now is the shell's help button.
import { useState } from "preact/hooks";
import { effectiveEvents, type ScreenContext, type VigilEvent } from "@vigil/core";
import { hours } from "../data/constants.js";
import { illnessDay } from "../events/illnessDay.js";
import { todayView } from "../logic/today.js";
import { Frame } from "./common.js";
import { INTERVAL_MS, MS_PER_MINUTE, saveInterval, storedEvery } from "./interval.js";
import { Setup } from "./setup.js";
import { FeverBreak } from "./startWatch.js";
import { DayStrip, G, LogNowTiles, TodayHero, WatchCard, useThemeMode } from "./today.js";

export { ClinicCard } from "./card.js";
export { LogScreen } from "./log.js";

const eff = (ctx: ScreenContext) => effectiveEvents(ctx.snapshot.events);
const lastOf = (ctx: ScreenContext, type: string): VigilEvent | undefined => eff(ctx).filter((e) => e.type === type).pop();
/**
 * Today (DV-REVISION 4): top row (in the frame), seven-day strip, hero, "If in doubt" line, the watch, Log now.
 * Alerts are drawn by the frame above this screen. Without an illness start the setup questions show instead.
 */
export function Home(ctx: ScreenContext) {
  const start = lastOf(ctx, "illness_start");
  const day = start ? illnessDay(start.occurredAt, ctx.snapshot.now) : null;
  return (
    <Frame ctx={ctx}>
      {start === undefined || day === null ? <><Setup ctx={ctx} onLogged={() => undefined} />{ctx.notes}</> : <TodayBody ctx={ctx} day={day} startAt={start.occurredAt} />}
    </Frame>
  );
}

function TodayBody(props: { ctx: ScreenContext; day: number; startAt: number }) {
  const { ctx, day } = props;
  const [every, setEvery] = useState<number | null>(() => storedEvery(ctx.snapshot.watch.id));
  const mode = useThemeMode();
  const tz = ctx.vigil.clock.tzOffsetMin();
  const view = todayView({ events: ctx.snapshot.events, now: ctx.snapshot.now, intervalMin: every === null ? null : every / MS_PER_MINUTE, mode });
  const choose = (min: number) => {
    setEvery(INTERVAL_MS(min));
    saveInterval(ctx, min);
  };
  const watching = view.phase !== "before";
  const past48 = view.elapsedMs !== null && view.elapsedMs >= hours(48);
  return (
    <div class="dv-today">
      <DayStrip day={day} startAt={props.startAt} tzOffsetMin={tz} lang={ctx.lang} t={ctx.t} fmt={ctx.fmt} />
      <TodayHero
        view={view}
        t={ctx.t}
        fmt={ctx.fmt}
        lang={ctx.lang}
        tzOffsetMin={tz}
        onChoose={choose}
        onCheck={() => ctx.go?.("signs")}
        before={<FeverBreak ctx={ctx} onChoose={choose} cls="dv-primary" />}
      />
      {ctx.lang === "bn" ? (
        <p class="dv-draft-chip" lang="bn">
          {ctx.t("dv.today.draft")}
        </p>
      ) : null}
      {past48 ? (
        <p class="dv-doubt">{ctx.t("dv.watch.keep")}</p>
      ) : (
        <p class="dv-doubt">
          <span class="dv-hospital-mark" aria-hidden="true">
            <G id="hospital" size={14} />
          </span>
          {ctx.t("app.seekCare")}
        </p>
      )}
      {ctx.notes}
      <WatchCard view={view} t={ctx.t} fmt={ctx.fmt} lang={ctx.lang} tzOffsetMin={tz} />
      <LogNowTiles ctx={ctx} watching={watching} tzOffsetMin={tz} />
    </div>
  );
}

/** The signature slot above Home. Today is one screen drawn by Home (DV revision R2), so this draws nothing. */
export function Watch(_ctx: ScreenContext) {
  return <></>;
}




