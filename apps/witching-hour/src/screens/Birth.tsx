import type { ScreenContext } from "@vigil/core";
import { useState } from "preact/hooks";
import { ageDays, ageWeeks, birthDateOf } from "../domain/ageBand.js";
import { errText } from "./util.js";

/** Optional, caregiver-entered. Used only to pre-fill the under-3-months question on the temperature sheet. */
export function BirthDate(props: { ctx: ScreenContext }) {
  const { vigil, snapshot, t, fmt } = props.ctx;
  const known = birthDateOf(snapshot.events);
  const [value, setValue] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const tz = vigil.clock.tzOffsetMin();
  const save = async (): Promise<void> => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
    if (!m) return setMsg(t("wh.birth.bad"));
    const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
    const r = await vigil.log({ watchId: snapshot.watch.id, type: "wh.profile", data: { birthY: y, birthM: mo, birthD: d } });
    if (!r.ok) return setMsg(r.error.code === "invalid" ? t("wh.birth.bad") : errText(t, r.error));
    // A date in the future is stored but ageBand() ignores it, so the caregiver is asked instead.
    setMsg(Date.UTC(y, mo - 1, d) > snapshot.now + tz * 60_000 ? t("wh.birth.bad") : null);
  };
  return (
    <section class="wh-card">
      <p class="wh-cap">{t("wh.birth.title")}</p>
      <p class="wh-note">{t("wh.birth.hint")}</p>
      <p class="wh-note">
        {known === null ? t("wh.birth.none") : t("wh.birth.age", { w: fmt.number(ageWeeks(ageDays(known, snapshot.now, tz))) })}
      </p>
      <label class="wh-field">
        <span>{t("wh.birth.title")}</span>
        <input class="wh-input" type="date" value={value} onInput={(e) => setValue(e.currentTarget.value)} />
      </label>
      {msg !== null ? <p class="wh-err" role="alert">{msg}</p> : null}
      <button type="button" class="vk-btn" onClick={() => void save()}>
        {t("wh.birth.save")}
      </button>
    </section>
  );
}
