import type { Duration, VigilEvent, Watch } from "../model/types.js";
import type { CaregiverParams } from "../rules/types.js";
import type { FakeClock } from "../time/clock.js";

export interface Scenario {
  readonly id: string;
  readonly titleKey: string;
  /** ISO instant in UTC; the demo clock starts here. */
  readonly startAt: string;
  readonly events: ReadonlyArray<Omit<VigilEvent, "watchId" | "recordedAt" | "tzOffsetMin"> & { atOffsetMin: number }>;
  readonly caregiverParams: CaregiverParams;
  readonly moments: ReadonlyArray<{ id: string; labelKey: string; atOffsetMin: number }>;
  readonly steps: readonly Duration[];
}
export interface DemoSession {
  readonly watch: Watch;
  readonly clock: FakeClock;
  advance(by: Duration): void;
  jumpTo(momentId: string): void;
  reset(): void;
  close(): void;
}
