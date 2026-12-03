import type { LogError, ScreenContext, Translate } from "@vigil/core";

export const defOf = (ctx: ScreenContext, type: string) => ctx.vigil.config.eventTypes.find((d) => d.type === type);

export function errText(t: Translate, e: LogError): string {
  switch (e.code) {
    case "future":
      return t("wh.err.future");
    case "invalid":
      return t("wh.err.invalid");
    case "storage":
      return t("wh.err.storage");
    default:
      return t("wh.err.generic");
  }
}
