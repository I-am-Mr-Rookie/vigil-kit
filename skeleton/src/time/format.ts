import type { Translate } from "../i18n/catalog.js";
import { MS_PER_HOUR, MS_PER_MINUTE } from "../constants.js";
import type { Duration, Instant } from "../model/types.js";

export type Lang = "en" | "bn";

export interface Formatter {
  relative(from: Instant, now: Instant): string;
  absolute(at: Instant, tzOffsetMin: number): string;
  duration(d: Duration): string;
  number(n: number): string;
}
const BN_DIGITS = "০১২৩৪৫৬৭৮৯";

/** English fallbacks, used only when the app catalog lacks the key (the translator then returns the key itself). */
const FALLBACK: Readonly<Record<Lang, Readonly<Record<string, string>>>> = {
  en: {
    "core.time.now": "just now",
    "core.time.minAgo": "{n} min ago",
    "core.time.hourAgo": "{h} h {m} min ago",
    "core.time.min": "{n} min",
    "core.time.hour": "{h} h {m} min",
  },
  bn: {
    "core.time.now": "এইমাত্র",
    "core.time.minAgo": "{n} মিনিট আগে",
    "core.time.hourAgo": "{h} ঘণ্টা {m} মিনিট আগে",
    "core.time.min": "{n} মিনিট",
    "core.time.hour": "{h} ঘণ্টা {m} মিনিট",
  },
};

const pad = (n: number): string => String(n).padStart(2, "0");

/**
 * Display only. No computation reads this output (P-SK-9): it takes epoch ms and an offset and returns text.
 * Relative text uses whole minutes, rounded down, and never goes negative.
 * shortcut: no grouping separators and no Intl, so output is identical on every engine; add Intl if apps need grouping.
 */
export function makeFormatter(_lang: Lang, _digits: "native" | "western", _t: Translate): Formatter {
  const native = (s: string): string =>
    _lang === "bn" && _digits === "native" ? s.replace(/\d/g, (d) => BN_DIGITS.charAt(Number(d))) : s;
  const text = (key: string, params: Readonly<Record<string, string | number>>): string => {
    const asked = _t(key, params);
    if (asked !== key) return asked;
    const raw = FALLBACK[_lang][key] ?? key;
    return raw.replace(/\{(\w+)\}/g, (m, name: string) => String(params[name] ?? m));
  };
  const shown = (params: Readonly<Record<string, number>>): Record<string, string> =>
    Object.fromEntries(Object.entries(params).map(([k, v]) => [k, native(String(v))]));
  const span = (d: number, now: string, minKey: string, hourKey: string): string => {
    const ms = Math.max(0, Math.floor(d));
    if (ms < MS_PER_MINUTE && now !== "") return text(now, {});
    if (ms < MS_PER_HOUR) return text(minKey, shown({ n: Math.floor(ms / MS_PER_MINUTE) }));
    return text(hourKey, shown({ h: Math.floor(ms / MS_PER_HOUR), m: Math.floor((ms % MS_PER_HOUR) / MS_PER_MINUTE) }));
  };
  return {
    relative: (from, now) => span(now - from, "core.time.now", "core.time.minAgo", "core.time.hourAgo"),
    duration: (d) => span(d, "", "core.time.min", "core.time.hour"),
    absolute: (at, tzOffsetMin) => {
      const d = new Date(at + tzOffsetMin * MS_PER_MINUTE);
      const date = `${String(d.getUTCFullYear())}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
      return native(`${date} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`);
    },
    number: (n) => native(String(n)),
  };
}
