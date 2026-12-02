import { createContext, type Context } from "preact";
import { useContext } from "preact/hooks";
import type { Vigil } from "../src/app/createVigil.js";
import type { Translate } from "../src/i18n/catalog.js";
import type { DigitStyle } from "../src/i18n/prefs.js";
import type { WatchId } from "../src/model/types.js";
import type { Formatter, Lang } from "../src/time/format.js";

/** What `mountApp` gives every app screen. Screens also receive the same values in their `ScreenContext`. */
export interface VigilUi {
  readonly vigil: Vigil;
  readonly watchId: WatchId;
  readonly t: Translate;
  readonly fmt: Formatter;
  readonly lang: Lang;
  readonly digits: DigitStyle;
}

export const VigilContext: Context<VigilUi | null> = createContext<VigilUi | null>(null);

/** Vigil handle, translator, formatter and language for the current watch. Call inside a screen. */
export function useVigil(): VigilUi {
  const v = useContext(VigilContext);
  if (v === null) throw new Error("useVigil: render inside mountApp");
  return v;
}
