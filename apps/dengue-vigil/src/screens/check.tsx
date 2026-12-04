// DV-S7 check, DV-S7b end of the list and DV-S7c check saved (U2-G02 to G04). One card per registry item with Yes, No and
// Not sure. A Yes or Not sure saves the check at once (complete: false) and opens Go to hospital now. Save is for a check
// with every item answered. The check never ends in the saved screen after a Yes or Not sure. Every sentence is a catalog
// key; the quotes come from the verified registry through <Quote>.
import { useRef, useState } from "preact/hooks";
import { makeTranslator, type Lang, type ScreenContext } from "@vigil/core";
import { withCore } from "@vigil/core/ui";
import { CITATIONS } from "../data/citations.js";
import { ENABLED_SIGN_ITEM_IDS as IDS } from "../data/warningSigns.js";
import { signCheckData, type SignAnswer } from "../logic/checks.js";
import { clock12 } from "../logic/clock.js";
import { logNow } from "./common.js";
import { storedEvery } from "./interval.js";
import { Quote, SignSource } from "./quote.js";
import { Bati, G } from "./today.js";

type Answers = Readonly<Record<string, SignAnswer>>;
/** The answers given so far, per watch. They survive a visit to Go to hospital now and back, and go once the check is saved. */
const DRAFTS = new Map<string, Answers>();
const TOAST_MS = 3200;

const reduced = (): boolean => document.documentElement.dataset["motion"] === "reduced" || matchMedia("(prefers-reduced-motion: reduce)").matches;

/** One answer pill. The selected pill is filled with ink; only No shows the tick (it draws in). Never red. */
function Answer(props: { label: string; on: boolean; tick: boolean; onPress: () => void }) {
  return (
    <button type="button" class="dv-ans" aria-pressed={props.on} onClick={props.onPress}>
      {props.on && props.tick ? (
        <svg class="dv-tick" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
          <path d="M5 12.5l4.5 4.5L19 7.5" />
        </svg>
      ) : null}
      {props.label}
    </button>
  );
}

function ItemCard(props: { ctx: ScreenContext; id: string; n: number; value: SignAnswer | undefined; miss: boolean; other: Lang; tOther: (k: string) => string; onPick: (v: SignAnswer) => void }) {
  const { ctx, id } = props;
  const { t, fmt } = ctx;
  const key = `sign.${id}`;
  const num = (props.n < 10 ? fmt.number(0) : "") + fmt.number(props.n);
  const bnFirst = ctx.lang === "bn";
  return (
    <li id={`dv-sg-${id}`} class={props.miss ? "dv-sg dv-miss" : "dv-sg"}>
      <span class="dv-sg-no" aria-hidden="true">
        {num}
      </span>
      <p class="dv-sg-name" lang={ctx.lang}>
        {t(key)}
        {bnFirst ? <SignSource id={id} draft={t("dv.tag.draft")} /> : null}
      </p>
      <p class="dv-sg-sub" lang={props.other}>
        {props.tOther(key)}
        {bnFirst ? null : <SignSource id={id} draft={t("dv.tag.draft")} />}
      </p>
      <div class="dv-ans-row" role="group" aria-label={t(key)}>
        <Answer label={t("sign.answerYes")} on={props.value === "yes"} tick={false} onPress={() => props.onPick("yes")} />
        <Answer label={t("sign.answerNo")} on={props.value === "no"} tick onPress={() => props.onPick("no")} />
        <Answer label={t("sign.answerUnsure")} on={props.value === "unsure"} tick={false} onPress={() => props.onPick("unsure")} />
      </div>
    </li>
  );
}

/** The closing prompt (dengue-vigil R4.4): the sentence, then Q-003 and Q-008 verbatim with their source links. */
function ClosingPrompt(props: { ctx: ScreenContext }) {
  return (
    <div class="dv-close">
      <p class="dv-close-t">{props.ctx.t("dv.check.close")}</p>
      <Quote ctx={props.ctx} id="Q-003" textKey="sign.seekCare" />
      <Quote ctx={props.ctx} id="Q-008" />
    </div>
  );
}

