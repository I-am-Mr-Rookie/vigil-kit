// Top-bar parts drawn in the core top bar (UI v2 SK-8, DV-REVISION 4): the top row (language pill, patient name and
// illness day, people button) and, in Bangla, the "Bangla draft, under review" mark (DV-POL3, clinical-safety: unreviewed
// Bangla is flagged draft). The mark is on every Bangla screen; Today shows its own chip under the hero instead (CSS).
// Picking a language uses the core setter, which saves the pref (DV-LANG).
// `useHtmlLang` keeps the desktop context panel, which lives outside the app root, in step with <html lang>.
import { useEffect, useState } from "preact/hooks";
import { effectiveEvents, makeTranslator, type Catalogs, type Lang, type TopBarContext, type Translate } from "@vigil/core";
import { illnessDay } from "../events/illnessDay.js";
import { G } from "./today.js";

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

/** The top row: the other language's name, the patient with the illness day, and the people button. */
export function makeTopRow(catalogs: Catalogs) {
  const tr = (l: Lang) => makeTranslator(l, catalogs, () => undefined);
  return function TopRow(c: TopBarContext) {
    const other: Lang = c.lang === "en" ? "bn" : "en";
    const snap = c.ctx?.snapshot ?? null;
    const start = snap === null ? undefined : effectiveEvents(snap.events).filter((e) => e.type === "illness_start").pop();
    const day = snap === null || start === undefined ? null : illnessDay(start.occurredAt, snap.now);
    return (
      <div class="dv-toprow">
        <button type="button" class="dv-pill" lang={other} onClick={() => c.setLang(other)}>
          {tr(other)(other === "bn" ? "core.lang.bn" : "core.lang.en")}
        </button>
        <div class="dv-who">
          <span class="dv-who-name">{snap?.watch.label ?? c.t("app.title")}</span>
          {day === null || c.ctx === null ? null : <span class="dv-who-day">{c.t("dv.home.day", { n: c.ctx.fmt.number(day) })}</span>}
        </div>
        <button type="button" class="dv-circle" aria-label={c.t("dv.today.person")} disabled={c.ctx?.go === undefined} onClick={() => c.ctx?.go?.("core.subjects")}>
          <G id="person" size={22} />
        </button>
      </div>
    );
  };
}

/** The demo page only (`/demo/`, the `data-dv-demo` mark on <html>): the Demo label. On every screen that has a top bar. */
export function DemoTag(c: TopBarContext) {
  return document.documentElement.dataset["dvDemo"] === "1" ? <p class="dv-demotag">{c.t("dv.demo.tag")}</p> : null;
}

/** The second top-bar row: the Demo label on the demo page, and in Bangla the draft mark. */
export function TopBelow(c: TopBarContext) {
  return (
    <>
      {DemoTag(c)}
      {DraftMark(c)}
    </>
  );
}

/** Bangla only: the draft mark, as a second top-bar row. */
export function DraftMark(c: TopBarContext) {
  return c.lang === "bn" ? (
    <p class="dv-draftmark" lang="bn">
      {c.t("dv.lang.draftMark")}
    </p>
  ) : null;
}
