import { useEffect, useState } from "preact/hooks";
import type { Vigil } from "../src/app/createVigil.js";
import type { Translate } from "../src/i18n/catalog.js";
import { renderHandoffText, type HandoffSummary } from "../src/handoff/summary.js";
import { encodeBundle } from "../src/bundle/bundle.js";
import type { WatchId } from "../src/model/types.js";
import type { Formatter } from "../src/time/format.js";

/** Handoff text for the open watch, with a confirm button that records the handoff. */
export function HandoffView(props: { vigil: Vigil; watchId: WatchId; t: Translate; fmt: Formatter }) {
  const { vigil, watchId, t, fmt } = props;
  const [summary, setSummary] = useState<HandoffSummary | null>(null);
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    let live = true;
    void vigil.handoff(watchId).then((s) => live && setSummary(s));
    return () => {
      live = false;
    };
  }, [vigil, watchId]);
  if (summary === null) return null;
  const tz = -new Date(vigil.clock.now()).getTimezoneOffset();
  const text = [renderHandoffText(summary, fmt, t, { tzOffsetMin: tz }), ...(summary.extraLines ?? [])].join("\n");
  return (
    <section class="vk-panel" aria-labelledby="vk-handoff-title">
      <h2 id="vk-handoff-title">{t("core.handoff.title")}</h2>
      <pre style="white-space:pre-wrap;font:inherit">{text}</pre>
      {saved ? (
        <p role="status">{t("core.handoff.confirmed")}</p>
      ) : (
        <button
          type="button"
          class="vk-btn vk-primary"
          onClick={() => void vigil.confirmHandoff(summary).then((r) => r.ok && setSaved(true))}
        >
          {t("core.handoff.confirm")}
        </button>
      )}
    </section>
  );
}

/** File export and import of the watch log. Import merges; nothing is overwritten. */
export function TransferView(props: { vigil: Vigil; watchId: WatchId; t: Translate; fmt: Formatter }) {
  const { vigil, watchId, t, fmt } = props;
  const [msg, setMsg] = useState<string | null>(null);
  const save = async (): Promise<void> => {
    const b = await vigil.exportBundle([watchId]);
    const url = URL.createObjectURL(new Blob([encodeBundle(b)], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `${vigil.config.appId}-${b.exportedAt}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };
  const load = async (e: Event): Promise<void> => {
    const file = (e.currentTarget as HTMLInputElement).files?.[0];
    if (file === undefined) return;
    const r = await vigil.importBundle(await file.text());
    setMsg(r.ok ? t("core.transfer.done", { n: fmt.number(r.added) }) : t("core.transfer.fail"));
  };
  return (
    <section class="vk-panel">
      <h2>{t("core.nav.transfer")}</h2>
      <button type="button" class="vk-btn vk-primary-big" onClick={() => void save()}>
        {t("core.transfer.export")}
      </button>
      <label class="vk-btn vk-primary-big" style="display:flex;align-items:center;justify-content:center">
        {t("core.transfer.import")}
        <input type="file" accept="application/json,.json" style="position:absolute;opacity:0;width:1px;height:1px" onChange={(e) => void load(e)} />
      </label>
      {msg === null ? null : <p role="status">{msg}</p>}
    </section>
  );
}
