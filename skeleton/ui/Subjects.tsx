import { useState } from "preact/hooks";
import type { SubjectAlerts, Vigil } from "../src/app/createVigil.js";
import type { Translate } from "../src/i18n/catalog.js";
import type { WatchId } from "../src/model/types.js";
import type { Severity } from "../src/rules/types.js";
import { SeverityMark } from "./Alerts.js";

const RANK: Readonly<Record<Severity, number>> = { urgent: 0, due: 1, info: 2 };

/** Worst severity among open or seen alerts, or null when none. */
export const worstSeverity = (s: SubjectAlerts): Severity | null =>
  s.alerts.reduce<Severity | null>((w, a) => (w === null || RANK[a.severity] < RANK[w] ? a.severity : w), null);

/** One chip per watched person: name plus a shape and word for the worst alert. Targets are 56 px high. */
export function SubjectBar(props: {
  all: readonly SubjectAlerts[];
  current: WatchId;
  t: Translate;
  onPick: (id: WatchId) => void;
  onAdd: () => void;
}) {
  const { t } = props;
  return (
    <div role="group" class="vk-row vk-subjects" aria-label={t("core.subject.nav")} style="flex-wrap:wrap;gap:8px">
      {props.all.map((s) => {
        const w = worstSeverity(s);
        return (
          <button
            key={s.watch.id}
            type="button"
            class="vk-btn"
            style="min-height:56px;min-width:56px"
            aria-current={s.watch.id === props.current ? "true" : undefined}
            onClick={() => props.onPick(s.watch.id)}
          >
            <strong>{s.watch.label}</strong>
            {w === null ? null : <SeverityMark severity={w} t={t} />}
          </button>
        );
      })}
      <button type="button" class="vk-btn" style="min-height:56px;min-width:56px" onClick={props.onAdd}>
        {"+ "}
        {t("core.subject.add")}
      </button>
    </div>
  );
}

/** Settings block: rename and remove the open person. Remove asks once. */
export function SubjectManage(props: { vigil: Vigil; watchId: WatchId; label: string; canRemove: boolean; t: Translate; onRemoved: () => void }) {
  const { t } = props;
  const [name, setName] = useState(props.label);
  const [ask, setAsk] = useState(false);
  return (
    <section class="vk-panel vk-col" aria-label={t("core.subject.nav")}>
      <label>
        {t("core.subject.name")}
        <input value={name} onInput={(e) => setName((e.currentTarget as HTMLInputElement).value)} />
      </label>
      <button type="button" class="vk-btn" style="min-height:56px" onClick={() => void props.vigil.renameWatch(props.watchId, name)}>
        {t("core.subject.rename")}
      </button>
      {props.canRemove ? (
        ask ? (
          <>
            <p>{t("core.subject.removeBody")}</p>
            <button
              type="button"
              class="vk-btn"
              style="min-height:56px"
              onClick={() => void props.vigil.deleteWatch(props.watchId).then(props.onRemoved)}
            >
              {t("core.subject.remove")}
            </button>
            <button type="button" class="vk-btn" style="min-height:56px" onClick={() => setAsk(false)}>
              {t("core.cancel")}
            </button>
          </>
        ) : (
          <button type="button" class="vk-btn" style="min-height:56px" onClick={() => setAsk(true)}>
            {t("core.subject.remove")}
          </button>
        )
      ) : null}
    </section>
  );
}
