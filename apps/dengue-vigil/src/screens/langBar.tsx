// Top bar on every screen, first run included: app name and the EN | Bangla switch. Each option is named in its own
// language. It lives outside the core shell (the shell has no top slot), so it follows <html lang>, which the core
// keeps in step with Settings. Picking here saves the core language pref and reloads, so the core boots in that language.
// In Bangla it also carries the "Bangla draft, under review" mark (DV-POL3, clinical-safety: unreviewed Bangla is
// flagged draft), so the mark is on every Bangla screen. Shape (pencil, dashed outline) plus words, not color.
import { render } from "preact";
import { useEffect, useState } from "preact/hooks";
import { makeTranslator, type Catalogs, type Lang, type Translate } from "@vigil/core";
import { saveLang, type MetaStore } from "@vigil/core/ui";

const htmlLang = (): Lang => (document.documentElement.lang === "bn" ? "bn" : "en");

/** The language on <html>, kept in step with Settings and the top bar; also sets the document title. */
export function useHtmlLang(catalogs: Catalogs): { lang: Lang; tr: (l: Lang) => Translate } {
  const tr = (l: Lang) => makeTranslator(l, catalogs, () => undefined);
  const [lang, setLang] = useState<Lang>(htmlLang);
  useEffect(() => {
    const sync = (): void => {
      const l = htmlLang();
      setLang(l);
      document.title = tr(l)("app.title");
    };
    sync();
    const mo = new MutationObserver(sync);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    return () => mo.disconnect();
  }, []);
  return { lang, tr };
}

function LangBar(props: { meta: MetaStore; catalogs: Catalogs }) {
  const { lang, tr } = useHtmlLang(props.catalogs);
  const t = tr(lang);
  const pick = async (l: Lang): Promise<void> => {
    if (l === lang) return;
    await saveLang(props.meta, l);
    location.reload();
  };
  return (
    <>
      <span class="dv-top-name">{t("app.title")}</span>
      <div class="dv-lang" role="group" aria-label={t("core.lang.label")}>
        {(["en", "bn"] as const).map((l) => (
          <button key={l} type="button" class="vk-btn" lang={l} aria-pressed={l === lang} onClick={() => void pick(l)}>
            {l === lang ? (
              <svg class="dv-lang-check" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
                <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            ) : null}
            {tr(l)(`core.lang.${l}`)}
          </button>
        ))}
      </div>
      {lang === "bn" ? (
        <p class="dv-draftmark" lang="bn">
          {t("dv.lang.draftMark")}
        </p>
      ) : null}
    </>
  );
}

export function mountLangBar(el: HTMLElement, meta: MetaStore, catalogs: Catalogs): void {
  render(<LangBar meta={meta} catalogs={catalogs} />, el);
}
