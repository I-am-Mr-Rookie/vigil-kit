// Screen scaffolds (DV-31 shell). Home, the watch (signature) and the clinic card are placeholders that read the snapshot only.
// Go to hospital now is not here: the shell shows it on every screen through `config.help`.
import type { ScreenContext } from "@vigil/core";
import { GLYPHS } from "../theme.js";
import { MS_PER_DAY } from "../data/constants.js";

function illnessDay(ctx: ScreenContext): number | null {
  const start = ctx.snapshot.events.find((e) => e.type === "illness_start");
  if (!start || ctx.snapshot.now < start.occurredAt) return null;
  return Math.floor((ctx.snapshot.now - start.occurredAt) / MS_PER_DAY) + 1;
}

export function Home(ctx: ScreenContext) {
  const day = illnessDay(ctx);
  return (
    <main>
      <h1>{ctx.t("dv.home.title")}</h1>
      <p>{day === null ? ctx.t("dv.home.never") : ctx.t("dv.home.day", { n: day })}</p>
    </main>
  );
}

/** The watch: an hourglass drawn by hand. Static in this scaffold, so it is also the reduced-motion drawing. */
export function Watch(ctx: ScreenContext) {
  return (
    <main>
      <h1>{ctx.t("dv.watch.title")}</h1>
      <svg role="img" aria-label={ctx.t("dv.watch.title")} viewBox="0 0 24 24" width="96" height="96" fill="none" stroke="currentColor" stroke-width="1.5">
        <path d={GLYPHS["hourglass"] ?? ""} />
      </svg>
      <p>{ctx.t("dv.fever.dropQuote")}</p>
      <p>{ctx.t("dv.watch.keep")}</p>
    </main>
  );
}

export function ClinicCard(ctx: ScreenContext) {
  return (
    <main>
      <h1>{ctx.t("dv.card.title")}</h1>
      <p>{ctx.t("dv.go.bring")}</p>
    </main>
  );
}
