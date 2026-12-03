// @vitest-environment happy-dom
import { h } from "preact";
import { act } from "preact/test-utils";
import { describe, expect, it } from "vitest";
import type { AppConfig } from "../src/app/appConfig.js";
import { withCore } from "../src/i18n/core.js";
import { memoryStore } from "../src/storage/store.js";
import { FakeClock } from "../src/time/clock.js";
import { asInstant, type JsonValue } from "../src/model/types.js";
import { mountApp, neutralTheme, useVigil } from "../ui/index.js";

const e = (text: string): { text: string; status: "reviewed" } => ({ text, status: "reviewed" });
const cats = withCore({
  en: { "x.help": e("Get help"), "x.t": e("Title"), "x.msg": e("Does a thing"), "x.not": e("Not a thing"), "x.care": e("Seek care"), "x.tab": e("Extra") },
  bn: {},
});

function Home(): ReturnType<typeof h> {
  const { watchId, t } = useVigil();
  return h("p", null, `home ${watchId} ${t("x.t")}`);
}
const config: AppConfig = {
  appId: "t", schemaVersion: 1, migrations: [], eventTypes: [], rules: [], caregiverParams: [], catalogs: cats, defaultLang: "en", scenarios: [],
  screens: {
    home: () => h("div", null, h(Home, null)),
    signature: () => h("div", null, "sigtext"),
    extraTabs: [{ id: "more", labelKey: "x.tab", render: () => h("p", null, "moretext") }],
  },
  help: { buttonLabelKey: "x.help", titleKey: "x.t", items: [], numbers: [], fallbackKey: "x.msg" },
  firstRun: { titleKey: "x.t", doesKeys: ["x.msg"], doesNotKeys: ["x.not"], seekCareKey: "x.care" },
  theme: neutralTheme,
};

const flush = async (): Promise<void> => {
  await act(async () => {
    await new Promise((r) => setTimeout(r, 20));
  });
};
const btn = (root: HTMLElement, s: string): HTMLButtonElement =>
  [...root.querySelectorAll("button")].find((b) => b.textContent?.includes(s)) as HTMLButtonElement;

async function boot(store = memoryStore()): Promise<HTMLElement> {
  const root = document.createElement("div");
  document.body.appendChild(root);
  await act(async () => {
    await mountApp(config, root, { store, clock: new FakeClock(asInstant(1_000_000)) });
  });
  await flush();
  return root;
}

describe("mountApp", () => {
  it("shows first run, then the app screens; help button is on every screen", async () => {
    const root = await boot();
    expect(root.textContent).toContain("Does a thing");
    expect(btn(root, "Get help")).toBeDefined();
    act(() => btn(root, "Start").click());
    await flush();
    expect(root.textContent).toContain("home ");
    expect(root.textContent).toContain("sigtext");
    for (const tab of ["Extra", "Settings", "Home"]) {
      act(() => btn(root, tab).click());
      await flush();
      expect(btn(root, "Get help")).toBeDefined();
    }
    act(() => btn(root, "Extra").click());
    await flush();
    expect(root.textContent).toContain("moretext");
  });

  it("help opens its panel and keeps the button", async () => {
    const root = await boot();
    act(() => btn(root, "Get help").click());
    expect(root.querySelector("#vk-help-title")).not.toBeNull();
    expect(btn(root, "Get help")).toBeDefined();
  });

  it("does not repeat first run once started, and keeps the language choice", async () => {
    const store = memoryStore();
    const root = await boot(store);
    act(() => btn(root, "Start").click());
    await flush();
    act(() => btn(root, "Settings").click());
    act(() => btn(root, "Bangla").click());
    await flush();
    expect(document.documentElement.lang).toBe("bn");
    const again = await boot(store);
    expect(again.textContent).not.toContain("Does a thing");
    expect(document.documentElement.lang).toBe("bn");
  });

  it("delete all returns to first run with a fresh watch", async () => {
    const store = memoryStore();
    const root = await boot(store);
    act(() => btn(root, "Start").click());
    await flush();
    act(() => btn(root, "Settings").click());
    act(() => btn(root, "Delete all data").click());
    act(() => btn(root, "Delete everything").click());
    await flush();
    expect(root.textContent).toContain("Does a thing");
    expect((await store.watches()).length).toBe(1);
  });
});

describe("first run saves before it closes (F4)", () => {
  it("keeps first run on screen until the flag is written", async () => {
    const base = memoryStore();
    let release: () => void = () => undefined;
    const gate = new Promise<void>((r) => (release = r));
    const store = { ...base, setMeta: async (k: string, v: JsonValue) => { if (k === "core.firstrun.done") await gate; return base.setMeta(k, v); } };
    const root = await boot(store);
    act(() => btn(root, "Start").click());
    await flush();
    expect(root.textContent).toContain("Does a thing");
    await act(async () => { release(); await new Promise((r) => setTimeout(r, 20)); });
    expect(root.textContent).not.toContain("Does a thing");
    expect(await base.getMeta("core.firstrun.done")).toBe(true);
  });

  it("tabs show icon and label, mark the current tab, and pad the main area for the bars", async () => {
    const root = await boot();
    act(() => btn(root, "Start").click());
    await flush();
    const tabs = [...root.querySelectorAll("nav.vk-nav button.vk-tab")];
    expect(tabs.length).toBe(3);
    for (const x of tabs) {
      expect(x.querySelector("svg[aria-hidden='true']")).not.toBeNull();
      expect(x.querySelector("span")?.textContent?.length).toBeGreaterThan(0);
    }
    expect(tabs.filter((x) => x.getAttribute("aria-current") === "page").length).toBe(1);
    const shell = root.querySelector(".vk-shell") as HTMLElement;
    expect(shell.style.getPropertyValue("--vk-bar-h")).toMatch(/px$/);
  });
});
