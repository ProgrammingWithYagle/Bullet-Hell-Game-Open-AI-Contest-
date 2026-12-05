# Ice Custodian

The Custodian walks to a new spot and marks three ice strips. After they freeze, movement gains a bounded slide of up to 45 pixels per second. Dry ground and a dodge immediately clear the slide. The Custodian warns each shard path. The marked dry lane stays clear of those paths in every form.

Start at the round mark on the main strip after the ice freezes. Run along the arrows until you reach the square brake. One living survivor has to cross the strip on their own with enough sliding speed. The brake opens the Custodian for 3.05 seconds when the ice thaws. The team deals 40% more damage in Normal and 54% more in advanced forms during that opening.

Advanced forms warn a second shard fan. In later Crazed phases or the final Brutal phase, an untouched brake can lead to a fresh set of ice strips. Pressing the brake cancels the new set. The dry lane, frozen rectangles and brake marks remain visible with motion effects reduced and audio muted.

## Seeded and transport checks

Two sets each covered three arenas, three forms, two party sizes and two play styles. Sticking to dry floor cleared normal 6/6 and 6/6, brutal 4/6 and 4/6, crazed 5/6 and 5/6. Riding to the brake cleared normal 6/6 and 6/6, brutal 6/6 and 6/6, crazed 6/6 and 6/6. The optimized Solo worker and a non-host player stayed unharmed on the dry lane through a live spray. On a later floor they rode from the round mark to the brake, then landed shots during the team opening. The floor audit checked 1503 ice strips across six arenas. All 26,693 issued Practice ownership fixtures restored. [Seeded results](../reviews/ice-custodian-2026-12-03/seeded.json) · [Holdout results](../reviews/ice-custodian-2026-12-03/holdout.json) · [Native checks](../reviews/ice-custodian-2026-12-03/native.json).

## Verified protocol 128 previews

Source **b840be35fd90d9cc6b9a9e8a5d1ee7c66b2c69fe**, build **2026.12.03-ice-custodian**, protocol **128**, catalog **158**. The local gate and both source workflows passed 3,263 tests and seven checks. Each frozen preview verified 2,239 files and passed seven checks. Testing uses [5500](http://127.0.0.1:5500/) with backend 2876. Public review uses [5501](http://127.0.0.1:5501/) with backend 2877. [Push workflow](https://github.com/ProgrammingWithYagle/Bullet-Hell-Game-Open-AI-Contest-/actions/runs/47535647859) · [Draft-PR workflow](https://github.com/ProgrammingWithYagle/Bullet-Hell-Game-Open-AI-Contest-/actions/runs/47535661480) · [Frozen checks](../reviews/ice-custodian-2026-12-03/frozen-verification.json).

Protocol 127 Spore Beekeeper is the verified rollback in `output/review-rollback.zip`. All 4,481 restored files matched. SHA-256 `33d831f4830b2f40fc988275141a86303a84ccf7cc814119aee548221c5c7957`. All 213 original private SQLite-related files and the Service Yard patch and log matched their inventories. [Rotation](../reviews/storage-ice-custodian-2026-12-03/retention-result.json).
