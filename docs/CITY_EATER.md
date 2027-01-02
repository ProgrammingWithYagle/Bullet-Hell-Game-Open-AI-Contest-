# City Eater · 10+

City Eater stands behind two walls in the Raid finale. A bite leaves a street open. The chalk circle at your feet offers a second way through.

## Steal a tooth

1. Cross the dotted ring. The square where you started rises into an arch. Look for the check mark.
2. Get all the way inside a raised square before the jaw closes. Anyone can use it, even if the builder leaves. A sheltered survivor catches a tooth for the team.
3. When a dotted tongue follows you, put the tooth between you and its wall. Move a few steps beyond the tooth. Hold the check until the line stops following you.
4. The tongue swallows the tooth and breaks its own wall. The team can hit the exposed heart or the body for 1.5× damage for six seconds.

A tooth stops one tongue. When two tongues aim at once, use separate teeth. If your teammate has already lined up the trap, hold your shot. Breaking the wall early saves that tooth but gives a shorter opening.

## Take the street

Move between the two rows of teeth before the bite. Break either wall at any time to stop its tongue and open the heart for four seconds. If the tongue locks on bare ground, leave the solid band before it strikes. Dodge the toothed strips separately. They can close over the street you just used.

The body takes ordinary damage even with both walls intact. Think about how much time it costs to chase the second wall, especially with a blade. On Ossuary Works, check the landing of a forward cut for lava.

## Read the next attack

- During the bite, one triangle marks the first wall to attack. Two mark the next wall. A wall without a triangle is quiet this time.
- Later bites turn the street. A second tongue joins in, followed by a closing press across both streets.
- Brutal starts with two attacks. Later both walls show one triangle and aim together. The last phase adds a second press.
- In Crazed, a tongue that missed a tooth folds back along both sides of the old band. Double arrows point back toward its wall. Return to the empty center or get clear of both strips.

## Timing and damage

| Action | Rule |
| --- | --- |
| Bite | 2.8 seconds to act. The street is 240 pixels wide. |
| Arch | Move 96 pixels from the mark. The raised square is 96 pixels across. |
| Tongue | 1.2 seconds of tracking and 1.5 seconds from lock to impact. Move at least 60 pixels beyond a tooth to catch it. |
| Crazed return | A fresh 1.5-second warning. Two 72-pixel bands leave 96 pixels open between them. |
| Wall | 120 health for one player on Normal, twice that in advanced forms. Each additional survivor adds 20% of the base. |
| Closing press | 1.8 seconds to clear the teeth. Overlapping strips from the same press hit once. |
| Opening | Both the heart and body receive the same 1.5× multiplier. A second break can extend the window. The bonuses never multiply each other. |

The warnings, strikes and defeat use the existing City Eater poses. The optional guide and short action hints are available in all 15 game languages. Human play, full scene and device review, listening, native-language review and final balance remain open.

## How the routes were checked

The [study report](../reviews/city-eater-2026-12-27/source-studies.json) separates four kinds of automated play.

- In controlled rooms, stationary survivors could take repeated attacks without dying. Entering each phase on purpose gave 624 phase samples across 168 rooms and another 90 mode openings. Across the phase samples, 792 bites and 600 returning attacks ran without an extra generic attack. These runs check timing and attack selection.
- In an isolated opening study, 297 of 312 idle starts took a bite. All 312 street escapes avoided it. All 312 planned arch returns produced a tooth and spent it. The study also tested what happens when the builder disconnects. These samples cover selected approaches on the six maps. Other enemies, bad footing and player reactions can change the outcome.
- With purchases made at direct Raid entry, a Soldier and a Swordsman tried the same plans on each map. The trap cleared 34 of 36 attempts. Targeting both walls cleared 18 of 36. On Crazed, all 12 two-wall runs timed out. Targeting just one wall and staying on the street worked on all six maps for the Swordsman and none for the Soldier on Crazed. A Soldier and Engineer trapping together cleared 18 of 18. The 90 starter trials ended at 40 seconds or earlier, with 24 defeats. Review the time cost of the Soldier's street routes with players before settling the balance.
- Two full Raid runs earned the choice of City Eater after Chain Colossus and Quarantine Heart. The [Baby run](../reviews/city-eater-2026-12-27/raid-baby.json) used three teeth and took 55.5 seconds in the finale. The [Normal run](../reviews/city-eater-2026-12-27/raid-normal.json) used six and took 91.8 seconds. Both runs used actual offers, cleared the finale and banked the rewards. On Normal, the player also declined the secret fight.

