// Desktop context panel (DV-POL3): what the app is, what it does and does not do, the seek-care line, and demo links
// for judges. CSS shows it only on wide screens; on a phone it is display:none. Follows <html lang> like the top bar.
// App words only: no clinical claim, no threshold, no quote.
import { render } from "preact";
import type { Catalogs, Lang } from "@vigil/core";
import { useHtmlLang } from "./langBar.js";

function Context(props: { catalogs: Catalogs }) {
  const { lang, tr } = useHtmlLang(props.catalogs);
  const t = tr(lang);
  const demo = (l: Lang) => (
    <li>
      <a href={`./?lang=${l}`} lang={l}>
        {tr(l)(`core.lang.${l}`)} <code lang="en">?lang={l}</code>
      </a>
    </li>
  );
  return (
    <>
      <h2 id="dv-ctx-title">{t("app.title")}</h2>
      <p>{t("dv.ctx.what")}</p>
      <h3>{t("core.firstrun.does")}</h3>
      <p>{t("app.does")}</p>
      <h3>{t("core.firstrun.doesNot")}</h3>
      <p>{t("app.doesNot")}</p>
      <p class="dv-ctx-care">
        <strong>{t("app.seekCare")}</strong>
      </p>
      <h3>{t("dv.ctx.demo")}</h3>
      <ul>
        {demo("en")}
        {demo("bn")}
      </ul>
    </>
  );
}

export function mountContext(el: HTMLElement, catalogs: Catalogs): void {
  render(<Context catalogs={catalogs} />, el);
}
