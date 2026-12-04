import type { Citation, ScreenContext } from "@vigil/core";
import { FALLBACK_GLYPHS, Glyph } from "@vigil/core/ui";

/**
 * Get help now (wh-app.html scrHelp): red header with back, the verified quotes, the "not a full list" line,
 * the local emergency number button and the source row. No phone numbers (none verified for this app).
 */
export function HelpScreen(props: { ctx: ScreenContext; items: ReadonlyArray<{ id: string; textKey: string; citation: Citation | null }>; source: Citation | null; onClose: () => void }) {
  const { t } = props.ctx;
  return (
    <section class="vk-panel wh-help-page" aria-labelledby="vk-help-title">
      <div class="vk-help-head">
        <button type="button" class="vk-help-back" aria-label={t("wh.help.back")} onClick={props.onClose}>
          <Glyph d={FALLBACK_GLYPHS["back"]} size={22} />
        </button>
        <h2 id="vk-help-title">{t("help.title")}</h2>
        <p class="vk-help-lead">{t("wh.lead.nhs")}</p>
      </div>
      <ul>
        {props.items.map((i) => (
          <li key={i.id}>
            <span class="vk-help-q">{t(i.textKey)}</span>
            {i.citation !== null ? <span class="vk-help-src">{i.citation.sourceName}</span> : null}
          </li>
        ))}
      </ul>
      <p class="wh-notfull">{t("help.notfull")}</p>
      <a class="vk-btn wh-wide wh-ghostbtn wh-call" href="tel:">
        {t("wh.help.local")}
      </a>
      {props.source !== null ? (
        <a class="wh-srcrow" href={props.source.url} rel="noopener noreferrer" target="_blank">
          <span class="wh-tx">
            <b>{t("wh.help.source")}</b>
            <span>{t("wh.help.src_cap")}</span>
          </span>
          <span class="wh-srcrow-ico" aria-hidden="true" />
        </a>
      ) : null}
    </section>
  );
}
