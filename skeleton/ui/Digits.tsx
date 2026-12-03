// Fixed-width digits (U2-R4.4, P-U2-7). Bangla digits have different advance widths in most fonts, so a ticking number
// jitters. Each digit goes in its own box of 0.62em, centered; separators and units pass through. A string with no
// Bangla digit keeps its text and relies on tabular-nums. Clusters are split with Intl.Segmenter, never by code unit.

/** Box width of one digit, in em. */
export const DIGIT_BOX_EM = 0.62;

const BN_DIGIT = /^[\u09E6-\u09EF]$/;
const LATIN_DIGIT = /^[0-9]$/;

export interface DigitCell {
  readonly text: string;
  /** True when the cell is a digit and gets a fixed box. */
  readonly digit: boolean;
}

/** Grapheme clusters of `text`. Falls back to code points where Intl.Segmenter is missing. */
export function graphemes(text: string): readonly string[] {
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    return Array.from(new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(text), (s) => s.segment);
  }
  return Array.from(text);
}

/** Splits a formatted string into cells; every Latin or Bangla digit is its own boxed cell. */
export function digitCells(text: string): readonly DigitCell[] {
  return graphemes(text).map((g) => ({ text: g, digit: BN_DIGIT.test(g) || LATIN_DIGIT.test(g) }));
}

/** First `max` grapheme clusters of `text`, with an ellipsis when cut. Never splits a conjunct or a vowel sign. */
export function truncateGraphemes(text: string, max: number): string {
  const parts = graphemes(text);
  return parts.length <= max ? text : parts.slice(0, Math.max(0, max)).join("") + "\u2026";
}

/** A number that updates on screen. The text stays one run of text; the boxes only fix each digit's width. */
export function Digits(props: { text: string; class?: string }) {
  const hasBangla = [...props.text].some((c) => BN_DIGIT.test(c));
  const cls = props.class === undefined ? "vk-digits" : `vk-digits ${props.class}`;
  if (!hasBangla) return <span class={cls}>{props.text}</span>;
  return (
    <span class={cls}>
      {digitCells(props.text).map((c, i) => (c.digit ? <span key={i} class="vk-digit">{c.text}</span> : c.text))}
    </span>
  );
}
