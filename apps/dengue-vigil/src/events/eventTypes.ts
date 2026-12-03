// Event types (design section 2). No free text, no weight, no dose field.
// shortcut: temperature range is a sanity range in tenths covering C and F, not a clinical threshold; per-unit check comes with DV-10.
import type { EventTypeDef } from "@vigil/core";
import { ENABLED_SIGN_ITEM_IDS } from "../data/warningSigns.js";

export const EVENT_TYPES: readonly EventTypeDef[] = [
  {
    type: "illness_start",
    labelKey: "ev.illnessStart",
    iconId: "lantern",
    singleton: true,
    quickLog: false,
    fields: [{ name: "ageGroup", kind: "choice", options: ["child", "adult"], labelKey: "ev.ageGroup", required: true }],
  },
  {
    type: "temperature",
    labelKey: "ev.temperature",
    iconId: "drop",
    quickLog: false,
    fields: [
      { name: "value", kind: "value", min: 300, max: 1130, unitKey: "ev.tenths", labelKey: "ev.temperature", required: true },
      { name: "unit", kind: "choice", options: ["C", "F"], labelKey: "ev.unit", required: true },
    ],
  },
  { type: "fever_break", labelKey: "ev.feverBreak", iconId: "thermometer", quickLog: false, fields: [] },
  {
    type: "sign_check",
    labelKey: "ev.signCheck",
    iconId: "lantern",
    quickLog: false,
    // `answers` lists every flagged item (yes or not sure); `unsure` is the subset the caregiver was unsure about.
    // UI v2 (U2-R31.6): `no` lists the items answered No; `complete` is true only when every item has an answer and
    // the check was saved with Save. Older events have neither field (logic/checks.ts reads them).
    fields: [
      { name: "answers", kind: "checklist", itemIds: ENABLED_SIGN_ITEM_IDS, labelKey: "ev.signCheck" },
      { name: "unsure", kind: "checklist", itemIds: ENABLED_SIGN_ITEM_IDS, labelKey: "sign.answerUnsure" },
      { name: "no", kind: "checklist", itemIds: ENABLED_SIGN_ITEM_IDS, labelKey: "sign.answerNo" },
      { name: "complete", kind: "flag", labelKey: "dv.check.complete" },
    ],
  },
  { type: "urine", labelKey: "ev.urine", iconId: "drop", quickLog: true, fields: [] },
  {
    type: "vomit",
    labelKey: "ev.vomit",
    iconId: "drop",
    quickLog: true,
    fields: [{ name: "blood", kind: "flag", labelKey: "ev.blood" }],
  },
];
