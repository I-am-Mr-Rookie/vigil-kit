import type { EventData, ScreenContext } from "@vigil/core";
import { useState } from "preact/hooks";

// Tap sizes only. No amount is suggested: the box starts empty and the caregiver enters what they measured.
const STEPS = [1, 5, 25] as const;

export function BottleSheet(props: { ctx: ScreenContext; onSubmit: (d: EventData) => void; onCancel: () => void }) {
  const { t, fmt } = props.ctx;
  const def = props.ctx.vigil.config.eventTypes.find((d) => d.type === "wh.feed_bottle");
  const af = def?.fields.find((f) => f.name === "amount");
  const lo = af !== undefined && "min" in af ? af.min : 0;
  const hi = af !== undefined && "max" in af ? af.max : 0;
  const [amount, setAmount] = useState<number | null>(null);
  const [unit, setUnit] = useState<string | null>(null);
  const bump = (by: number): void => setAmount((v) => Math.min(hi, Math.max(lo, (v ?? 0) + by)));
  const units = (() => {
    const f = def?.fields.find((x) => x.name === "unit");
    return f !== undefined && "options" in f ? f.options : [];
  })();
  const submit = (): void => {
    props.onSubmit({ ...(amount !== null ? { amount } : {}), ...(unit !== null ? { unit } : {}) });
  };
  return (
    <section class="vk-sheet vk-panel" aria-labelledby="wh-bottle-title">
      <h2 id="wh-bottle-title">{t("wh.type.feed_bottle")}</h2>
      <output class="vk-timer-num" aria-live="polite">
        {amount === null ? t("wh.bottle.none") : t("wh.bottle.amount", { v: fmt.number(amount), u: unit ?? "" })}
      </output>
      <div class="wh-steps">
        {STEPS.map((n) => (
          <div class="vk-row" key={n}>
            <button type="button" class="vk-btn" aria-label={`${t("wh.bottle.sub")} ${fmt.number(n)}`} onClick={() => bump(-n)}>
              {"\u2212"}{fmt.number(n)}
            </button>
            <button type="button" class="vk-btn" aria-label={`${t("wh.bottle.add")} ${fmt.number(n)}`} onClick={() => bump(n)}>
              +{fmt.number(n)}
            </button>
          </div>
        ))}
        <button type="button" class="vk-btn" onClick={() => setAmount(null)}>
          {t("wh.bottle.clear")}
        </button>
      </div>
      <fieldset class="vk-field">
        <legend>{t("wh.field.unit")}</legend>
        <div class="vk-row vk-wrap">
          {units.map((o) => (
            <button key={o} type="button" class="vk-btn" aria-pressed={unit === o} onClick={() => setUnit(o)}>
              {t(`wh.field.unit.${o}`)}
            </button>
          ))}
        </div>
      </fieldset>
      <div class="vk-row">
        <button type="button" class="vk-btn" onClick={props.onCancel}>
          {t("core.cancel")}
        </button>
        <button type="button" class="vk-btn vk-primary" onClick={submit}>
          {t("core.log.save")}
        </button>
      </div>
    </section>
  );
}
