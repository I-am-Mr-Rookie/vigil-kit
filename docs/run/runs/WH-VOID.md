# WH-VOID: voided-events property counterexample

Status: DONE
Seed: 1509973262, path 1:4:3:6:6:10:10:14:14:17:17:20:27:20:23 (main CI, commit 3fae357). Reproduced locally on the first try.
Shrunk input: [["wh.feed_left",1,false],["wh.feed_left",1,true],["wh.feed_left",1,true],["wh.feed_left",1,false],["wh.feed_left",1,true],["wh.feed_left",1,false],["wh.cry_end",1,false]] (type, minutes ago, undone).
Failing line: the event-order comparison of the run with undos against the model run without them.
Root cause: bad test oracle, not an app bug. All events share one time. The core orders ties by string compare of the id (`compareEvents`, documented). `seededIdSource` makes unpadded ids, so "e10" sorts before "e9". Undone events use up ids, so the run with undos crossed 10 ids and reordered tied events. The model run did not. It only fails when ties and 10+ ids meet, so it looked random.
Fix: the test now uses a local id source with zero-padded ids, so id order equals log order. The property is unchanged. No skeleton edit.
Regression: apps/witching-hour/test/regressions/wh-voided-tied-time-id-order.json, replayed in voided.test.ts.
Checks: `vitest run --mode full` (1000 runs) on voided.test.ts, 6 random-seed runs, all 2/2 pass. typecheck and lint clean.
Note for Core lane (not changed): `seededIdSource` ids are not order-preserving past 9; other tests with tied times may hit it.
Not checked: the full repo suite and e2e (CI will run them). Old-id failure was shown by the seed replay before the fix, not re-run after.
