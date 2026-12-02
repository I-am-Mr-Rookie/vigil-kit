// Shared screen parts: alert stack with "Why am I seeing this?", undo bar, and a logging helper.
import type { ComponentChildren } from "preact";
import { useState } from "preact/hooks";
import type { Alert, EventData, ScreenContext, VigilEvent } from "@vigil/core";
import { AlertStack, UndoBar, WhyView } from "@vigil/core/ui";

/** Wraps a screen: urgent alerts pinned above content, a Why view, and an undo bar for the last log. */
export function Frame(props: { ctx: ScreenContext; undo: VigilEvent | null; onUndone: () => void; children: ComponentChildren }) {
  const { ctx } = props;
  const [why, setWhy] = useState<Alert | null>(null);
  const open = ctx.snapshot.eval.alerts.filter((a) => a.state !== "resolved" && a.severity !== "info");
  if (why) return <WhyView alert={why} t={ctx.t} onBack={() => setWhy(null)} />;
  return (
    <div>
      <AlertStack
        alerts={open}
        t={ctx.t}
        onAck={(a) => void ctx.vigil.acknowledge(ctx.snapshot.watch.id, a.id)}
        onWhy={setWhy}
      />
      {props.children}
      {props.undo ? (
        <UndoBar event={props.undo} t={ctx.t} onUndo={(e) => void ctx.vigil.undo(e.id).then(props.onUndone)} onExpire={props.onUndone} />
      ) : null}
    </div>
  );
}

/** Logs one event now. Returns the stored event, or null when the log refused it. */
export async function logNow(ctx: ScreenContext, type: string, data: EventData = {}): Promise<VigilEvent | null> {
  const r = await ctx.vigil.log({ watchId: ctx.snapshot.watch.id, type, data });
  return r.ok ? r.value : null;
}
