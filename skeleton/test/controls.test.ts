// @vitest-environment happy-dom
// UI v2 Run C1 (U2-C01): SK-6 controls and SK-7 alert cards. Targets (12.7), the disabled primary, choice rows with
// no preselection, shape plus word on every alert card, and the urgent, due, note order.
import fc from "fast-check";
import { h, render } from "preact";
import { act } from "preact/test-utils";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CONTROL_FADE_MS, PRIMARY_H_PX, TOUCH_PRIMARY_PX, TOUCH_SECONDARY_PX } from "../src/constants.js";
import { makeTranslator } from "../src/i18n/catalog.js";
import { withCore } from "../src/i18n/core.js";
import { asInstant } from "../src/model/types.js";
import { fcRuns } from "../testing/index.js";
import { AlertCard, alertOrder, ChoiceRow, Chip, PrimaryButton, Row, SecondaryButton, Segmented, WhenRow } from "../ui/index.js";
import { frameCss } from "../ui/styles.js";

const t = makeTranslator("en", withCore({ en: {}, bn: {} }), () => undefined);
const root = document.createElement("div");
document.body.appendChild(root);
afterEach(() => render(null, root));
const buttons = (): HTMLButtonElement[] => [...root.querySelectorAll("button")];
const OPTS = [30, 60, 120, 180, 240].map((m) => ({ id: m, label: `${m}` }));

describe("SK-6 buttons", () => {
  it("primary: 56 tall, never smaller than the primary target; a disabled one says so and ignores taps", () => {
    expect(PRIMARY_H_PX).toBeGreaterThanOrEqual(TOUCH_PRIMARY_PX);
    expect(frameCss).toContain(`.vk-c-primary,.vk-c-secondary{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;min-height:${PRIMARY_H_PX}px`);
    const onPress = vi.fn();
    render(h(PrimaryButton, { label: "Go", disabled: true, onPress }), root);
    const b = buttons()[0] as HTMLButtonElement;
    expect(b.getAttribute("aria-disabled")).toBe("true");
    expect(b.disabled).toBe(false); // still focusable
    act(() => b.click());
    expect(onPress).not.toHaveBeenCalled();
    render(h(PrimaryButton, { label: "Go", onPress }), root);
    expect(buttons()[0]?.hasAttribute("aria-disabled")).toBe(false);
    act(() => buttons()[0]?.click());
    expect(onPress).toHaveBeenCalledOnce();
  });
  it("the disabled-to-enabled fade is 200 ms and only without a reduced-motion request", () => {
    expect(CONTROL_FADE_MS).toBe(200);
    expect(frameCss).toMatch(new RegExp(`@media \\(prefers-reduced-motion:no-preference\\)\\{\\.vk-c-primary\\{transition:background-color ${CONTROL_FADE_MS}ms`));
  });
  it("secondary, chip and row: one tap calls back; chips grow their hit area to 48; rows carry their id", () => {
    const on = vi.fn();
    render(
      h("div", null, h(SecondaryButton, { label: "Back", onPress: on }), h(Chip, { label: "Sources", glass: true, onPress: on }), h(Row, { id: "meds", title: "Medicines", subtitle: "Plans", glyph: undefined, onPress: on })),
      root,
    );
    for (const b of buttons()) act(() => b.click());
    expect(on).toHaveBeenCalledTimes(3);
    expect(root.querySelector(".vk-chip.is-glass")).not.toBeNull();
    expect(root.querySelector('[data-row="meds"] .vk-mrow-sub')?.textContent).toBe("Plans");
    expect(frameCss).toContain(`height:${TOUCH_SECONDARY_PX}px;transform:translateY(-50%)`);
  });
  it("segmented: exactly one item pressed; picking another reports it", () => {
    const onChange = vi.fn();
    render(h(Segmented<"day" | "night">, { label: "Screen", options: [{ id: "day", label: "Day" }, { id: "night", label: "Night" }], value: "day", onChange }), root);
    expect(buttons().map((b) => b.getAttribute("aria-pressed"))).toEqual(["true", "false"]);
    act(() => buttons()[1]?.click());
    expect(onChange).toHaveBeenCalledWith("night");
  });
});

