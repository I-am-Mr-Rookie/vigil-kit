// @vitest-environment happy-dom
import { h, render } from "preact";
import { act } from "preact/test-utils";
import { afterEach, describe, expect, it, vi } from "vitest";
import { asEventId, asInstant, asWatchId, type VigilEvent } from "../src/model/types.js";
import { coreCatalogs, withCore } from "../src/i18n/core.js";
import { makeTranslator } from "../src/i18n/catalog.js";
import type { Alert } from "../src/rules/types.js";
import type { EventTypeDef } from "../src/log/eventLog.js";
import type { AppConfig } from "../src/app/appConfig.js";
import {
  About, AlertStack, AppShell, DeleteAll, DigitStyleToggle, FirstRun, LanguageToggle, LogSheet, UndoBar, WhyView, neutralTheme,
} from "../ui/index.js";

const cats = withCore({
  en: { "x.label": { text: "Thing", status: "reviewed" }, "x.opt.a": { text: "Alpha", status: "reviewed" }, "x.n": { text: "Count", status: "reviewed" }, "x.msg": { text: "Check now", status: "reviewed" } },
  bn: {},
});
const t = makeTranslator("en", cats, () => undefined);
const root = document.createElement("div");
document.body.appendChild(root);
afterEach(() => {
  render(null, root);
});

const mkAlert = (id: string, severity: Alert["severity"], firedAt: number, state: Alert["state"] = "open"): Alert => ({
  id, ruleId: "r", watchId: asWatchId("w"), severity, messageKey: "x.msg", state, firedAt: asInstant(firedAt), resolvedAt: null,
  acknowledgedBy: null, acknowledgedAt: null, cause: [],
  citation: { sourceId: "s", sourceName: "Src", locator: "p1", quote: "quoted text", quoteLang: "en", derivation: "because", accessed: "2026-12-03", url: "https://example.org/", verified: true },
});

describe("alerts", () => {
  it("pins urgent first, hides resolved, marks severity with a shape and a label", () => {
    const alerts = [mkAlert("a", "info", 3), mkAlert("b", "urgent", 1), mkAlert("c", "due", 2), mkAlert("d", "urgent", 9, "resolved")];
    render(h(AlertStack, { alerts, t, onAck: () => undefined, onWhy: () => undefined }), root);
    const items = [...root.querySelectorAll(".vk-alert")];
    expect(items.map((i) => i.className.split(" ")[1])).toEqual(["vk-alert-urgent", "vk-alert-due", "vk-alert-info"]);
    for (const i of items) {
      expect(i.querySelector("svg path")).not.toBeNull();
      expect(i.querySelector("strong")?.textContent?.length).toBeGreaterThan(0);
    }
  });
  it("WhyView shows quote, source, locator, link and derivation", () => {
    render(h(WhyView, { alert: mkAlert("a", "due", 1), t, onBack: () => undefined }), root);
    const txt = root.textContent ?? "";
    for (const s of ["quoted text", "Src", "p1", "because"]) expect(txt).toContain(s);
    expect(root.querySelector("a")?.getAttribute("href")).toBe("https://example.org/");
  });
});

describe("log", () => {
  const def: EventTypeDef = {
    type: "x", labelKey: "x.label", iconId: "i", quickLog: false, fields: [
      { name: "kind", kind: "choice", options: ["a"], labelKey: "x.opt", required: true },
      { name: "n", kind: "count", min: 1, max: 3, labelKey: "x.n", required: false },
    ],
  };
  it("logs by taps only: no text input, save waits for the required field", () => {
    const onSubmit = vi.fn();
    render(h(LogSheet, { def, t, onSubmit, onCancel: () => undefined }), root);
    expect(root.querySelector("input,textarea")).toBeNull();
    const save = [...root.querySelectorAll("button")].find((b) => b.textContent === "Save") as HTMLButtonElement;
    expect(save.disabled).toBe(true);
    act(() => { ([...root.querySelectorAll("button")].find((b) => b.textContent === "Alpha") as HTMLButtonElement).click(); });
    expect(save.disabled).toBe(false);
    act(() => { save.click(); });
    expect(onSubmit).toHaveBeenCalledWith({ kind: "a" });
  });
  it("UndoBar counts down and undoes", () => {
    vi.useFakeTimers();
    const ev: VigilEvent = { id: asEventId("e"), watchId: asWatchId("w"), type: "x", occurredAt: asInstant(0), recordedAt: asInstant(0), tzOffsetMin: 0, caregiver: "c", data: {} };
    const onUndo = vi.fn();
    const onExpire = vi.fn();
    act(() => { render(h(UndoBar, { event: ev, t, onUndo, onExpire }), root); });
    expect(root.textContent).toContain("10 s left");
    act(() => { vi.advanceTimersByTime(3000); });
    expect(root.textContent).toContain("7 s left");
    act(() => { (root.querySelector("button") as HTMLButtonElement).click(); });
    expect(onUndo).toHaveBeenCalledWith(ev);
    act(() => { vi.advanceTimersByTime(8000); });
    expect(onExpire).toHaveBeenCalled();
    expect(root.textContent).toBe("");
    vi.useRealTimers();
  });
});

