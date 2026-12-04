import type { EventData, ScreenContext } from "@vigil/core";
import type { ComponentChildren } from "preact";
import { useState } from "preact/hooks";

// Tap sizes only (wh-app.html: 10 ml or 0.5 oz a tap). The amount starts at the last bottle logged, else 90 ml (UI2-WH2 item 7).
const STEP: Readonly<Record<string, number>> = { ml: 10, oz: 0.5 };
const START = 90;

export function BottleSheet(props: { ctx: ScreenContext; onSubmit: (d: EventData) => void; onCancel: () => void; when?: ComponentChildren }) {
  const { t, fmt } = props.ctx;
  const def = props.ctx.vigil.config.eventTypes.find((d) => d.type === "wh.feed_bottle");
  const af = def?.fields.find((f) => f.name === "amount");
  const lo = af !== undefined && "min" in af ? af.min : 0;
  const hi = af !== undefined && "max" in af ? af.max : 0;
  const last = props.ctx.snapshot.events.filter((e) => e.type === "wh.feed_bottle" && typeof e.data["amount"] === "number").pop();
  const [amount, setAmount] = useState<number | null>(last !== undefined ? Number(last.data["amount"]) : START);
  const [unit, setUnit] = useState<string | null>(last !== undefined && typeof last.data["unit"] === "string" ? last.data["unit"] : "ml");
  const bump = (by: number): void => setAmount((v) => Math.min(hi, Math.max(lo, Math.round(((v ?? 0) + by) * 10) / 10)));
  const units = (() => {
    const f = def?.fields.find((x) => x.name === "unit");
    return f !== undefined && "options" in f ? f.options : [];
  })();
  const submit = (): void => {
    props.onSubmit({ ...(amount !== null ? { amount } : {}), ...(unit !== null ? { unit } : {}) });
  };
  const unitLabel = unit ?? "";
  return (
    <section class="vk-sheet vk-panel wh-bsheet" aria-labelledby="wh-bottle-title">
      <div class="wh-sheet-hd">
        <h2 id="wh-bottle-title">{t("wh.type.feed_bottle")}</h2>
        <div class="wh-segp" role="group" aria-label={t("wh.field.unit")}>
          {units.map((o) => (
            <button key={o} type="button" aria-pressed={unit === o} onClick={() => {
              if (o !== unit) setAmount(o === "oz" ? 3 : START);
              setUnit(o);
            }}>
              {t(`wh.field.unit.${o}`)}
            </button>
          ))}
        </div>
      </div>
      <div class="wh-amount">
        <button type="button" class="wh-stepbtn" aria-label={t("wh.bottle.sub")} onClick={() => bump(-(STEP[unitLabel] ?? 10))}>
          {"\u2212"}
        </button>
        <div class="wh-amtv">
          <div class="wh-bigamt" aria-hidden="true">
            {amount === null ? "\u2013" : fmt.number(amount)}
            {amount !== null && unitLabel !== "" ? <i>{unitLabel}</i> : null}
          </div>
          <output class="wh-amtcap" aria-live="polite">
            <span class="wh-sr">{amount === null ? t("wh.bottle.none") : t("wh.bottle.amount", { v: fmt.number(amount), u: unitLabel })}</span>
            <span aria-hidden="true">{t("wh.bottle.measured")}</span>
          </output>
        </div>
        <button type="button" class="wh-stepbtn" aria-label={t("wh.bottle.add")} onClick={() => bump(STEP[unitLabel] ?? 10)}>
          +
        </button>
      </div>
      {props.when}
      <button type="button" class="vk-btn vk-primary wh-wide" onClick={submit}>
        {amount === null ? t("core.log.save") : t("wh.sheet.logBottle", { v: `${fmt.number(amount)} ${unitLabel}`.trim() })}
      </button>
      <button type="button" class="wh-anyway" onClick={props.onCancel}>
        {t("core.cancel")}
      </button>
    </section>
  );
}