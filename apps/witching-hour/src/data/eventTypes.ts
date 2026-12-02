import type { EventTypeDef } from "@vigil/core";

const quick = (type: string, iconId: string): EventTypeDef => ({
  type,
  labelKey: `wh.type.${type.slice(3)}`,
  iconId,
  fields: [],
  quickLog: true,
});

// Input limits below are form limits, not clinical numbers.
export const eventTypes: readonly EventTypeDef[] = [
  quick("wh.feed_left", "ghost"),
  quick("wh.feed_right", "ghost"),
  {
    type: "wh.feed_bottle",
    labelKey: "wh.type.feed_bottle",
    iconId: "bottle",
    quickLog: false,
    fields: [
      { name: "amount", kind: "value", min: 1, max: 500, unitKey: "wh.unit.amount", labelKey: "wh.field.amount", required: false },
      { name: "unit", kind: "choice", options: ["ml", "oz"], labelKey: "wh.field.unit", required: false },
    ],
  },
  quick("wh.feed_end", "ghost"),
  quick("wh.diaper_wet", "drop"),
  quick("wh.diaper_dirty", "drop"),
  quick("wh.sleep_start", "moon"),
  quick("wh.sleep_end", "moon"),
  quick("wh.cry_start", "candle"),
  quick("wh.cry_end", "candle"),
  {
    type: "wh.temp",
    labelKey: "wh.type.temp",
    iconId: "thermometer",
    quickLog: false,
    fields: [
      { name: "tenthsC", kind: "value", min: 300, max: 450, unitKey: "wh.unit.tenthsC", labelKey: "wh.field.tenthsC", required: true },
      {
        name: "method",
        kind: "choice",
        options: ["oral", "ear", "armpit", "forehead", "rectal", "other"],
        labelKey: "wh.field.method",
        required: true,
      },
      { name: "ageBand", kind: "choice", options: ["under3m", "not_under3m"], labelKey: "wh.field.ageBand", required: true },
    ],
  },
  {
    type: "wh.profile",
    labelKey: "wh.type.profile",
    iconId: "moon",
    quickLog: false,
    singleton: true,
    // shortcut: weeksOld stands in for a birth date until SK-REQ-3 lands.
    fields: [{ name: "weeksOld", kind: "count", min: 0, max: 20, labelKey: "wh.field.weeksOld", required: true }],
  },
  { type: "wh.note", labelKey: "wh.type.note", iconId: "candle", quickLog: false, fields: [] },
];