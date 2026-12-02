import type { Translate } from "../i18n/catalog.js";
import { MINUTES_PER_HOUR, MS_PER_MINUTE, PAD_WIDTH } from "../constants.js";
import type { Duration, Instant } from "../model/types.js";

export type Lang = "en" | "bn";

export interface Formatter {
  relative(from: Instant, now: Instant): string;
  absolute(at: Instant, tzOffsetMin: number): string;
  duration(d: Duration): string;
  number(n: number): string;
}

const BN_DIGITS = "\u09E6\u09E7\u09E8\u09E9\u09EA\u09EB\u09EC\u09ED\u09EE\u09EF";

/** Replaces ASCII digits with Bangla digits. Other characters stay. */
function toBangla(s: string): string {
  return s.replace(/[0-9]/g, (d) => BN_DIGITS.charAt(d.charCodeAt(0) - "0".charCodeAt(0)));
}

/**
 * Keys used (supplied by `coreCatalogs` or the app): core.time.now, core.time.ago {d}, core.time.ahead {d},
 * core.unit.h, core.unit.min. Digit style "native" uses Bangla digits when lang is "bn"; English is always Western.
 */
export function makeFormatter(lang: Lang, digits: "native" | "western", t: Translate): Formatter {
  const digit = (s: string): string => (lang === "bn" && digits === "native" ? toBangla(s) : s);
  const pad = (n: number): string => String(n).padStart(PAD_WIDTH, "0");
  const duration = (d: Duration): string => {
    const totalMin = Math.floor(Math.max(0, d) / MS_PER_MINUTE);
    const h = Math.floor(totalMin / MINUTES_PER_HOUR);
    const m = totalMin % MINUTES_PER_HOUR;
    const min = `${digit(h > 0 ? pad(m) : String(m))} ${t("core.unit.min")}`;
    return h > 0 ? `${digit(String(h))} ${t("core.unit.h")} ${min}` : min;
  };
  return {
    duration,
    number: (n) => digit(String(n)),
    relative: (from, now) => {
      const diff = now - from;
      if (Math.abs(diff) < MS_PER_MINUTE) return t("core.time.now");
      const d = duration(Math.abs(diff) as Duration);
      return diff > 0 ? t("core.time.ago", { d }) : t("core.time.ahead", { d });
    },
    absolute: (at, tzOffsetMin) => {
      const x = new Date(at + tzOffsetMin * MS_PER_MINUTE);
      const date = `${x.getUTCFullYear()}-${pad(x.getUTCMonth() + 1)}-${pad(x.getUTCDate())}`;
      return digit(`${date} ${pad(x.getUTCHours())}:${pad(x.getUTCMinutes())}`);
    },
  };
}
