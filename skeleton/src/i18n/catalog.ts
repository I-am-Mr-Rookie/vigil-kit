import type { Lang } from "../time/format.js";

export type ReviewStatus = "source-verbatim" | "reviewed" | "draft";
export interface CatalogEntry {
  readonly text: string;
  readonly status: ReviewStatus;
  readonly clinical?: boolean;
}
export type Catalog = Readonly<Record<string, CatalogEntry>>;
export type Catalogs = Readonly<Record<Lang, Catalog>>;
export type Translate = (key: string, params?: Readonly<Record<string, string | number>>) => string;

export function makeTranslator(lang: Lang, catalogs: Catalogs, onMissing: (key: string) => void): Translate {
  return (key, params) => {
    const entry = catalogs[lang][key];
    if (entry === undefined) {
      onMissing(key);
      return key;
    }
    if (params === undefined) return entry.text;
    return entry.text.replace(/\{(\w+)\}/g, (m, name: string) => String(params[name] ?? m));
  };
}

/** Keys present in one language and absent in the other. */
export function missingKeys(catalogs: Catalogs): readonly { lang: Lang; key: string }[] {
  const out: { lang: Lang; key: string }[] = [];
  const langs: readonly Lang[] = ["en", "bn"];
  for (const lang of langs) {
    for (const other of langs) {
      if (other === lang) continue;
      for (const key of Object.keys(catalogs[other])) {
        if (catalogs[lang][key] === undefined) out.push({ lang, key });
      }
    }
  }
  return out;
}

/** True iff a shown clinical key is still a draft. */
export function pendingReview(catalogs: Catalogs, lang: Lang, keysShown: readonly string[]): boolean {
  return keysShown.some((k) => {
    const e = catalogs[lang][k];
    return e !== undefined && e.clinical === true && e.status === "draft";
  });
}
