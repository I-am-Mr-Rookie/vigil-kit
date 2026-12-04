import type { Citation, HelpConfig, Translate } from "@vigil/core";
import { enabledBlocks, type CitedBlock } from "../data/citedBlocks.js";

/** One cited block: optional lead line, the verbatim quote, and a link to the source page. */
export function Cited(props: { block: CitedBlock; t: Translate }) {
  const { block: b, t } = props;
  if (!b.citation) return null;
  return (
    <div class="wh-qc">
      {b.leadKey ? <p class="wh-note">{t(b.leadKey)}</p> : null}
      <blockquote class="wh-quote" lang={b.citation.quoteLang}>
        {b.citation.quote}
      </blockquote>
      <p class="wh-note wh-src">
        <a class="wh-src" href={b.citation.url} rel="noopener noreferrer" target="_blank">
          {b.citation.sourceName}
        </a>
      </p>
    </div>
  );
}

/**
 * Get help panel extras (QA-WH-G4 #3). The cited list stays short because only verified quotes ship,
 * so the panel also names its source and shows the verified "need a break" quotes.
 */
export function helpExtras(source: Citation | null): NonNullable<HelpConfig["extras"]> {
  return [
    ...(source !== null
      ? [
          {
            id: "wh.help.source",
            labelKey: "wh.help.source",
            render: (ctx: { t: Translate }) => (
              <p class="wh-note">
                {ctx.t("wh.help.source_note")}{" "}
                <a href={source.url} rel="noopener noreferrer" target="_blank">
                  {source.sourceName}
                </a>
              </p>
            ),
          },
        ]
      : []),
    {
      id: "wh.help.coping",
      labelKey: "wh.cb.coping_title",
      render: (ctx: { t: Translate }) => (
        <div>
          {enabledBlocks("coping").map((b) => (
            <Cited key={b.id} block={b} t={ctx.t} />
          ))}
        </div>
      ),
    },
  ];
}
