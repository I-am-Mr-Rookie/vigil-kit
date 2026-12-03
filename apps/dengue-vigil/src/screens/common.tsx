// Shared screen parts. The shell already shows urgent alerts (with Why) and the undo bar, so screens add neither.
import type { ComponentChildren } from "preact";
import type { EventData, Instant, ScreenContext, VigilEvent } from "@vigil/core";

/** Wraps a screen's content. */
export function Frame(props: { ctx: ScreenContext; children: ComponentChildren }) {
  return <div class="dv">{props.children}</div>;
}

/** Logs one event (now, unless `occurredAt` is given). Returns the stored event, or null when the log refused it. */
export async function logNow(ctx: ScreenContext, type: string, data: EventData = {}, occurredAt?: Instant): Promise<VigilEvent | null> {
  const r = await ctx.vigil.log({ watchId: ctx.snapshot.watch.id, type, data, ...(occurredAt === undefined ? {} : { occurredAt }) });
  return r.ok ? r.value : null;
}
