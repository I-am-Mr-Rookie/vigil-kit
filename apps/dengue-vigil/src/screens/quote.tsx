// A verified quote with its source link: the verbatim source-language text, the source name and locator. In Bangla a
// labelled DRAFT rendering follows, only when the catalog has one for this quote (`textKey`). Nothing is shown for a
// quote that is not verified.
import type { ScreenContext } from "@vigil/core";
import { CITATIONS } from "../data/citations.js";
import { BN_OFFICIAL } from "../data/warningSigns.js";
import { bn } from "../i18n/bn.js";

export function Quote(props: { ctx: ScreenContext; id: string; textKey?: string; card?: boolean }) {
  const c = CITATIONS[props.id];
  if (!c?.verified) return null;
  const { ctx } = props;
  return (
    <blockquote class={props.card === true ? "dv-quote dv-quote-card" : "dv-quote"}>
      <p lang={c.quoteLang}>{c.quote}</p>
      <cite>
        <a href={c.url} target="_blank" rel="noopener noreferrer">
          {c.sourceName}
        </a>
        , {c.locator}
      </cite>
      {ctx.lang === "bn" && props.textKey !== undefined ? (
        <p class="dv-draft" lang="bn">
          <strong>{ctx.t("dv.quote.draft")}</strong> {ctx.t(props.textKey)}
        </p>
      ) : null}
    </blockquote>
  );
}

// A source missing from the registry table arrives as its raw id ("S-017"); show the official site's host instead.
const sourceLabel = (name: string, url: string): string => (/^S-\d+$/.test(name) ? new URL(url).hostname : name);

/** A link to the official Bangla source for a sign, or a DRAFT tag when the Bangla is our translation. */
export function SignSource(props: { id: string; draft: string }) {
  const c = CITATIONS[BN_OFFICIAL[props.id] ?? ""];
  if (c?.verified === true)
    return (
      <small class="dv-src">
        {" "}
        <a href={c.url} target="_blank" rel="noopener noreferrer">
          {sourceLabel(c.sourceName, c.url)}
        </a>
      </small>
    );
  return bn[`sign.${props.id}`]?.status === "draft" ? <small class="dv-src"> [{props.draft}]</small> : null;
}
