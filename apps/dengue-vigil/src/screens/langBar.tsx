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

/** The language pill: the other language's name, in that language. */
export function LangPill(props: { lang: Lang; setLang: (l: Lang) => void; catalogs: Catalogs }) {
  const other: Lang = props.lang === "en" ? "bn" : "en";
  const name = makeTranslator(other, props.catalogs, () => undefined)(other === "bn" ? "core.lang.bn" : "core.lang.en");
  return (
    <button type="button" class="dv-pill" lang={other} onClick={() => props.setLang(other)}>
      {name}
    </button>
  );
}

/** The round back button of the inner screens (Check, Go to hospital now): a 44 px circle with a chevron. */
export function BackCircle(props: { name: string; onBack: () => void; class?: string }) {
  return (
    <button type="button" class={props.class ?? "dv-circle"} aria-label={props.name} onClick={props.onBack}>
      <G id="back" size={22} />
    </button>
  );
}

const PERSON = "core.subjects";
const TITLE_KEY: Readonly<Record<string, string>> = { log: "dv.page.log", "core.more": "dv.page.more" };

/**
 * The top row (DESIGN-SPEC DV, the prototype's `.top`). Today: the other language, the patient with the illness day, the people
 * button. Check: back circle and language pill. Log and More: the page title and the people button. Go to hospital now draws its own
 * row inside its red header, so nothing is drawn for it here. Screens opened from More get the core's round back button.
 */
export function makeTopRow(catalogs: Catalogs) {
  return function TopRow(c: TopBarContext) {
    const screen = c.screen;
    if (screen?.help === true) return <></>;
    const person = (
      <button type="button" class="dv-circle" aria-label={c.t("dv.today.person")} disabled={c.ctx?.go === undefined} onClick={() => c.ctx?.go?.(PERSON)}>
        <G id="person" size={22} />
      </button>
    );
    const titleKey = screen === undefined ? undefined : TITLE_KEY[screen.id];
    if (titleKey !== undefined) {
      return (
        <div class="dv-toprow dv-top-title">
          <h1 class="dv-pt">{c.t(titleKey)}</h1>
          {person}
        </div>
      );
    }
    if (screen?.id === "signs") {
      return (
        <div class="dv-toprow dv-top-inner">
          <BackCircle name={c.t("core.nav.backTo", { place: c.t("dv.nav.today") })} onBack={() => c.ctx?.go?.("home")} />
          <LangPill lang={c.lang} setLang={c.setLang} catalogs={catalogs} />
        </div>
      );
    }
    const snap = c.ctx?.snapshot ?? null;
    const start = snap === null ? undefined : effectiveEvents(snap.events).filter((e) => e.type === "illness_start").pop();
    const day = snap === null || start === undefined ? null : illnessDay(start.occurredAt, snap.now);
    return (
      <div class="dv-toprow">
        <LangPill lang={c.lang} setLang={c.setLang} catalogs={catalogs} />
        <div class="dv-who">
          <span class="dv-who-name">{snap?.watch.label ?? c.t("app.title")}</span>
          {day === null || c.ctx === null ? null : <span class="dv-who-day">{c.t("dv.home.day", { n: c.ctx.fmt.number(day) })}</span>}
        </div>
        {person}
      </div>
    );
  };
}

/** The demo page only (`/demo/`, the `data-dv-demo` mark on <html>): the Demo label. On every screen that has a top bar. */
export function DemoTag(c: Pick<TopBarContext, "t">) {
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
export function DraftMark(c: Pick<TopBarContext, "lang" | "t">) {
  return c.lang === "bn" ? (
    <p class="dv-draftmark" lang="bn">
      {c.t("dv.lang.draftMark")}
    </p>
  ) : null;
}
