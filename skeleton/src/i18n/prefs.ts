import type { JsonValue } from "../model/types.js";
import type { Lang } from "../time/format.js";

/** The slice of `EventStore` that language settings need. Injected, so i18n never depends on the log. */
export interface MetaStore {
  getMeta<T extends JsonValue>(key: string): Promise<T | null>;
  setMeta(key: string, v: JsonValue): Promise<void>;
}

export type DigitStyle = "native" | "western";
export interface LangPrefs {
  readonly lang: Lang;
  readonly digits: DigitStyle;
}

export const LANG_META_KEY = "core.lang";
export const DIGITS_META_KEY = "core.digits";

/** Reads the caregiver's language and digit style from meta. Unknown values fall back to the defaults. */
export async function loadLangPrefs(store: MetaStore, defaultLang: Lang): Promise<LangPrefs> {
  const lang = await store.getMeta<string>(LANG_META_KEY);
  const digits = await store.getMeta<string>(DIGITS_META_KEY);
  return {
    lang: lang === "en" || lang === "bn" ? lang : defaultLang,
    digits: digits === "native" || digits === "western" ? digits : "native",
  };
}

export function saveLang(store: MetaStore, lang: Lang): Promise<void> {
  return store.setMeta(LANG_META_KEY, lang);
}

export function saveDigits(store: MetaStore, digits: DigitStyle): Promise<void> {
  return store.setMeta(DIGITS_META_KEY, digits);
}
