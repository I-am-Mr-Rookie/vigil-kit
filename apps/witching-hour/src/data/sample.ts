import type { DialMarks } from "../domain/dial.js";

/**
 * Sample night for the home page dial (WH-S1). Made up for the drawing: it is not read from or written to anyone's log.
 * Minutes since 8 pm; "now" is 2:31 am.
 */
export const SAMPLE_PRESENCE = 0.85;
export const SAMPLE_MARKS: DialMarks = {
  now: 391,
  feeds: [
    { id: "s-f1", at: 40 },
    { id: "s-f2", at: 91 },
  ],
  diapers: [
    { id: "s-d1", at: 90 },
    { id: "s-d2", at: 262 },
  ],
  sleeps: [
    { id: "s-s1", from: 55, to: 160 },
    { id: "s-s2", from: 280, to: 365 },
  ],
  runningSleep: null,
  runningFeed: null,
};
