# Boiler Tender

The Tender walks to clear ground to pressurize three pipes. Arrows show the exact steam paths. The green bypass stays clear of all three pipes, and steam stops at the marked terrain limits.

Hold Interact for 1.2 seconds at one valve while the boiler charges. The first survivor to finish shuts that valve’s pipe through both bursts. The other pipes still fire. At release, the vent exposes the Tender for 3.12 seconds. The team deals 45% more damage in Normal and 57% more in advanced forms during that opening.

Brutal and Crazed add a second burst through the same pipes. An unvented boiler can charge once more late in Brutal or from the second Crazed phase. The bypass, valve progress and steam warnings work with motion effects reduced and audio muted.

## Seeded and transport checks

Two sets covered three arenas, three forms, two party sizes and both choices. Taking the marked bypass cleared normal 6/6 and 5/6, brutal 1/6 and 2/6, crazed 0/6 and 0/6. Venting an outlet cleared normal 6/6 and 6/6, brutal 3/6 and 3/6, crazed 3/6 and 3/6. The optimized Solo worker and a non-host player used the bypass without losing health. They later vented one outlet, saw the other outlets fire and dealt extra damage during the opening. The terrain audit checked 1458 valves across six arenas. All 26,693 issued Practice ownership fixtures restored. [Seeded results](../reviews/boiler-tender-2026-12-03/seeded.json) · [Holdout results](../reviews/boiler-tender-2026-12-03/holdout.json) · [Native checks](../reviews/boiler-tender-2026-12-03/native.json).

## Verified protocol 131 previews

Source **159602fc3398f50ed545b7b25b475d6ed7b05bfa**, build **2026.12.03-boiler-tender**, protocol **131**, catalog **158**. The local gate and both source workflows passed 3,291 tests and seven checks. Each frozen preview verified 2,239 files and passed seven checks. Testing uses [5506](http://127.0.0.1:5506/) with backend 2882. Public review uses [5507](http://127.0.0.1:5507/) with backend 2883. [Push workflow](https://github.com/ProgrammingWithYagle/Bullet-Hell-Game-Open-AI-Contest-/actions/runs/47589553811) · [Draft-PR workflow](https://github.com/ProgrammingWithYagle/Bullet-Hell-Game-Open-AI-Contest-/actions/runs/47589564273) · [Frozen checks](../reviews/boiler-tender-2026-12-03/frozen-verification.json).

Protocol 130 Porcelain Mourner is the verified rollback in `output/review-rollback.zip`. All 4,481 restored files matched. SHA-256 `6af8b054ffd6c7ce3d8796ea7a81fddbc11809f576c12b9c47302f5a197e5e1c`. All 213 original private SQLite-related files and the Service Yard patch and log matched their inventories. [Rotation](../reviews/storage-boiler-tender-2026-12-03/retention-result.json).
