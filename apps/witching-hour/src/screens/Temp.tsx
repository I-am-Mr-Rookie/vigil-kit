import type { EventData, ScreenContext } from "@vigil/core";
import type { ComponentChildren } from "preact";
import { useState } from "preact/hooks";
import { ageBand, birthDateOf } from "../domain/ageBand.js";

// Form limits only, taken from the event type's own min and max. Not clinical numbers.
const START_DEG = 37;
const TENTHS_PER_DEG = 10;

function Step(props: { label: string; value: number | null; min: number; max: number; show: (n: number) => string; set: (n: number) => void }) {
  const { value, min, max } = props;
  const clamp = (n: number): number => Math.min(max, Math.max(min, n));
  return (
    <div role="group" aria-label={props.label}>
      <div class="wh-cap">{props.label}</div>
      <div class="wh-stepper">
        <button type="button" class="vk-btn" aria-label={`${props.label} -`} onClick={() => props.set(value === null ? clamp(START_DEG) : clamp(value - 1))}>
          {"\u2212"}
        </button>
        <output class="wh-stepv">
          {value === null ? "\u2013" : props.show(value)}
        </output>
        <button type="button" class="vk-btn" aria-label={`${props.label} +`} onClick={() => props.set(value === null ? clamp(START_DEG) : clamp(value + 1))}>
          +
        </button>
      </div>
    </div>
  );
}

/** Whole degrees plus tenths, so nobody taps 80 times. Saves one `tenthsC` number. */
export function TempSheet(props: { ctx: ScreenContext; onSubmit: (d: EventData) => void; onCancel: () => void; when?: ComponentChildren }) {
  const { ctx } = props;
  const { t, fmt } = ctx;
  const def = ctx.vigil.config.eventTypes.find((d) => d.type === "wh.temp");
  const tf = def?.fields.find((f) => f.name === "tenthsC");
  const lo = tf !== undefined && "min" in tf ? tf.min : 0;
  const hi = tf !== undefined && "max" in tf ? tf.max : 0;
  const [deg, setDeg] = useState<number | null>(null);
  const [tenth, setTenth] = useState<number | null>(null);
  const [method, setMethod] = useState<string | null>(null);
  // Filled in from the caregiver-entered birth date when there is one. Still changeable.
  const [band, setBand] = useState<string | null>(() => ageBand(birthDateOf(ctx.snapshot.events), ctx.snapshot.now, ctx.vigil.clock.tzOffsetMin()));
  const total = deg === null ? null : deg * TENTHS_PER_DEG + (tenth ?? 0);
  const ok = total !== null && total >= lo && total <= hi && method !== null && band !== null;
  const options = (name: string): readonly string[] => {
    const f = def?.fields.find((x) => x.name === name);
    return f !== undefined && "options" in f ? f.options : [];
  };
  const choice = (name: string, cur: string | null, set: (v: string) => void) => (
    <fieldset class="vk-field wh-choice">
      <legend>{t(`wh.field.${name}`)}</legend>
      <div class="wh-chips">
        {options(name).map((o) => (
          <button key={o} type="button" class="wh-chip" aria-pressed={cur === o} onClick={() => set(o)}>
            {t(`wh.field.${name}.${o}`)}
          </button>
        ))}
      </div>
    </fieldset>
  );
  return (
    <section class="vk-sheet vk-panel" aria-labelledby="wh-temp-title">
      <h2 id="wh-temp-title">{t("wh.type.temp")}</h2>
      <p class="wh-note">{t("wh.temp.hint")}</p>
      <div class="wh-temp-steps">
        <Step label={t("wh.temp.deg")} value={deg} min={Math.floor(lo / TENTHS_PER_DEG)} max={Math.floor(hi / TENTHS_PER_DEG)} show={(n) => fmt.number(n)} set={setDeg} />
        <Step label={t("wh.temp.tenth")} value={tenth ?? (deg === null ? null : 0)} min={0} max={TENTHS_PER_DEG - 1} show={(n) => fmt.number(n)} set={(n) => setTenth(Math.min(TENTHS_PER_DEG - 1, Math.max(0, n === START_DEG ? 0 : n)))} />
      </div>
      {total !== null ? <p role="status" class="wh-tempval">{t("wh.temp.value", { v: `${fmt.number(Math.floor(total / TENTHS_PER_DEG))}.${fmt.number(total % TENTHS_PER_DEG)}` })}</p> : null}
      {choice("ageBand", band, setBand)}
      {choice("method", method, setMethod)}
      {props.when}
      <button
        type="button"
        class="vk-btn vk-primary wh-wide"
        disabled={!ok}
        onClick={() => total !== null && method !== null && band !== null && props.onSubmit({ tenthsC: total, method, ageBand: band })}
      >
        {total !== null ? t("wh.sheet.saveTemp", { v: `${fmt.number(Math.floor(total / TENTHS_PER_DEG))}.${fmt.number(total % TENTHS_PER_DEG)} \u00b0C` }) : t("core.log.save")}
      </button>
      <button type="button" class="wh-anyway" onClick={props.onCancel}>
        {t("core.cancel")}
      </button>
    </section>
  );
}
