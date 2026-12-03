// Extra entries in the Go to hospital now panel: the recorded reasons, and a link to the bilingual clinic card.
import type { ScreenContext } from "@vigil/core";
import { emergencyNumbers } from "../data/emergency.js";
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

/** Verified numbers only, each with its source link. The panel's fallback line stays below them. */
export function Numbers(ctx: ScreenContext) {
  const nums = emergencyNumbers();
  if (nums.length === 0) return <></>;
  return (
    <ul>
      {nums.map((n) => (
        <li key={n.number}>
          {ctx.t(n.labelKey)}: <a href={`tel:${n.number}`}>{n.number}</a>{" "}
          <small>
            <a href={n.citation.url} target="_blank" rel="noopener noreferrer">
              {n.citation.sourceName}
            </a>
          </small>
        </li>
      ))}
    </ul>
  );
}