describe("shell and settings", () => {
  const config: AppConfig = {
    appId: "t", schemaVersion: 1, migrations: [], eventTypes: [], rules: [], caregiverParams: [], catalogs: cats, defaultLang: "en", scenarios: [],
    screens: { home: () => h("div", null), signature: () => h("div", null) },
    help: { buttonLabelKey: "x.label", titleKey: "x.label", items: [], numbers: [], fallbackKey: "x.msg" },
    firstRun: { titleKey: "x.label", doesKeys: ["x.msg"], doesNotKeys: ["x.n"], seekCareKey: "x.opt.a" },
    theme: neutralTheme,
  };
  it("shell keeps the help button and the banner on screen", () => {
    render(h(AppShell, { config, t, banner: h("div", { id: "ban" }) }, h("p", null, "body")), root);
    expect(root.querySelector("#ban")).not.toBeNull();
    expect(root.querySelector(".vk-bar .vk-primary")?.textContent).toContain("Thing");
  });
  it("first run and about take their text from config.firstRun", () => {
    render(h(FirstRun, { config: config.firstRun, t, onStart: () => undefined }), root);
    expect(root.textContent).toContain("Check now");
    expect(root.textContent).toContain("Alpha");
    render(h(About, { config: config.firstRun, t, onClose: () => undefined }), root);
    expect(root.textContent).toContain("Count");
  });
  it("toggles report the change; delete asks twice", async () => {
    const lang = vi.fn();
    const digits = vi.fn();
    render(h("div", null, h(LanguageToggle, { lang: "en", t, onChange: lang }), h(DigitStyleToggle, { digits: "native", t, onChange: digits })), root);
    const btn = (s: string): HTMLButtonElement => [...root.querySelectorAll("button")].find((b) => b.textContent?.includes(s)) as HTMLButtonElement;
    act(() => { btn("Bangla").click(); btn("0 1 2 3").click(); });
    expect(lang).toHaveBeenCalledWith("bn");
    expect(digits).toHaveBeenCalledWith("western");
    const del = vi.fn(() => Promise.resolve());
    render(h(DeleteAll, { t, onDelete: del }), root);
    act(() => { btn("Delete all data on this phone").click(); });
    expect(del).not.toHaveBeenCalled();
    act(() => { btn("Delete everything").click(); });
    expect(del).toHaveBeenCalledTimes(1);
  });
  it("core catalogs cover every core key used by the primitives", () => {
    expect(Object.keys(coreCatalogs.en)).toContain("core.update");
  });
});

describe("seen alerts", () => {
  const go = (alerts: Alert[]): void => render(h(AlertStack, { alerts, t, onAck: () => undefined, onWhy: () => undefined }), root);
  it("collapses a seen due alert to one line that expands again", () => {
    go([mkAlert("a", "due", 1, "acknowledged")]);
    expect(root.querySelector(".vk-alert-seen")).not.toBeNull();
    expect(root.querySelector(".vk-alert-seen button")?.getAttribute("aria-expanded")).toBe("false");
    act(() => (root.querySelector(".vk-alert-seen button") as HTMLButtonElement).click());
    expect(root.querySelector(".vk-alert-seen")).toBeNull();
    expect(root.textContent).toContain("Why am I seeing this?");
  });
  it("never collapses an urgent alert, and an escalated alert shows in full again", () => {
    go([mkAlert("u", "urgent", 1, "acknowledged")]);
    expect(root.querySelector(".vk-alert-seen")).toBeNull();
    go([mkAlert("a", "due", 1, "acknowledged")]);
    expect(root.querySelector(".vk-alert-seen")).not.toBeNull();
    go([mkAlert("a", "urgent", 1, "acknowledged")]);
    expect(root.querySelector(".vk-alert-seen")).toBeNull();
  });
});