describe("SK-6 pill rows", () => {
  it("choice row: nothing is selected until a pick (no default), then exactly the picked pill", () => {
    fc.assert(
      fc.property(fc.option(fc.constantFrom(...OPTS.map((o) => o.id)), { nil: null }), (value) => {
        const onChange = vi.fn();
        render(h(ChoiceRow<number>, { label: "Check every", options: OPTS, value, onChange }), root);
        const pressed = buttons().filter((b) => b.getAttribute("aria-pressed") === "true");
        expect(pressed.length).toBe(value === null ? 0 : 1);
        if (value !== null) expect(pressed[0]?.textContent).toBe(String(value));
        act(() => buttons()[2]?.click());
        expect(onChange).toHaveBeenCalledWith(120);
        expect(root.querySelector('[role="group"]')?.getAttribute("aria-label")).toBe("Check every");
      }),
      { numRuns: Math.min(fcRuns(), 50) },
    );
  });
  it("when row: the caller's value is selected; pills are at least 48 x 48", () => {
    render(h(WhenRow<string>, { label: "When", options: ["now", "5", "15", "30"].map((id) => ({ id, label: id })), value: "now", onChange: () => undefined }), root);
    expect(buttons().map((b) => b.getAttribute("aria-pressed"))).toEqual(["true", "false", "false", "false"]);
    expect(frameCss).toMatch(new RegExp(`\\.vk-pill\\{[^}]*min-width:max\\(${TOUCH_SECONDARY_PX}px,max-content\\);min-height:${TOUCH_SECONDARY_PX}px`));
  });
});

describe("SK-7 alert cards", () => {
  it("every card shows its shape and its word: urgent square, due triangle, note circle", () => {
    for (const [sev, word, w, hgt] of [["urgent", "Urgent", 10, 10], ["due", "Due", 12, 10], ["info", "Note", 10, 10]] as const) {
      render(h(AlertCard, { severity: sev, t }, h("p", null, "body")), root);
      const svg = root.querySelector(".vk-amark svg");
      expect(svg?.getAttribute("aria-hidden")).toBe("true");
      expect([svg?.getAttribute("width"), svg?.getAttribute("height")]).toEqual([String(w), String(hgt)]);
      expect(root.querySelector(".vk-amark-word")?.textContent).toBe(word);
      expect(root.querySelector(`.vk-acard-${sev} .vk-acard-body`)?.textContent).toBe("body");
    }
  });
  it("Bangla words keep their case and spacing", () => {
    expect(frameCss).toContain(".vk-amark-word:lang(bn),:lang(bn)>.vk-amark .vk-amark-word{text-transform:none;letter-spacing:0");
  });
  it("property: order is urgent, then due, then notes, newest first within one", () => {
    const sev = fc.constantFrom<"urgent" | "due" | "info">("urgent", "due", "info");
    fc.assert(
      fc.property(fc.array(fc.record({ severity: sev, firedAt: fc.nat(1000).map(asInstant), id: fc.string({ maxLength: 3 }) }), { maxLength: 12 }), (xs) => {
        const rank = { urgent: 0, due: 1, info: 2 } as const;
        const s = xs.slice().sort(alertOrder);
        for (let i = 1; i < s.length; i++) {
          const a = s[i - 1];
          const b = s[i];
          if (!a || !b) continue;
          expect(rank[a.severity]).toBeLessThanOrEqual(rank[b.severity]);
          if (a.severity === b.severity) expect(a.firedAt).toBeGreaterThanOrEqual(b.firedAt);
        }
      }),
      { numRuns: fcRuns() },
    );
  });
});
