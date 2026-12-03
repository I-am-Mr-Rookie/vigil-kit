// Top-bar parts drawn in the core top bar (UI v2 SK-8): the wordmark, the বাংলা | EN switch and, in Bangla, the
// "Bangla draft, under review" mark (DV-POL3, clinical-safety: unreviewed Bangla is flagged draft), so the mark is on
// every Bangla screen. Picking a language uses the core setter, which saves the pref (DV-LANG).
// `useHtmlLang` keeps the desktop context panel, which lives outside the app root, in step with <html lang>.
import { useEffect, useState } from "preact/hooks";
import { makeTranslator, type Catalogs, type Lang, type TopBarContext, type Translate } from "@vigil/core";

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

/** 24 px ring mark (two arcs) and the app name in the language in use. */
export function Wordmark(c: TopBarContext) {
  return (
    <span class="dv-wordmark">
      <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false">
        <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="3" opacity="0.2" />
        <path d="M12 3a9 9 0 0 1 8.2 12.7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" />
      </svg>
      <span class="dv-top-name">{c.t("app.title")}</span>
    </span>
  );
}

/** বাংলা | EN, each option in its own language. The chosen side is a raised thumb with a check mark (shape, not colour). */
export function makeLangSwitch(catalogs: Catalogs) {
  const tr = (l: Lang) => makeTranslator(l, catalogs, () => undefined);
  return function LangSwitch(c: TopBarContext) {
    return (
      <div class="dv-lang" role="group" aria-label={c.t("core.lang.label")}>
        {(["bn", "en"] as const).map((l) => (
          <button
            key={l}
            type="button"
            class="vk-btn"
            lang={l}
            aria-label={l === "en" ? tr("en")("core.lang.en") : undefined}
            aria-pressed={l === c.lang}
            onClick={() => l !== c.lang && c.setLang(l)}
          >
            {l === c.lang ? (
              <svg class="dv-lang-check" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
                <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            ) : null}
            {l === "en" ? tr("en")("dv.lang.short.en") : tr("bn")("core.lang.bn")}
          </button>
        ))}
      </div>
    );
  };
}

/** Bangla only: the draft mark, as a second top-bar row. */
export function DraftMark(c: TopBarContext) {
  return c.lang === "bn" ? (
    <p class="dv-draftmark" lang="bn">
      {c.t("dv.lang.draftMark")}
    </p>
  ) : null;
}