The [source archive](../reviews/city-eater-2026-12-27/source-receipts.zip) retains the early misses and all full verification attempts. The Swordsman controller had to check where a forward cut would land. Three Prepared Withdrawal tests initially rejected every route because the first step started inside the new warning. The test now walks the Soldier into the street before planning the withdrawal. The runtime stayed identical.

The next full run passed 3,580 of 3,581 tests. The desktop LAN test timed out waiting for a child process. All four desktop tests passed in three isolated repeats, with the same eight-second startup limit. The third full run passed all seven checks and all 3,581 tests on the same source as the second run.

The optimized Solo Worker ran three trials. Three more trials compared 1,676 matching snapshots between a host and guest. Two separate reconnect trials matched another 275. The [attack samples](../reviews/city-eater-2026-12-27/signals-source.png) and [shelter samples](../reviews/city-eater-2026-12-27/shelter-source.png) use the drawing code on a CPU canvas with simplified surroundings. They show where to look during a live review.

### Turning back too early

In a [matched Soldier comparison](../reviews/city-eater-2026-12-27/soldier-raid.json) on Hellish Crazed, spending the two remaining points on the Clean Bore fire rate upgrade and Clear Signal brought the trap route from five clears in six starts to six. Swapping the medkit for Quick Hands alone cleared Gatehouse but traded that win for a timeout at Sunken Chapel. Neither purchase produced a clear for either wall-shooting plan. Try each approach with earned gear before deciding what needs tuning.

When the same controller held directions for [200 milliseconds](../reviews/city-eater-2026-12-27/soldier-timing.json), it lost all 18 starts early. Looking one step ahead let 11 of 12 shooting runs survive until the clock expired. In trap runs it sometimes stopped a few pixels short of a raised arch. [Prioritizing the step outside the ring](../reviews/city-eater-2026-12-27/soldier-ring.json) cleared all six maps at that same input rate, spending 126 teeth. The game still checked the full 96 pixels. Look for the check mark before turning back. How clearly that cue comes through on physical controls needs playtesting.

The archive includes the first failed replay comparison. The driver expected a midpoint health field even on a loss before the midpoint. The repeat checked the value separately and compared every field as recorded in JSON.

## Local review builds

Source **8f38c4f0915bbc0dff8cc1b3b3bff678283461e6**, build **2026.12.27-city-eater**, protocol **149**, catalog **158**. The local run and both exact source workflows each passed seven checks and 3,581 tests. Both local previews passed seven checks each. All 2,239 files matched for each audience. Testing uses [5546](http://127.0.0.1:5546/) with backend 2922. Local public-audience review uses [5547](http://127.0.0.1:5547/) with backend 2923. [Push workflow](https://github.com/ProgrammingWithYagle/Bullet-Hell-Game-Open-AI-Contest-/actions/runs/52202765413) · [Draft PR workflow](https://github.com/ProgrammingWithYagle/Bullet-Hell-Game-Open-AI-Contest-/actions/runs/52202782436) · [Frozen checks](../reviews/city-eater-2026-12-27/frozen-verification.json).

Both local audiences passed an HTTP smoke test, three optimized Solo Worker trials and three two-player sessions with a non-host. Each audience then repeated two interruptions on Crazed. The guest rejoined once before the bite and once while the wall was open. Across the four reconnects, 537 pairs of snapshots agreed after the guest returned. The probes left no rooms or connections. See the [reconnect results](../reviews/city-eater-2026-12-27/recovery-frozen.json), [build checks](../reviews/city-eater-2026-12-27/frozen-verification.json) and [original logs and recordings of game state](../reviews/city-eater-2026-12-27/publication-receipts.zip).

Protocol 148 Walking District is the verified rollback in `output/review-rollback.zip`. All 4,481 restored files matched. The archive SHA-256 is `3f70f475448130dbb3e00de67f3398e76e29c7e8bd12b15974e2e9e41babe093`. All 213 original private SQLite-related files and the Service Yard patch and log matched their inventories. [Rotation](../reviews/storage-city-eater-2026-12-27/retention-result.json).
