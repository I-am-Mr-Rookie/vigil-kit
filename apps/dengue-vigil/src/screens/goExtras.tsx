// Extra entries in the Go to hospital now panel: the recorded reasons, and a link to the bilingual clinic card.
import type { ScreenContext } from "@vigil/core";
import { goNowReasons } from "../logic/goNow.js";

export function Reasons(ctx: ScreenContext) {
  const reasons = goNowReasons(ctx.snapshot);
  if (reasons.length === 0) return <p>{ctx.t("dv.card.noReasons")}</p>;
  return (
    <ul>
      {reasons.map((r) => (
        <li key={`${r.kind}-${r.ref}`}>{ctx.t(r.key)}</li>
      ))}
    </ul>
  );
}
