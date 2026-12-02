import { asInstant, type Duration, type Instant } from "../model/types.js";

export interface Clock {
  now(): Instant;
  /** Offset for `now()` on this device, minutes. */
  tzOffsetMin(): number;
}

/** The single place that reads the wall clock. */
export const SystemClock: Clock = {
  // eslint-disable-next-line no-restricted-properties -- the one exempt line (design 3.2)
  now: () => asInstant(Date.now()),
  tzOffsetMin: () => -new Date(0).getTimezoneOffset(),
};

export class FakeClock implements Clock {
  private t: Instant;
  private tz: number;
  constructor(start: Instant, tzOffsetMin = 0) {
    this.t = start;
    this.tz = tzOffsetMin;
  }
  advance(by: Duration): void {
    this.t = asInstant(this.t + by);
  }
  set(to: Instant): void {
    this.t = to;
  }
  setTzOffsetMin(m: number): void {
    this.tz = m;
  }
  now(): Instant {
    return this.t;
  }
  tzOffsetMin(): number {
    return this.tz;
  }
}