function CheckList(props: { ctx: ScreenContext; onSaved: (at: number) => void }) {
  const { ctx } = props;
  const { t, fmt } = ctx;
  const wid = ctx.snapshot.watch.id;
  const [answers, setAnswers] = useState<Answers>(() => DRAFTS.get(wid) ?? {});
  const [miss, setMiss] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const other: Lang = ctx.lang === "en" ? "bn" : "en";
  const tOther = makeTranslator(other, withCore(ctx.vigil.config.catalogs), () => undefined);
  const total = IDS.length;
  const count = IDS.filter((id) => answers[id] !== undefined).length;
  const keep = (a: Answers): void => {
    DRAFTS.set(wid, a);
    setAnswers(a);
  };
  const pick = (id: string, v: SignAnswer): void => {
    setMiss(false);
    if (answers[id] === v) {
      // Tapping the chosen answer again clears it.
      keep(Object.fromEntries(Object.entries(answers).filter(([k]) => k !== id)));
      return;
    }
    const next: Answers = { ...answers, [id]: v };
    keep(next);
    if (v === "no") return;
    // Yes or Not sure: save what is answered so far (never complete), then open Go to hospital now at once.
    void logNow(ctx, "sign_check", { ...signCheckData(next, IDS, "tap") });
    ctx.openHelp?.();
  };
  const save = async (): Promise<void> => {
    if (count < total) {
      setMiss(true);
      setMsg(t("dv.check.answerAll"));
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setMsg(null), TOAST_MS);
      const first = IDS.find((id) => answers[id] === undefined);
      document.getElementById(`dv-sg-${first ?? ""}`)?.scrollIntoView({ block: "center", behavior: reduced() ? "auto" : "smooth" });
      return;
    }
    const flagged = IDS.some((id) => answers[id] !== "no");
    const e = await logNow(ctx, "sign_check", { ...signCheckData(answers, IDS, "save") });
    DRAFTS.delete(wid);
    setAnswers({});
    if (flagged) ctx.openHelp?.();
    else props.onSaved(e?.occurredAt ?? ctx.snapshot.now);
  };
  return (
    <section class="dv-check" aria-labelledby="dv-sign-title">
      <h1 id="dv-sign-title" class="dv-ttl">
        {t("sign.checkTitle")}
      </h1>
      <p class="dv-tsub">{t("dv.check.progress", { name: ctx.snapshot.watch.label, a: fmt.number(count), t: fmt.number(total) })}</p>
      <div class="dv-prog" aria-hidden="true">
        {IDS.map((id) => (
          <i key={id} class={answers[id] === undefined ? "" : "on"} />
        ))}
      </div>
      <Quote ctx={ctx} id="Q-004" textKey="sign.watch" />
      <ul class="dv-signs">
        {IDS.map((id, i) => (
          <ItemCard key={id} ctx={ctx} id={id} n={i + 1} value={answers[id]} miss={miss && answers[id] === undefined} other={other} tOther={tOther} onPick={(v) => pick(id, v)} />
        ))}
      </ul>
      <ClosingPrompt ctx={ctx} />
      <button type="button" class={count < total ? "dv-primary dv-save dv-dim" : "dv-primary dv-save"} aria-disabled={count < total} onClick={() => void save()}>
        {t("dv.sign.save")}
      </button>
      {msg === null ? null : (
        <div class="dv-toast" role="status">
          {msg}
        </div>
      )}
    </section>
  );
}

/** DV-S7c: Bati holds the card, the time, what was saved, and the closing prompt as the last thing read. No streak, no praise. */
function Saved(props: { ctx: ScreenContext; at: number }) {
  const { ctx } = props;
  const { t } = ctx;
  const tz = ctx.vigil.clock.tzOffsetMin();
  const every = storedEvery(ctx.snapshot.watch.id);
  const time = clock12(props.at, tz, ctx.lang, ctx.fmt);
  const next = every === null ? null : clock12(props.at + every, tz, ctx.lang, ctx.fmt);
  // The time is set in bold on its own line: split the sentence around it.
  const [pre = "", post = ""] = t("dv.saved.title", { time: "\u0001" }).split("\u0001");
  const links = ["Q-003", "Q-008"].map((id) => CITATIONS[id]).filter((c) => c?.verified === true);
  return (
    <section class="dv-saved" aria-labelledby="dv-saved-title">
      <Bati state="holding" size={150} />
      <h1 id="dv-saved-title" class="dv-mix">
        <span>{pre}</span>
        <b>{time}</b>
        {post}
      </h1>
      <p class="dv-tsub">{next === null ? t("dv.saved.added") : t("dv.saved.body", { time: next })}</p>
      <div class="dv-chips">
        <span class="dv-chip">
          <G id="tick" size={15} />
          {t("dv.check.complete")}
        </span>
        <span class="dv-chip">
          <G id="card" size={15} />
          {t("dv.card.title")}
        </span>
        {next === null ? null : (
          <span class="dv-chip">
            <G id="clock" size={15} />
            {`${t("dv.check.next")} ${next}`}
          </span>
        )}
      </div>
      <div class="dv-close">
        <p class="dv-close-t">{t("dv.check.close")}</p>
        <p class="dv-close-src">
          {links.map((c, i) =>
            c === undefined ? null : (
              <span key={c.sourceId + c.locator}>
                {i === 0 ? null : <span aria-hidden="true">{" \u00B7 "}</span>}
                <a href={c.url} target="_blank" rel="noopener noreferrer" aria-label={c.sourceName}>
                  {c.sourceName.split(/[ :]/)[0]}
                </a>
              </span>
            ),
          )}
        </p>
      </div>
      <button type="button" class="dv-primary" onClick={() => ctx.go?.("home")}>
        {t("dv.saved.back")}
      </button>
    </section>
  );
}

function SignsFlow(props: { ctx: ScreenContext }) {
  const [saved, setSaved] = useState<number | null>(null);
  return <div class="dv">{saved === null ? <CheckList ctx={props.ctx} onSaved={setSaved} /> : <Saved ctx={props.ctx} at={saved} />}</div>;
}

/** The Check tab. A component, so its hooks live here and not in the shell's render. */
export function SignsScreen(ctx: ScreenContext) {
  return <SignsFlow ctx={ctx} />;
}
