import type { ScreenContext } from "@vigil/core";
import { useState } from "preact/hooks";
import { ageDays, ageWeeks, birthDateOf } from "../domain/ageBand.js";
import { errText } from "./util.js";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;

/**
 * Settings, app part (wh-app.html scrSettings): the title, the Baby group (birth date row that opens the date box, and the age),
 * and the Language row. Core draws the Screen choice (Auto, Day, Night); CSS puts it between Baby and Language.
 * The birth date is optional and caregiver-entered. It only pre-fills the under-3-months question on the temperature sheet.
 */
export function BirthDate(props: { ctx: ScreenContext }) {
  const { vigil, snapshot, t, fmt } = props.ctx;
  const known = birthDateOf(snapshot.events);
  const [open, setOpen] = useState(false);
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
    const future = Date.UTC(y, mo - 1, d) > snapshot.now + tz * 60_000;
    setMsg(future ? t("wh.birth.bad") : null);
    if (!future) setOpen(false);
  };
  const shown = known === null ? t("wh.set.none") : `${MONTHS[known.m - 1] ?? ""} ${fmt.number(known.d)}`;
  const weeks = known === null ? null : ageWeeks(ageDays(known, snapshot.now, tz));
  const other = props.ctx.lang === "en" ? "bn" : "en";
  return (
    <>
      <h1 class="wh-pt wh-set-title">{t("wh.page.settings")}</h1>
      <p class="wh-cap2 wh-set-cap">{t("wh.set.baby")}</p>
      <div class="wh-grp2 wh-set-baby">
        <button type="button" class="wh-setrow" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          <span class="wh-tx">
            <b>{t("wh.birth.title")}</b>
            <span>{t("wh.birth.hint")}</span>
          </span>
          <em>{shown}</em>
          <span class="wh-chev" aria-hidden="true" />
        </button>
        {open ? (
          <div class="wh-setedit">
            <label class="wh-field">
              <span>{t("wh.birth.title")}</span>
              <input class="wh-input" type="date" value={value} onInput={(e) => setValue(e.currentTarget.value)} />
            </label>
            {msg !== null ? <p class="wh-err" role="alert">{msg}</p> : null}
            <button type="button" class="vk-btn" onClick={() => void save()}>
              {t("wh.birth.save")}
            </button>
          </div>
        ) : null}
        <div class="wh-setrow">
          <span class="wh-tx">
            <b>{t("wh.set.age")}</b>
          </span>
          <em>{weeks === null ? t("wh.set.none") : weeks === 1 ? t("wh.top.week1") : t("wh.top.weeks", { w: fmt.number(weeks) })}</em>
        </div>
      </div>
      <div class="wh-grp2 wh-set-lang">
        <button type="button" class="wh-setrow" data-lang-row onClick={() => props.ctx.setLang?.(other)}>
          <span class="wh-tx">
            <b>{t("core.lang.label")}</b>
          </span>
          <em>{t(`core.lang.${props.ctx.lang}`)}</em>
          <span class="wh-chev" aria-hidden="true" />
        </button>
      </div>
    </>
  );
}
