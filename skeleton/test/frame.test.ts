// @vitest-environment happy-dom
// UI v2 Run A (U2-A01 to U2-A06): frame geometry, dock limits (P-U2-20 data side), toast countdown (P-U2-18),
// sheet focus return, and the frame path of the shell (Settings, Handoff and Transfer through More, skeleton R11.6).
import fc from "fast-check";
import { h, render } from "preact";
import { act } from "preact/test-utils";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { AppConfig, DockItem, MoreRow, UiConfig } from "../src/app/appConfig.js";
import { DOCK_ITEM_COUNT, FRAME_NARROW, FRAME_WIDE, UNDO_WINDOW_MS } from "../src/constants.js";
import { makeTranslator } from "../src/i18n/catalog.js";
import { withCore } from "../src/i18n/core.js";
import { asEventId, asInstant, asWatchId, type VigilEvent } from "../src/model/types.js";
import { memoryStore } from "../src/storage/store.js";
import { FakeClock } from "../src/time/clock.js";
import { fcRuns } from "../testing/index.js";
import { activeDockItem } from "../ui/App.js";
import { BackChip, Dock, dockProblems, frameMetrics, mountApp, neutralTheme, ringRemaining, Sheet, Toast, TopBar } from "../ui/index.js";
import { frameCss } from "../ui/styles.js";

const e = (text: string): { text: string; status: "reviewed" } => ({ text, status: "reviewed" });
const cats = withCore({
  en: { "x.help": e("Get help"), "x.t": e("Title"), "x.msg": e("Does a thing"), "x.tab": e("Tab two"), "x.more": e("More"), "x.today": e("Today"), "x.ev": e("Thing") },
  bn: {},
});
const t = makeTranslator("en", cats, () => undefined);
const root = document.createElement("div");
document.body.appendChild(root);
afterEach(() => {
  render(null, root);
  vi.unstubAllGlobals();
  vi.useRealTimers();
});
const btn = (r: HTMLElement, s: string): HTMLButtonElement | undefined =>
  [...r.querySelectorAll("button")].find((b) => b.textContent?.includes(s) || b.getAttribute("aria-label") === s);

