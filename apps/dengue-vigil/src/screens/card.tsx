// DV-S10 Clinic card (U2-G06): a document for the doctor. English title as written, Bangla under it; each row has the
// English label with the Bangla label under it and the recorded value on the right. Recorded facts only, no interpretation
// words. The Bangla side is a draft and says so in a chip. Copy card text and Print are buttons under the card.
import { useState } from "preact/hooks";
import type { ComponentChildren } from "preact";
import { asDuration, effectiveEvents, type Instant, makeFormatter, makeTranslator, type Lang, type ScreenContext, type Translate } from "@vigil/core";
import { withCore } from "@vigil/core/ui";
import { emergencyNumbers } from "../data/emergency.js";
import { buildClinicCard, renderClinicText } from "../logic/clinicCard.js";
import { clock12, dayOfWeek, weekdayShort } from "../logic/clock.js";
import { G } from "./today.js";

function Row(props: { en: string; bn: string; children: ComponentChildren }) {
  return (
    <div class="dv-kv">
      <div class="dv-kk">
        <span lang="en">{props.en}</span>
        <small lang="bn">{props.bn}</small>
      </div>
      <div class="dv-vv">{props.children}</div>
    </div>
  );
}

/** The card as plain text, English then Bangla (what Copy card text puts on the clipboard). */
function clinicText(ctx: ScreenContext): string {
  const card = buildClinicCard(ctx.snapshot);
  const tz = ctx.vigil.clock.tzOffsetMin();
  const cat = withCore(ctx.vigil.config.catalogs);
  const side = (lang: Lang): string => {
    const tr = makeTranslator(lang, cat, () => undefined);
    return renderClinicText(card, tr, makeFormatter(lang, lang === "bn" ? "native" : "western", tr), tz);
  };
  return [side("en"), side("bn")].join("\n\n");
}

/** The round copy button in the top bar (the prototype's second circle on the clinic card). */
export function ClinicCopyCircle(props: { ctx: ScreenContext }) {
  const { ctx } = props;
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      class="dv-circle dv-noprint"
      aria-label={copied ? ctx.t("dv.card.copied") : ctx.t("dv.card.copy")}
      onClick={() => void navigator.clipboard?.writeText(clinicText(ctx)).then(() => setCopied(true))}
    >
      <G id="copy" size={20} />
    </button>
  );
}

export function ClinicCard(ctx: ScreenContext) {
  const card = buildClinicCard(ctx.snapshot);
  const { fmt, t } = ctx;
  const tz = ctx.vigil.clock.tzOffsetMin();
  const cat = withCore(ctx.vigil.config.catalogs);
  const side = (lang: Lang) => {
    const tr = makeTranslator(lang, cat, () => undefined);
    return { lang, t: tr, text: renderClinicText(card, tr, makeFormatter(lang, lang === "bn" ? "native" : "western", tr), tz) };
  };
  const en = side("en");
  const bn = side("bn");
  const [copied, setCopied] = useState(false);
  const numbers = emergencyNumbers();
  const none = t("dv.card.none");
  // Weekday and clock time, as on the prototype ("Tue 8:40 pm"), in the language of the screen.
  const at = (i: Instant | null): string => (i === null ? none : `${weekdayShort(ctx.lang, dayOfWeek(i, tz))} ${clock12(i, tz, ctx.lang, fmt)}`);
  const pair = (k: string): { en: string; bn: string } => ({ en: en.t(k), bn: bn.t(k) });
  const row = (k: string, value: ComponentChildren) => {
    const l = pair(k);
    return (
      <Row en={l.en} bn={l.bn}>
        {value}
      </Row>
    );
  };
  const lastTemp = effectiveEvents(ctx.snapshot.events)
    .filter((e) => e.type === "temperature" && e.occurredAt <= ctx.snapshot.now)
    .pop();
  const tv = lastTemp === undefined ? NaN : Number(lastTemp.data["value"]);
  const tempText = Number.isFinite(tv) && lastTemp !== undefined ? `${fmt.number(Math.floor(tv / 10))}.${fmt.number(tv % 10)} \u00B0${String(lastTemp.data["unit"] ?? "C")} \u00B7 ${clock12(lastTemp.occurredAt, tz, ctx.lang, fmt)}` : none;
  const signs = card.signs;
  const bi = (tr: (l: Lang) => Translate, key: string, extra?: string): ComponentChildren => (
    <>
      <span lang="en">{tr("en")(key)}{extra === undefined ? "" : ` (${en.t(extra)})`}</span>
      <small lang="bn">{tr("bn")(key)}{extra === undefined ? "" : ` (${bn.t(extra)})`}</small>
    </>
  );
  const tr = (l: Lang): Translate => (l === "en" ? en.t : bn.t);
  return (
    <section class="dv dv-card" aria-labelledby="dv-card-title">
      <h1 id="dv-card-title" class="dv-pt" lang="en">
        {en.t("dv.card.title")}
      </h1>
      <p class="dv-cap dv-bncap" lang="bn">
        {bn.t("dv.card.title")} {"\u00B7"} {clock12(card.asOf, tz, "bn", makeFormatter("bn", "native", bn.t))}
      </p>
      <p class="dv-draftmark dv-draft-pending" lang={ctx.lang}>
        {t("dv.lang.draftMark")}
      </p>
      <div class="dv-paper">
        <Row en={en.t("dv.card.patient")} bn={bn.t("dv.card.patient")}>
          {ctx.snapshot.watch.label}
        </Row>
        {row("dv.card.feverStart", at(card.feverStartAt))}
        {row("dv.card.day", card.day === null ? none : fmt.number(card.day))}
        {card.feverBreakAt === null ? null : row("dv.card.feverBreak", at(card.feverBreakAt))}
        {row("dv.home.lastCheck", at(card.lastCheckAt))}
        {row("dv.log.temperature", tempText)}
        {row("dv.card.lastUrine", at(card.lastUrineAt))}
        {row("dv.card.longestGap", card.longestUrineGapMs === null ? none : fmt.duration(asDuration(card.longestUrineGapMs)))}
        {row("dv.card.vomit24", fmt.number(card.vomit24h))}
        {row("dv.card.vomit6", fmt.number(card.vomit6h))}
        {row("dv.card.blood", card.bloodSeen ? t("sign.answerYes") : none)}
        {row(
          "dv.card.signs",
          signs === null || signs.ids.length === 0
            ? none
            : signs.ids.map((id) => (
                <p key={id} class="dv-vv-line">
                  {bi(tr, `sign.${id}`, signs.unsure.includes(id) ? "sign.answerUnsure" : undefined)}
                </p>
              )),
        )}
        {row(
          "dv.card.alerts",
          card.alerts.length === 0
            ? none
            : card.alerts.map((a) => (
                <p key={a.id} class="dv-vv-line">
                  {bi(tr, a.messageKey)}
                </p>
              )),
        )}
      </div>
      {numbers.length === 0 ? <p class="dv-cap">{t("help.fallback")}</p> : null}
      <p class="dv-cap">{t("dv.go.bring")}</p>
      <div class="dv-card-actions dv-noprint">
        <button
          type="button"
          class="dv-ghost"
          onClick={() => void navigator.clipboard?.writeText(clinicText(ctx)).then(() => setCopied(true))}
        >
          <G id="copy" size={20} />
          {copied ? t("dv.card.copied") : t("dv.card.copy")}
        </button>
        <button type="button" class="dv-ghost" onClick={() => globalThis.print()}>
          {t("dv.card.print")}
        </button>
      </div>
    </section>
  );
}



