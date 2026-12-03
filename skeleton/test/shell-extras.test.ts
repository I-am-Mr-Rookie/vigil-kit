// @vitest-environment happy-dom
import { h, render } from "preact";
import { act } from "preact/test-utils";
import { describe, expect, it, vi } from "vitest";
import type { AppConfig } from "../src/app/appConfig.js";
import { withCore } from "../src/i18n/core.js";
import { makeTranslator } from "../src/i18n/catalog.js";
import { makeFormatter } from "../src/time/format.js";
import { memoryStore } from "../src/storage/store.js";
import { FakeClock } from "../src/time/clock.js";
import { asEventId, asInstant, asWatchId, type VigilEvent } from "../src/model/types.js";
import { mountApp, neutralTheme, UndoBar } from "../ui/index.js";

const e = (text: string): { text: string; status: "reviewed" } => ({ text, status: "reviewed" });
const cats = withCore({
  en: { "x.help": e("Get help"), "x.t": e("Title"), "x.msg": e("Does a thing"), "x.card": e("Clinic card"), "x.tab": e("Card tab"), "x.inl": e("Reasons") },
  bn: {},
});
const night = { ...neutralTheme, id: "night" };
const day = { ...neutralTheme, id: "day", color: { ...neutralTheme.color, bg: "#eeeeee" } };

const plainConfig: AppConfig = {
  appId: "t", schemaVersion: 1, migrations: [], eventTypes: [], rules: [], caregiverParams: [], catalogs: cats, defaultLang: "en", scenarios: [],
  screens: {
    home: () => h("div", null, "hometext"),
    signature: () => h("div", null, "sig"),
    extraTabs: [{ id: "card", labelKey: "x.tab", render: () => h("p", null, "cardtext") }],
  },
  help: {
    buttonLabelKey: "x.help", titleKey: "x.t", items: [], numbers: [], fallbackKey: "x.msg",
    extras: [
      { id: "l", labelKey: "x.card", tabId: "card" },
      { id: "r", labelKey: "x.inl", render: () => h("p", null, "inlinetext") },
    ],
  },
  firstRun: { titleKey: "x.t", doesKeys: ["x.msg"], doesNotKeys: ["x.msg"], seekCareKey: "x.msg" },
  theme: night,
};
const config: AppConfig = { ...plainConfig, themes: { day, night }, shell: { handoff: true, transfer: true } };

const lightPref = (light: boolean): void => {
  vi.stubGlobal("matchMedia", (q: string) => ({ matches: light && q.includes("light") }));
};

const flush = async (): Promise<void> => {
  await act(async () => {
    await new Promise((r) => setTimeout(r, 20));
  });
};
const btn = (root: HTMLElement, s: string): HTMLButtonElement =>
  [...root.querySelectorAll("button, label")].find((b) => b.textContent?.includes(s)) as HTMLButtonElement;

const NOON = asInstant(12 * 3_600_000);
async function boot(cfg = config, store = memoryStore(), at = asInstant(1_000_000)): Promise<HTMLElement> {
  const root = document.createElement("div");
  document.body.appendChild(root);
  await act(async () => {
    await mountApp(cfg, root, { store, clock: new FakeClock(at) });
  });
  await flush();
  act(() => btn(root, "Start").click());
  await flush();
  return root;
}

describe("undo bar digits", () => {
  it("shows Bangla digits through the formatter", () => {
    const t = makeTranslator("bn", cats, () => undefined);
    const fmt = makeFormatter("bn", "native", t);
    const ev: VigilEvent = { id: asEventId("a"), type: "x", watchId: asWatchId("w"), occurredAt: asInstant(1), recordedAt: asInstant(1), tzOffsetMin: 0, caregiver: "c", data: {} };
    const root = document.createElement("div");
    render(h(UndoBar, { event: ev, t, fmt, onUndo: () => undefined }), root);
    expect(root.textContent).toMatch(/\u09E6|\u09E7/);
    expect(root.textContent).not.toMatch(/[0-9]/);
  });
});

describe("shell extras", () => {
  it("help links to an app tab and draws an app component", async () => {
    const root = await boot();
    act(() => btn(root, "Get help").click());
    expect(root.textContent).toContain("inlinetext");
    act(() => btn(root, "Clinic card").click());
    await flush();
    expect(root.textContent).toContain("cardtext");
    expect(root.querySelector("#vk-help-title")).toBeNull();
  });

  it("theme toggle switches, persists, and is absent without both themes", async () => {
    lightPref(false);
    const store = memoryStore();
    const root = await boot(config, store);
    expect(document.documentElement.style.getPropertyValue("--vk-bg")).toBe(night.color.bg);
    act(() => btn(root, "Screen: Day").click());
    await flush();
    expect(document.documentElement.style.getPropertyValue("--vk-bg")).toBe(day.color.bg);
    expect(await store.getMeta("core.theme")).toBe("day");
    // Auto is the default (U2-R6): at noon with no dark scheme it is day; the button names the choice it switches to.
    lightPref(true);
    const dayFirst = await boot(config, memoryStore(), NOON);
    expect(document.documentElement.style.getPropertyValue("--vk-bg")).toBe(day.color.bg);
    expect(btn(dayFirst, "Screen: Day")).toBeDefined();
    const plain = await boot(plainConfig);
    expect(btn(plain, "Screen:")).toBeUndefined();
  });

  it("mounts handoff and transfer tabs only when enabled", async () => {
    const root = await boot();
    act(() => btn(root, "Handoff").click());
    await flush();
    expect(root.textContent).toContain("Handoff summary");
    expect(btn(root, "Confirm handoff")).toBeDefined();
    act(() => btn(root, "Transfer").click());
    await flush();
    expect(root.textContent).toContain("Save a copy to a file");
    const off = await boot(plainConfig);
    expect(btn(off, "Handoff")).toBeUndefined();
    expect(btn(off, "Transfer")).toBeUndefined();
  });

  it("renders one alert list and at most one undo bar", async () => {
    const root = await boot();
    expect(root.querySelectorAll(".vk-undo").length).toBeLessThanOrEqual(1);
    expect(root.querySelectorAll("[aria-label='alerts'], .vk-alerts").length).toBeLessThanOrEqual(1);
  });
});