describe("SK-1 frame and SK-8 top bar (U2-A01)", () => {
  it("gutter 16 and bottom padding 120 at 390; gutter 12 and the 360 dock below 380", () => {
    expect(frameMetrics(390)).toBe(FRAME_WIDE);
    expect(frameMetrics(379)).toBe(FRAME_NARROW);
    expect(frameMetrics(380)).toBe(FRAME_WIDE);
    expect([FRAME_WIDE.gutter, FRAME_WIDE.gap, FRAME_WIDE.padBottom, FRAME_WIDE.topBar]).toEqual([16, 12, 120, 60]);
    expect([FRAME_NARROW.gutter, FRAME_NARROW.topBar, FRAME_NARROW.dockHeight, FRAME_NARROW.itemMinHeight]).toEqual([12, 52, 60, 52]);
    expect([FRAME_WIDE.dockSide, FRAME_WIDE.dockBottom, FRAME_WIDE.dockHeight, FRAME_WIDE.dockRadius, FRAME_WIDE.dockGap]).toEqual([12, 14, 68, 34, 8]);
    expect([FRAME_NARROW.dockSide, FRAME_NARROW.dockBottom, FRAME_NARROW.dockRadius, FRAME_NARROW.dockGap, FRAME_NARROW.dockPad]).toEqual([10, 10, 30, 6, 4]);
  });
  it("the shell CSS carries both tables as variables, and the bottom padding adds the safe area", () => {
    expect(frameCss).toContain("--vk-gutter:16px;--vk-gap:12px;--vk-pad-bottom:calc(120px + env(safe-area-inset-bottom, 0px))");
    expect(frameCss).toMatch(/@media \(max-width:379\.98px\)\{:root\{--vk-gutter:12px;/);
    expect(frameCss).toContain("overflow-x:clip");
  });
  it("top bar: the back chip shows where it goes and names itself Back to there", () => {
    const onBack = vi.fn();
    render(h(TopBar, { left: h(BackChip, { label: "More", name: "Back to More", onBack }), right: h("span", null, "R") }), root);
    const b = root.querySelector("header .vk-backchip") as HTMLButtonElement;
    expect(b.textContent).toBe("More");
    expect(b.getAttribute("aria-label")).toBe("Back to More");
    act(() => b.click());
    expect(onBack).toHaveBeenCalledOnce();
    expect(root.querySelector(".vk-topbar-right")?.textContent).toBe("R");
  });
});

const item = (id: string): DockItem => ({ id, labelKey: "x.tab", glyph: "more" });
const row = (id: string, tab: string): MoreRow => ({ id, labelKey: "x.tab", glyph: "more", target: { kind: "tab", id: tab } });

describe("SK-2 dock (U2-A02)", () => {
  const tabs = ["home", "a", "b", "c"];
  it("property: valid exactly when 4 unique items, the last is more, the rest are tabs, rows point at tabs", () => {
    const id = fc.constantFrom("home", "a", "b", "c", "more", "zz");
    fc.assert(
      fc.property(fc.array(id, { maxLength: 6 }), fc.array(id, { maxLength: 3 }), (ids, rowTabs) => {
        const rows = rowTabs.map((x, i) => row(`r${i}`, x));
        const ok =
          ids.length === DOCK_ITEM_COUNT &&
          new Set(ids).size === ids.length &&
          ids[ids.length - 1] === "more" &&
          ids.slice(0, -1).every((x) => tabs.includes(x)) &&
          rowTabs.every((x) => tabs.includes(x));
        expect(dockProblems(ids.map(item), tabs, rows).length === 0).toBe(ok);
      }),
      { numRuns: fcRuns() },
    );
  });
  it("nav named Main, aria-current on the active item, More reports aria-expanded", () => {
    const onPick = vi.fn();
    render(h(Dock, { items: ["home", "a", "b", "more"].map(item), active: "a", moreOpen: false, label: "Main", t, glyphs: {}, onPick }), root);
    const nav = root.querySelector("nav") as HTMLElement;
    expect(nav.getAttribute("aria-label")).toBe("Main");
    const bs = [...nav.querySelectorAll("button")];
    expect(bs).toHaveLength(4);
    expect(bs.map((b) => b.getAttribute("aria-current"))).toEqual([null, "page", null, null]);
    expect(bs[3]?.getAttribute("aria-expanded")).toBe("false");
    act(() => bs[3]?.click());
    expect(onPick).toHaveBeenCalledWith("more");
  });
  it("active item: More while its sheet is open; none on screens opened from More or under help", () => {
    expect(activeDockItem(ui, { k: "tab", id: "two" }, false, false)).toBe("two");
    expect(activeDockItem(ui, { k: "tab", id: "two" }, true, false)).toBe("more");
    expect(activeDockItem(ui, { k: "tab", id: "zz", via: "more" }, false, false)).toBeNull();
    expect(activeDockItem(ui, { k: "tab", id: "two" }, false, true)).toBeNull();
    expect(activeDockItem(ui, { k: "about" }, false, false)).toBeNull();
  });
});

describe("SK-5 toast (U2-A05, P-U2-18)", () => {
  it("ring share: 1 at t0, 0 at t0 + window, linear between, clamped", () => {
    expect(ringRemaining(100, 100, UNDO_WINDOW_MS)).toBe(1);
    expect(ringRemaining(100, 100 + UNDO_WINDOW_MS, UNDO_WINDOW_MS)).toBe(0);
    expect(ringRemaining(0, UNDO_WINDOW_MS / 4, UNDO_WINDOW_MS)).toBeCloseTo(0.75, 12);
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 1e9 }), fc.integer({ min: -1e6, max: 1e6 }), fc.integer({ min: 1, max: 1e6 }), (t0, dt, w) => {
        const r = ringRemaining(t0, t0 + dt, w);
        expect(r).toBeGreaterThanOrEqual(0);
        expect(r).toBeLessThanOrEqual(1);
        if (dt >= 0 && dt <= w) expect(r).toBeCloseTo(1 - dt / w, 9);
        expect(ringRemaining(t0, t0 + dt + 1, w)).toBeLessThanOrEqual(r);
      }),
      { numRuns: fcRuns() },
    );
  });
  const ev: VigilEvent = { id: asEventId("a"), type: "x", watchId: asWatchId("w"), occurredAt: asInstant(1), recordedAt: asInstant(1), tzOffsetMin: 0, caregiver: "c", data: {} };
  it("keeps the existing undo window (10 s), is a status, and undoes", () => {
    vi.useFakeTimers();
    const onExpire = vi.fn();
    const onUndo = vi.fn();
    act(() => render(h(Toast, { event: ev, label: "Thing", time: "21:12", t, onUndo, onExpire }), root));
    const st = root.querySelector('[role="status"]') as HTMLElement;
    expect(st.textContent).toContain("Thing");
    expect(st.textContent).toContain("logged, 21:12");
    expect(UNDO_WINDOW_MS).toBe(10_000);
    act(() => void vi.advanceTimersByTime(UNDO_WINDOW_MS - 1));
    expect(onExpire).not.toHaveBeenCalled();
    act(() => void vi.advanceTimersByTime(1));
    expect(onExpire).toHaveBeenCalledOnce();
    act(() => btn(root, "Undo")?.click());
    expect(onUndo).toHaveBeenCalledWith(ev);
  });
  it("draws the countdown ring with motion, and text only under reduced motion", () => {
    render(h(Toast, { event: ev, label: "Thing", time: "21:12", t, onUndo: () => undefined }), root);
    expect(root.querySelector(".vk-toast-ring")).not.toBeNull();
    render(null, root);
    vi.stubGlobal("matchMedia", (q: string) => ({ matches: q.includes("reduce") }));
    render(h(Toast, { event: ev, label: "Thing", time: "21:12", t, onUndo: () => undefined }), root);
    expect(root.querySelector(".vk-toast-ring")).toBeNull();
    expect(root.textContent).toContain("10 s left");
  });
});

