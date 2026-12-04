// DV-S8b Temperature sheet (U2-K06): two wheels, whole degrees then tenths, in the existing field range (30.0 to 113.0 in
// tenths, shared by C and F). No typing. The wheels start at the last temperature logged in that unit, else at a plain
// starting position; neither is a clinical value. The sheet never reads or labels the value. Save logs it at once.
import { useLayoutEffect, useRef, useState } from "preact/hooks";
import type { ComponentChildren } from "preact";
import type { ScreenContext, VigilEvent } from "@vigil/core";
import { effectiveEvents } from "@vigil/core";
import { Segmented, Sheet, prefersReducedMotion } from "@vigil/core/ui";
import { logNow } from "./common.js";

type Unit = "C" | "F";
const ITEM_PX = 50;
const SETTLE_MS = 90;
const FIELD_MIN = 300;
const FIELD_MAX = 1130;
/** Whole-degree choices per unit. Both sit inside the event field range. */
const WHOLE: Readonly<Record<Unit, readonly number[]>> = {
  C: Array.from({ length: 16 }, (_, i) => 30 + i),
  F: Array.from({ length: 28 }, (_, i) => 86 + i),
};
/** Where the wheels rest when there is nothing logged yet: a starting position only. */
const START: Readonly<Record<Unit, number>> = { C: 370, F: 980 };
const TENTHS = Array.from({ length: 10 }, (_, i) => i);

const clampTenths = (v: number): number => Math.min(FIELD_MAX, Math.max(FIELD_MIN, v));

/** The last logged temperature in `unit`, in tenths, or the starting position. */
export function startTenths(events: readonly VigilEvent[], unit: Unit): number {
  const last = effectiveEvents(events)
    .filter((e) => e.type === "temperature" && e.data["unit"] === unit && typeof e.data["value"] === "number")
    .pop();
  const v = last === undefined ? START[unit] : Number(last.data["value"]);
  const whole = WHOLE[unit];
  return clampTenths(Math.min((whole[whole.length - 1] ?? 0) * 10 + 9, Math.max((whole[0] ?? 0) * 10, v)));
}

function Wheel(props: { label: string; items: readonly number[]; index: number; show: (v: number) => string; onIndex: (i: number) => void }) {
  const col = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useLayoutEffect(() => {
    if (col.current) col.current.scrollTop = props.index * ITEM_PX;
  }, []);
  const to = (i: number): void => {
    const c = Math.max(0, Math.min(props.items.length - 1, i));
    col.current?.scrollTo({ top: c * ITEM_PX, behavior: prefersReducedMotion() ? "auto" : "smooth" });
    props.onIndex(c);
  };
  const settle = (): void => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const c = col.current;
      if (c) props.onIndex(Math.max(0, Math.min(props.items.length - 1, Math.round(c.scrollTop / ITEM_PX))));
    }, SETTLE_MS);
  };
  return (
    <div
      ref={col}
      class="dv-col"
      role="listbox"
      tabIndex={0}
      aria-label={props.label}
      aria-activedescendant={`dv-wh-${props.label}-${props.index}`}
      onScroll={settle}
      onKeyDown={(e) => {
        if (e.key === "ArrowDown") {
          e.preventDefault();
          to(props.index + 1);
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          to(props.index - 1);
        }
      }}
    >
      <div class="dv-pad" aria-hidden="true" />
      {props.items.map((v, i) => (
        <div key={v} id={`dv-wh-${props.label}-${i}`} role="option" aria-selected={i === props.index} class={i === props.index ? "on" : ""} onClick={() => to(i)}>
          {props.show(v)}
        </div>
      ))}
      <div class="dv-pad" aria-hidden="true" />
    </div>
  );
}

function TempBody(props: { ctx: ScreenContext; onSave: (value: number, unit: Unit) => void }) {
  const { ctx } = props;
  const { t, fmt } = ctx;
  const [unit, setUnit] = useState<Unit>("C");
  const [tenths, setTenths] = useState(() => startTenths(ctx.snapshot.events, "C"));
  const whole = WHOLE[unit];
  const wi = Math.max(0, whole.indexOf(Math.floor(tenths / 10)));
  const ti = tenths % 10;
  const set = (w: number, f: number): void => setTenths(clampTenths((whole[w] ?? 0) * 10 + f));
  const shown = `${fmt.number(Math.floor(tenths / 10))}.${fmt.number(tenths % 10)} \u00B0${unit}`;
  return (
    <div class="dv-temp">
      <Segmented
        label={t("ev.unit")}
        options={[
          { id: "C" as Unit, label: "\u00B0C" },
          { id: "F" as Unit, label: "\u00B0F" },
        ]}
        value={unit}
        onChange={(u) => {
          setUnit(u);
          setTenths(startTenths(ctx.snapshot.events, u));
        }}
      />
      <div class="dv-wheel" key={unit}>
        <div class="dv-band" aria-hidden="true" />
        <Wheel label={t("dv.temp.whole")} items={whole} index={wi} show={(v) => fmt.number(v)} onIndex={(i) => set(i, ti)} />
        <span class="dv-dotc" aria-hidden="true">
          .
        </span>
        <Wheel label={t("dv.temp.tenth")} items={TENTHS} index={ti} show={(v) => fmt.number(v)} onIndex={(i) => set(wi, i)} />
        <span class="dv-unit2" aria-hidden="true">
          {"\u00B0"}
          {unit}
        </span>
      </div>
      <button type="button" class="dv-primary" onClick={() => props.onSave(tenths, unit)}>
        {t("dv.temp.save", { v: shown })}
      </button>
    </div>
  );
}

/** The sheet. Controlled by the screen that opens it; `after` runs once the temperature is saved. */
export function TempSheet(props: { ctx: ScreenContext; open: boolean; onClose: () => void; after?: () => void }): ComponentChildren {
  const { ctx } = props;
  return (
    <Sheet id="dv-temp" title={ctx.t("dv.log.temperature")} open={props.open} onClose={props.onClose}>
      {props.open ? (
        <TempBody
          ctx={ctx}
          onSave={(value, unit) => {
            void logNow(ctx, "temperature", { value, unit }).then(() => props.after?.());
            props.onClose();
          }}
        />
      ) : null}
    </Sheet>
  );
}
