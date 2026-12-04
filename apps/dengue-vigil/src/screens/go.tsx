// DV-S9 Go to hospital now (U2-G05): the page behind the red pill. Red header with the title in both languages, the reasons
// recorded (or the no-reason line) with Q-003 and Q-008, call rows for verified numbers only (else the fallback line), and
// a row to the clinic card. No hospital names, distances or travel times. Every sentence is a catalog key.
import { makeTranslator, type Lang, type ScreenContext } from "@vigil/core";
import { withCore } from "@vigil/core/ui";
import { emergencyNumbers } from "../data/emergency.js";
import { clock12 } from "../logic/clock.js";
import { flaggedSigns, goNowReasons, type GoNowReason } from "../logic/goNow.js";
import { DemoTag, DraftMark, LangPill } from "./langBar.js";
import { Quote } from "./quote.js";
import { G } from "./today.js";

function Reasons(props: { ctx: ScreenContext; reasons: readonly GoNowReason[] }) {
  const { ctx, reasons } = props;
  const tz = ctx.vigil.clock.tzOffsetMin();
  const unsure = flaggedSigns(ctx.snapshot.events)?.unsure ?? [];
  const label = (r: GoNowReason): string =>
    r.kind === "sign" ? `${ctx.t(r.key)} \u00B7 ${ctx.t(unsure.includes(r.ref) ? "sign.answerUnsure" : "sign.answerYes")}` : ctx.t(r.key);
  return (
    <div class="dv-hospital-reasons">
      <h3 class="dv-hospital-caps">{ctx.t("dv.go.reasons")}</h3>
      {reasons.length === 0 ? (
        <p class="dv-hospital-none">{ctx.t("dv.go.none")}</p>
      ) : (
        <ul class="dv-hospital-list">
          {reasons.map((r) => (
            <li key={`${r.kind}-${r.ref}`}>
              <span>{label(r)}</span>
              <time>{clock12(r.at, tz, ctx.lang, ctx.fmt)}</time>
            </li>
          ))}
        </ul>
      )}
      <Quote ctx={ctx} id="Q-003" textKey="sign.seekCare" />
      {reasons.length === 0 ? <Quote ctx={ctx} id="Q-008" /> : null}
    </div>
  );
}

function HospitalNow(props: { ctx: ScreenContext; onClose: () => void; onLink: (tabId: string) => void }) {
  const { ctx } = props;
  const { t, fmt } = ctx;
  const other: Lang = ctx.lang === "en" ? "bn" : "en";
  const tOther = makeTranslator(other, withCore(ctx.vigil.config.catalogs), () => undefined);
  const reasons = goNowReasons(ctx.snapshot);
  const numbers = emergencyNumbers();
  const asOf = clock12(ctx.snapshot.now, ctx.vigil.clock.tzOffsetMin(), ctx.lang, fmt);
  return (
    <section class="dv-hospital" aria-labelledby="vk-help-title">
      <div class="dv-hospital-head">
        <div class="dv-toprow dv-top-inner">
          <button type="button" class="dv-hospital-back" aria-label={t("core.why.back")} onClick={props.onClose}>
            <G id="back" size={22} />
          </button>
          {ctx.setLang === undefined ? null : <LangPill lang={ctx.lang} setLang={ctx.setLang} catalogs={withCore(ctx.vigil.config.catalogs)} />}
        </div>
        <span class="dv-hospital-icon" aria-hidden="true">
          <G id="hospital" size={34} />
        </span>
        <h2 id="vk-help-title" lang={ctx.lang}>
          {t("help.title")}
        </h2>
        <p class="dv-hospital-other" lang={other}>
          {tOther("help.title")}
        </p>
        <p class="dv-hospital-bring">{t("dv.go.bring")}</p>
        {DemoTag({ t })}
        {DraftMark({ lang: ctx.lang, t })}
      </div>
      <Reasons ctx={ctx} reasons={reasons} />
      {numbers.length === 0 ? (
        <p class="dv-hospital-fallback">{t("help.fallback")}</p>
      ) : (
        <ul class="dv-hospital-rows">
          {numbers.map((n) => (
            <li key={n.number}>
              <a class="dv-hospital-row" href={`tel:${n.number}`}>
                <span class="dv-hospital-ic" aria-hidden="true">
                  <G id="phone" size={20} />
                </span>
                <span class="dv-hospital-tx">
                  <b>{t("dv.go.call", { n: fmt.number(Number(n.number)) })}</b>
                  <span>{t(n.labelKey)}</span>
                </span>
              </a>
              <small class="dv-src">
                <a href={n.citation.url} target="_blank" rel="noopener noreferrer">
                  {n.citation.sourceName}
                </a>
              </small>
            </li>
          ))}
        </ul>
      )}
      <ul class="dv-hospital-rows">
        <li>
          <button type="button" class="dv-hospital-row" onClick={() => props.onLink("card")}>
            <span class="dv-hospital-ic" aria-hidden="true">
              <G id="card" size={20} />
            </span>
            <span class="dv-hospital-tx">
              <b>{t("dv.card.open")}</b>
              <span>{t("dv.go.cardRow", { time: asOf })}</span>
            </span>
            <G id="chevron" size={20} class="dv-hospital-chev" />
          </button>
        </li>
      </ul>
    </section>
  );
}

/** `AppConfig.help.screen`: the whole page behind the urgent action. */
export function helpScreen(ctx: ScreenContext, api: { readonly onClose: () => void; readonly onLink: (tabId: string) => void }) {
  return <HospitalNow ctx={ctx} onClose={api.onClose} onLink={api.onLink} />;
}