describe("SK-4 sheet (U2-A04)", () => {
  it("focus moves in and returns to the opener on Escape; scrim and Back close it too", async () => {
    vi.stubGlobal("matchMedia", (q: string) => ({ matches: q.includes("reduce") })); // instant close
    const opener = document.createElement("button");
    document.body.appendChild(opener);
    opener.focus();
    let open = true;
    const close = vi.fn(() => {
      open = false;
      draw();
    });
    const draw = (): void => render(open ? h(Sheet, { id: "s1", title: "More", onClose: close }, h("button", null, "row")) : null, root);
    act(draw);
    const sheet = root.querySelector('[role="dialog"]') as HTMLElement;
    expect(sheet.getAttribute("aria-labelledby")).toBe("s1-title");
    expect(document.activeElement).toBe(sheet);
    act(() => void document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" })));
    expect(close).toHaveBeenCalledOnce();
    expect(document.activeElement).toBe(opener);

    open = true;
    act(draw);
    act(() => (root.querySelector(".vk-scrim") as HTMLElement).click());
    expect(close).toHaveBeenCalledTimes(2);

    open = true;
    act(draw);
    act(() => void globalThis.dispatchEvent(new PopStateEvent("popstate")));
    expect(close).toHaveBeenCalledTimes(3);
    opener.remove();
  });
});

const ui: UiConfig = {
  dock: [
    { id: "home", labelKey: "x.today", glyph: "more" },
    { id: "two", labelKey: "x.tab", glyph: "more" },
    { id: "home2", labelKey: "x.tab", glyph: "more" },
    { id: "more", labelKey: "x.more", glyph: "more" },
  ],
  more: [
    { id: "settings", labelKey: "core.nav.settings", glyph: "settings", target: { kind: "core", id: "settings" } },
    { id: "handoff", labelKey: "core.nav.handoff", glyph: "handoff", target: { kind: "core", id: "handoff" } },
    { id: "transfer", labelKey: "core.nav.transfer", glyph: "send", target: { kind: "core", id: "transfer" } },
  ],
  urgent: { variant: "filled", glyph: "alert", bilingual: true },
  glyphs: {},
  wordmark: (c) => h("span", null, c.t("x.t")),
};
const framed: AppConfig = {
  appId: "t", schemaVersion: 1, migrations: [], eventTypes: [{ type: "x.ev", labelKey: "x.ev", iconId: "x", fields: [], quickLog: true }], rules: [], caregiverParams: [], catalogs: cats, defaultLang: "en", scenarios: [],
  screens: {
    home: () => h("div", null, "hometext"),
    signature: () => h("div", null, "sig"),
    extraTabs: [
      { id: "two", labelKey: "x.tab", render: () => h("p", null, "twotext") },
      { id: "home2", labelKey: "x.tab", render: () => h("p", null, "home2text") },
    ],
  },
  help: { buttonLabelKey: "x.help", titleKey: "x.t", items: [], numbers: [], fallbackKey: "x.msg" },
  firstRun: { titleKey: "x.t", doesKeys: ["x.msg"], doesNotKeys: ["x.msg"], seekCareKey: "x.msg" },
  theme: neutralTheme,
  shell: { handoff: true, transfer: true },
  ui,
};

describe("frame path of the shell (U2-A06, skeleton R11.6)", () => {
  const flush = async (): Promise<void> => {
    await act(async () => {
      await new Promise((r) => setTimeout(r, 20));
    });
  };
  async function boot(): Promise<HTMLElement> {
    const r = document.createElement("div");
    document.body.appendChild(r);
    await act(async () => {
      await mountApp(framed, r, { store: memoryStore(), clock: new FakeClock(asInstant(1_000_000)) });
    });
    await flush();
    return r;
  }
  it("the test config is a valid dock", () => {
    expect(dockProblems(ui.dock, ["home", "two", "home2"], ui.more)).toEqual([]);
  });
  it("first run: urgent pill, no dock; after Start: dock of 4 and the pill beside it", async () => {
    const r = await boot();
    expect(r.querySelector(".vk-urgent")).not.toBeNull();
    expect(r.querySelector("nav")).toBeNull();
    act(() => btn(r, "Start")?.click());
    await flush();
    expect(r.querySelectorAll('nav[aria-label="Main"] button')).toHaveLength(4);
    expect(r.querySelector(".vk-dockbar .vk-urgent")).not.toBeNull();
    expect(r.querySelector(".vk-urgent")?.textContent).toContain("Get help");
  });
  it("reaches Settings, Handoff and Transfer through More, with a Back chip to More", async () => {
    const r = await boot();
    act(() => btn(r, "Start")?.click());
    await flush();
    for (const [rowId, text] of [["settings", "Delete all data"], ["handoff", "Handoff summary"], ["transfer", "Save a copy to a file"]] as const) {
      act(() => (r.querySelector('[data-dock="more"]') as HTMLButtonElement).click());
      await flush();
      expect(r.querySelector('[role="dialog"]')).not.toBeNull();
      expect(r.querySelector(".vk-urgent")).not.toBeNull();
      act(() => (r.querySelector(`[data-row="${rowId}"]`) as HTMLButtonElement).click());
      await flush();
      expect(r.querySelector('[role="dialog"]:not([data-closing])')).toBeNull();
      expect(r.textContent).toContain(text);
      expect(r.querySelector(".vk-backchip")?.getAttribute("aria-label")).toBe("Back to More");
    }
    act(() => (r.querySelector(".vk-backchip") as HTMLButtonElement).click());
    await flush();
    expect(r.querySelector('[role="dialog"]')).not.toBeNull();
  });
  it("the urgent pill opens help from a dock screen and from an open sheet", async () => {
    const r = await boot();
    act(() => btn(r, "Start")?.click());
    await flush();
    act(() => (r.querySelector('[data-dock="more"]') as HTMLButtonElement).click());
    await flush();
    act(() => (r.querySelector(".vk-urgent") as HTMLButtonElement).click());
    await flush();
    expect(r.querySelector('[role="dialog"]:not([data-closing])')).toBeNull();
    expect(r.querySelector("#vk-help-title")).not.toBeNull();
    expect(r.querySelector(".vk-urgent")?.classList.contains("is-current")).toBe(true);
  });
});
