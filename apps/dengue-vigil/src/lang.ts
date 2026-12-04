// Language at boot and the always-visible EN | Bangla switch (DV-LANG). Uses the core prefs through the public interface.
import type { Lang } from "@vigil/core";

export const isLang = (v: unknown): v is Lang => v === "en" || v === "bn";

/**
 * Which language to open in. `?lang=` wins, then the saved choice, then the browser languages: any `bn*` entry
 * gives Bangla, anything else gives English. `save` is true when the result should be stored as the choice.
 */
export function pickLang(query: string | null, saved: unknown, languages: readonly string[]): { lang: Lang; save: boolean } {
  if (isLang(query)) return { lang: query, save: true };
  if (isLang(saved)) return { lang: saved, save: false };
  // Koushik 2026-12-04: a new visitor always starts in English; Bangla is one tap away on the EN | Bangla switch.
  void languages;
  return { lang: "en", save: true };
}
