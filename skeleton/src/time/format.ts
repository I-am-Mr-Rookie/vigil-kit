import { notImplemented } from "../internal.js";
import type { Translate } from "../i18n/catalog.js";
import type { Duration, Instant } from "../model/types.js";

export type Lang = "en" | "bn";

export interface Formatter {
  relative(from: Instant, now: Instant): string;
  absolute(at: Instant, tzOffsetMin: number): string;
  duration(d: Duration): string;
  number(n: number): string;
}
export function makeFormatter(_lang: Lang, _digits: "native" | "western", _t: Translate): Formatter {
  return notImplemented("makeFormatter");
}
