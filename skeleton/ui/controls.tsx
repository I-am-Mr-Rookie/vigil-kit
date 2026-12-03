// UI v2 controls (DESIGN-SPEC SK-6): primary and secondary buttons, chips, segmented control, rows and pill rows.
// Props only: every label, glyph and tone comes from the app. Styles are in styles.ts (`frameCss`).
import type { ComponentChildren } from "preact";
import { FALLBACK_GLYPHS, Glyph } from "./Frame.js";

const cls = (base: string, extra: string | undefined): string => (extra === undefined || extra === "" ? base : `${base} ${extra}`);

/**
 * Primary button: 56 tall, accent fill, 20 px icon before the label. A disabled primary stays focusable and says so
 * (`aria-disabled="true"`); a tap on it does nothing. It turns enabled with a 200 ms colour fade (no fade under reduced motion).
 */
export function PrimaryButton(props: { label: ComponentChildren; glyph?: string | undefined; disabled?: boolean; class?: string; onPress: () => void }) {
  const off = props.disabled === true;
  return (
    <button type="button" class={cls("vk-c-primary", props.class)} aria-disabled={off ? "true" : undefined} onClick={() => (off ? undefined : props.onPress())}>
      {props.glyph === undefined ? null : <Glyph d={props.glyph} size={20} />}
      <span>{props.label}</span>
    </button>
  );
}

/** Secondary button: transparent (or `surface` with `onSurface`), 1.5 px inside border, text colour. */
export function SecondaryButton(props: { label: ComponentChildren; glyph?: string | undefined; onSurface?: boolean; class?: string; onPress: () => void }) {
  return (
    <button type="button" class={cls(props.onSurface === true ? "vk-c-secondary is-surface" : "vk-c-secondary", props.class)} onClick={props.onPress}>
      {props.glyph === undefined ? null : <Glyph d={props.glyph} size={20} />}
      <span>{props.label}</span>
    </button>
  );
}

/** Chip: 40 tall with a 48 px hit area, 16 px icon. `glass` is for chips drawn over an illustration. */
export function Chip(props: { label: ComponentChildren; glyph?: string | undefined; glass?: boolean; pressed?: boolean; class?: string; onPress: () => void }) {
  return (
    <button
      type="button"
      class={cls(props.glass === true ? "vk-chip is-glass" : "vk-chip", props.class)}
      aria-pressed={props.pressed === undefined ? undefined : props.pressed}
      onClick={props.onPress}
    >
      {props.glyph === undefined ? null : <Glyph d={props.glyph} size={16} />}
      <span>{props.label}</span>
    </button>
  );
}

export interface ControlOption<T extends string | number> {
  readonly id: T;
  readonly label: string;
  /** Language of the label, when it differs from the page (for example a language switch). */
  readonly lang?: string;
}

/** Segmented control: one choice of a few, always one selected. The selected item is raised and `aria-pressed`. */
export function Segmented<T extends string>(props: { label: string; options: readonly ControlOption<T>[]; value: T; onChange: (v: T) => void }) {
  return (
    <div class="vk-seg" role="group" aria-label={props.label}>
      {props.options.map((o) => (
        <button key={o.id} type="button" class="vk-seg-item" lang={o.lang} aria-pressed={o.id === props.value} onClick={() => (o.id === props.value ? undefined : props.onChange(o.id))}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** Row (More sheets): 60 tall, 40 x 40 icon tile, title, optional subtitle, chevron, divider. `tone` picks the tile colours. */
export function Row(props: { id: string; title: string; subtitle?: string | undefined; glyph: string | undefined; tone?: string | undefined; onPress: () => void }) {
  return (
    <button type="button" class="vk-mrow" data-row={props.id} onClick={props.onPress}>
      <span class="vk-mrow-tile" data-tone={props.tone}>
        <Glyph d={props.glyph} />
      </span>
      <span class="vk-mrow-text">
        <span class="vk-mrow-title">{props.title}</span>
        {props.subtitle === undefined ? null : <span class="vk-mrow-sub">{props.subtitle}</span>}
      </span>
      <Glyph d={FALLBACK_GLYPHS["chevron"]} size={18} class="vk-mrow-chev" />
    </button>
  );
}

function PillRow<T extends string | number>(props: { label: string; options: readonly ControlOption<T>[]; value: T | null; class?: string | undefined; onPick: (v: T) => void }) {
  return (
    <div class={cls("vk-pills", props.class)} role="group" aria-label={props.label}>
      {props.options.map((o) => {
        const on = o.id === props.value;
        return (
          <button key={String(o.id)} type="button" class="vk-pill" lang={o.lang} aria-pressed={on} onClick={() => props.onPick(o.id)}>
            {on ? <Glyph d={FALLBACK_GLYPHS["tick"]} size={16} /> : null}
            <span>{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}

/** "When" row: equal pills, one always selected (the caller passes Now as the starting value). */
export function WhenRow<T extends string>(props: { label: string; options: readonly ControlOption<T>[]; value: T; class?: string; onChange: (v: T) => void }) {
  return <PillRow label={props.label} options={props.options} value={props.value} class={props.class} onPick={props.onChange} />;
}

/**
 * Choice row (for example a check interval the caregiver copies from their own plan): the same pills, but nothing is
 * selected until the caregiver picks. There is no default prop on purpose; `value` is `null` until a pick.
 */
export function ChoiceRow<T extends string | number>(props: { label: string; options: readonly ControlOption<T>[]; value: T | null; class?: string; onChange: (v: T) => void }) {
  return <PillRow label={props.label} options={props.options} value={props.value} class={props.class} onPick={props.onChange} />;
}
