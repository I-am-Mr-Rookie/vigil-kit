import type { EventData, ScreenContext } from "@vigil/core";
import type { ComponentChildren } from "preact";
import { useLayoutEffect, useRef, useState } from "preact/hooks";
import { prefersReducedMotion } from "@vigil/core/ui";
import { ageBand, birthDateOf } from "../domain/ageBand.js";

// Form limits only, taken from the event type's own min and max. Not clinical numbers.
const START_DEG = 37; // wheel resting position only
const TENTHS_PER_DEG = 10;

const ITEM_PX = 50;
const SETTLE_MS = 90;

/** One scroll wheel (wh-app.html .col): snap scroll, tap a row, or arrow keys. A spinbutton with aria-valuenow. */
function Wheel(props: { label: string; value: number; min: number; max: number; show: (n: number) => string; set: (n: number) => void }) {
  const { value, min, max } = props;
  const items = Array.from({ length: max - min + 1 }, (_, i) => min + i);
  const col = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useLayoutEffect(() => {
    if (col.current) col.current.scrollTop = (value - min) * ITEM_PX;
  }, []);
  const to = (n: number): void => {
    const v = Math.min(max, Math.max(min, n));
    col.current?.scrollTo({ top: (v - min) * ITEM_PX, behavior: prefersReducedMotion() ? "auto" : "smooth" });
    props.set(v);
  };
  const settle = (): void => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const c = col.current;
      if (c) props.set(Math.min(max, Math.max(min, min + Math.round(c.scrollTop / ITEM_PX))));
    }, SETTLE_MS);
  };
  return (
    <div
      ref={col}
      class="wh-col"
      role="spinbutton"
      tabIndex={0}
      aria-label={props.label}
      aria-valuenow={value}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuetext={props.show(value)}
      onScroll={settle}
      onKeyDown={(e) => {
        if (e.key === "ArrowDown" || e.key === "ArrowRight") {
          e.preventDefault();
          to(value + 1);
        } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
          e.preventDefault();
          to(value - 1);
        }
      }}
    >
      <div class="wh-pad" aria-hidden="true" />
      {items.map((v) => (
        <div key={v} aria-hidden="true" class={v === value ? "on" : ""} onClick={() => to(v)}>
          {props.show(v)}
        </div>
      ))}
      <div class="wh-pad" aria-hidden="true" />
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
  const last = ctx.snapshot.events.filter((e) => e.type === "wh.temp" && typeof e.data["tenthsC"] === "number").pop();
  const startT = last !== undefined ? Number(last.data["tenthsC"]) : START_DEG * TENTHS_PER_DEG;
  const [deg, setDeg] = useState<number>(Math.floor(startT / TENTHS_PER_DEG));
  const [tenth, setTenth] = useState<number>(startT % TENTHS_PER_DEG);
  const [method, setMethod] = useState<string | null>(null);
  // Filled in from the caregiver-entered birth date when there is one. Still changeable.
  const [band, setBand] = useState<string | null>(() => ageBand(birthDateOf(ctx.snapshot.events), ctx.snapshot.now, ctx.vigil.clock.tzOffsetMin()));
  const total: number | null = deg * TENTHS_PER_DEG + tenth;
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
      <div class="wh-wheel">
        <div class="wh-band" aria-hidden="true" />
        <Wheel label={t("wh.temp.deg")} value={deg} min={Math.floor(lo / TENTHS_PER_DEG)} max={Math.floor(hi / TENTHS_PER_DEG) - 1} show={(n) => fmt.number(n)} set={setDeg} />
        <span class="wh-dotc" aria-hidden="true">.</span>
        <Wheel label={t("wh.temp.tenth")} value={tenth} min={0} max={TENTHS_PER_DEG - 1} show={(n) => fmt.number(n)} set={setTenth} />
        <span class="wh-unit" aria-hidden="true">{t("wh.temp.unit")}</span>
      </div>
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
