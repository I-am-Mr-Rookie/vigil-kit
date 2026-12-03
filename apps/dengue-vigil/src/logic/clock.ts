// Day and time words for the Today screen (DV-REVISION 4): the seven-day strip, "Tue 8:40 pm" and "3:10 am". Pure: the
// caller passes the time zone offset from the injected clock. Weekday names and Bangla day periods are plain UI words.
import type { Formatter, Instant, Lang } from "@vigil/core";

const MS_PER_MINUTE = 60_000;
const MS_PER_DAY = 86_400_000;

const WEEKDAYS: Readonly<Record<Lang, readonly string[]>> = {
  en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
  bn: ["রবি", "সোম", "মঙ্গল", "বুধ", "বৃহ", "শুক্র", "শনি"],
};

/** Bangla word for the part of the day: night 0-3 and 20-23, dawn 4-5, morning 6-11, noon 12-14, afternoon 15-17, evening 18-19. */
function banglaPeriod(h: number): string {
  if (h < 4) return "রাত";
  if (h < 6) return "ভোর";
  if (h < 12) return "সকাল";
  if (h < 15) return "দুপুর";
  if (h < 18) return "বিকাল";
  if (h < 20) return "সন্ধ্যা";
  return "রাত";
}

/** Day of the week, 0 = Sunday, in the caregiver's time zone. */
export function dayOfWeek(at: Instant | number, tzOffsetMin: number): number {
  return new Date(at + tzOffsetMin * MS_PER_MINUTE).getUTCDay();
}

/** Short weekday name ("Tue", "মঙ্গল"). */
export function weekdayShort(lang: Lang, dow: number): string {
  return WEEKDAYS[lang][((dow % 7) + 7) % 7] ?? "";
}

/** "3:10 am" in English; "রাত ৩:১০" in Bangla (digits follow the formatter's digit style). */
export function clock12(at: Instant | number, tzOffsetMin: number, lang: Lang, fmt: Formatter): string {
  const x = new Date(at + tzOffsetMin * MS_PER_MINUTE);
  const h = x.getUTCHours();
  const m = x.getUTCMinutes();
  const h12 = h % 12 === 0 ? 12 : h % 12;
  const mm = `${m < 10 ? fmt.number(0) : ""}${fmt.number(m)}`;
  const hm = `${fmt.number(h12)}:${mm}`;
  return lang === "bn" ? `${banglaPeriod(h)} ${hm}` : `${hm} ${h < 12 ? "am" : "pm"}`;
}

export interface StripCell {
  readonly n: number;
  /** Weekday label: two letters in English ("Su"), the short name in Bangla. */
  readonly weekday: string;
  readonly kind: "past" | "today" | "later";
}

/**
 * Seven cells. Illness day 1 is the first cell while the illness is at most 7 days old; later the window moves so that
 * today stays inside it. Each cell's weekday follows from the illness start instant.
 */
export function stripCells(day: number, startAt: Instant | number, tzOffsetMin: number, lang: Lang): StripCell[] {
  const first = day <= 7 ? 1 : day - 3;
  return Array.from({ length: 7 }, (_, i) => {
    const n = first + i;
    const name = weekdayShort(lang, dayOfWeek(startAt + (n - 1) * MS_PER_DAY, tzOffsetMin));
    return { n, weekday: lang === "en" ? name.slice(0, 2) : name, kind: n < day ? "past" : n === day ? "today" : "later" };
  });
}
