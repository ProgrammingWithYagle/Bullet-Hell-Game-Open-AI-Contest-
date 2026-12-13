# Choir of Moths

The Choir keeps its original 7+ Endless slot, health, 150-second Normal clock, 225-second advanced clocks and six arenas. This encounter is distinct from the Grave Choir.

## Reading the ribbons

Wait on either ring beside the middle flight. You can stay there through the entire pass. When the bar between the circles changes to two arrows, cross the parted ribbon to expose the singer for 3.4 seconds. The first clean crossing increases team damage by 45%. Consecutive crossings in the same phrase raise the bonus to 58% and then 70%. A missed crossing resets the chain.

The singer glides as the cast starts. Ribbons follow the curved paths drawn on the floor, stopping at cover and lava. A wall can remove a flank. The circles, crossbar, arrows and timing rail work without color or sound. Reduced motion holds each animation on its first pose and retains the moving hit bodies.

- The first verse gives 1.5 seconds of warning. Its gap opens 34 simulation ticks after flight starts and closes before tick 60. At 30 Hz the player has 26 ticks to cross 80 pixels. The slowest base class covers that distance in 14 ticks.
- Late phrases add a Canon. A new warning turns the crossing across the previous flight where terrain allows.
- Brutal adds a counterflight. Its outer ribbons travel against the middle. A second active player can receive this pass. It has its own 1.7-second warning.
- Crazed ends the phrase with a sealed flight. Stay in either circle through the final wave. The crossed bar warns that there is no gap or bonus.

The authority tests relative motion against the same sampled curves the client draws. Each flight can damage a given target once. To earn a chorus one connected active participant must travel continuously from one side to the other within the marked corridor during the opening. Separate players cannot supply two halves. Decoys, retinues and players hit on that flight cannot claim the bonus. The public cue contains the lane bounds, clock and shape. The contact and crossing records stay on the authority.

## Review

Check ring visibility under large bodies and busy parties, the crossing time with each input device, readability through reduced motion and high contrast, the existing Ivory Night score against the five synthetic cues, the fifteen language drafts and final balance in human play. Automated results cannot establish those outcomes.

## Field studies

The [issued encounter](../reviews/choir-of-moths-2026-12-13/issued-terrain.json) stayed stationary for 299,520 sampled ticks. The ribbons missed stationary starts in all 624 phase samples. The old warning drew straight lines for curved flights. The [revised study](../reviews/choir-of-moths-2026-12-13/terrain.json) checked 168 fixed rooms, 624 phases and 2,904 releases. The singer moved on 79,688 ticks. The checks included 3,029,531 individual sampled moth sweeps. These geometry studies set phase health and protected the players.

An early prototype placed the crossing too far from the player in corners. The flight now places a curve sample at the target and moves the crossing back along the arc. The singer prefers sightlines from both banks. [Perimeter](../reviews/choir-of-moths-2026-12-13/perimeter.json) and [approach](../reviews/choir-of-moths-2026-12-13/approach.json) checks covered 11,412 and 5,016 positions and orientations. In [171 controlled starts](../reviews/choir-of-moths-2026-12-13/edges.json), a stationary survivor took damage at all 57 positions. Waiting and crossing avoided the first flight in all 114 movement cases. These checks used the real collision radius, shield loss and ordinary movement inputs.

## Movement and damage

Two sets of 168 Raid fights paired the same arena, seed, party and purchases. The Soldier invested either three or ten of twelve starting SP in Ballistics. The duo added an Engineer. The first policy waited in a safe circle. The second crossed the gap. Both used regular movement, shooting, reloads, supplies and abilities. With ten SP the scripts cleared all 168 runs. With three SP they cleared 156 of 168. Keep these outcomes separate from the static deadline model and from human balance.

The held-out seeds below show clears and mean time among successful runs. Each row covers the six arenas. Crazed used Hellish difficulty.

| Soldier | Form | Players | Wait | Cross |
|---|---|---:|---:|---:|
| 3 SP | Normal | 1 | 6/6 in 100.8 s | 6/6 in 84.0 s |
| 3 SP | Normal | 2 | 6/6 in 81.6 s | 6/6 in 65.7 s |
| 3 SP | Brutal | 1 | 6/6 in 197.4 s | 6/6 in 159.8 s |
| 3 SP | Brutal | 2 | 6/6 in 157.5 s | 6/6 in 120.6 s |
| 3 SP | Hellish Crazed | 1 | 0/6 | 6/6 in 195.0 s |
| 3 SP | Hellish Crazed | 2 | 6/6 in 190.7 s | 6/6 in 154.5 s |
| 10 SP | Normal | 1 | 6/6 in 81.3 s | 6/6 in 66.5 s |
| 10 SP | Normal | 2 | 6/6 in 71.4 s | 6/6 in 57.5 s |
| 10 SP | Brutal | 1 | 6/6 in 155.6 s | 6/6 in 125.8 s |
| 10 SP | Brutal | 2 | 6/6 in 138.1 s | 6/6 in 110.7 s |
| 10 SP | Hellish Crazed | 1 | 6/6 in 181.6 s | 6/6 in 154.2 s |
| 10 SP | Hellish Crazed | 2 | 6/6 in 165.6 s | 6/6 in 135.8 s |

[Three SP seeds](../reviews/choir-of-moths-2026-12-13/light-seeded.json) · [Holdout](../reviews/choir-of-moths-2026-12-13/light-holdout.json) · [Baby](../reviews/choir-of-moths-2026-12-13/light-assisted.json) · [Ten SP seeds](../reviews/choir-of-moths-2026-12-13/seeded.json) · [Holdout](../reviews/choir-of-moths-2026-12-13/holdout.json) · [Baby](../reviews/choir-of-moths-2026-12-13/assisted.json)

The [eight-direction study](../reviews/choir-of-moths-2026-12-13/eight-way.json) used digital movement alone in both directions on all six arenas with all twelve classes. Each simulated player waited ten ticks to approach and eight more after the opening signal to cross. All 288 Baby and Hellish attempts reached the far circle without damage. The shortest margin for earning the bonus was six ticks, or 0.2 seconds. Physical controls and human reaction time remain open for review.

## Routes and multiplayer

Two Solo Soldiers reached the Choir through an ordinary slot-eight Endless vote after starting at the Constable and restoring each earned intermission. The Choir fight on [Baby seed 2853](../reviews/choir-of-moths-2026-12-13/endless-baby.json) took 1073 combat ticks with 4 openings. The fight on [Normal seed 2903](../reviews/choir-of-moths-2026-12-13/endless-normal.json) took 899 combat ticks with 5 openings.

The [18 fixed openings](../reviews/choir-of-moths-2026-12-13/entrypoints.json) cover Standard, Raid and Endless. [Nine roster simulations](../reviews/choir-of-moths-2026-12-13/rosters.json) used one Game at the 8, 16 and 50 player limits. One survivor disconnected before crossing and returned to the same shared chorus. In each case only one team bonus applied. The [six native cases](../reviews/choir-of-moths-2026-12-13/native.json) used the optimized Solo Worker or two actual clients across the three forms. The non-host earned a chorus and dealt damage while the host waited. Both Crazed tests tracked the sealed flight separately.

The [catalog check](../reviews/choir-of-moths-2026-12-13/catalog-regeneration.json) verifies all 23 outputs and the matching Game Bible entry. The [source receipts](../reviews/choir-of-moths-2026-12-13/source-receipt-index.json) include the corrected edge cases and movement studies.

## Sunken Chapel correction

The [first frozen candidate](../reviews/choir-of-moths-2026-12-12/frozen-verification.json) passed its local suite and both [source workflows](../reviews/choir-of-moths-2026-12-12/source-ci.json). A [follow-up study](../reviews/choir-of-moths-2026-12-13/occasional-initial.json) reproduced a 12-health loss on Hellish Sunken Chapel at tick 6,113 on seeds 1451 and 1487. This happened while approaching the left ring before the counterflight began. The path grazed lava at 8.992 pixels from the rim. The player radius is 9 pixels.

Both approaches now require two extra pixels of clearance from lava. If the player starts closer, each approach must lead outward. Both routes at the original position now stay at least 13.15 pixels from the rim. A [geometry study](../reviews/choir-of-moths-2026-12-13/lava-study.json) traced 110,592 approach paths on six Hellish maps. Every path cleared the player’s full radius. All 96 [repeat fights](../reviews/choir-of-moths-2026-12-13/occasional-summary.json) avoided damage, including the two affected runs. The same 43 fights cleared within the deadline. The [earlier builds](../reviews/storage-choir-of-moths-lava-2026-12-13/retention-result.json) were retired while Memory Taxer stayed available.

In [1,152 digital movement trials](../reviews/choir-of-moths-2026-12-13/digital-rim.json), a Soldier started at twelve positions around each lava pit, either 0.3 or 3 pixels outside contact. Both crossing directions worked on every Hellish map. The Soldier took no damage and earned each opening with at least eight ticks left. These were controlled starting positions and scripted movement inputs.

The [source evidence](../reviews/choir-of-moths-2026-12-13/source-receipt-index.json) includes the interrupted full run, the fresh run, the paired movement studies and both sets of sparse crossings. The interrupted run recorded six timeouts and one network error. One idle network test process was stopped after all three of its five-minute deadlines elapsed. The full repeat passed all 3,379 tests. The last check repeated the suite on the exact published files after two trailing blank lines were removed.

## How often does the Soldier need to cross?

In the three-point Solo Hellish study, waiting every time left the Choir with 776–1,561 health when the clock expired. All twelve of those Soldiers avoided damage. Crossing at every opportunity cleared all twelve rematches. Spending ten points also let the Soldier clear all twelve while waiting.

The [follow-up study](../reviews/choir-of-moths-2026-12-13/occasional-summary.json) kept the three-point build, both sets of six seeds and the same rules for aiming and firing. Each run attempted one crossing every N eligible gaps. One group started on the first gap and the other on gap N. The sealed flight never counted. The first three result columns show clears. The last shows earned openings over attempts.

| N | From first gap | From gap N | Combined | Earned |
|---:|---:|---:|---:|---:|
| 2 | 12/12 | 10/12 | 22/24 | 321/322 |
| 3 | 8/12 | 9/12 | 17/24 | 218/219 |
| 4 | 0/12 | 4/12 | 4/24 | 165/165 |
| 6 | 0/12 | 0/12 | 0/24 | 108/108 |

Crossing changes the Soldier’s position, sightline and timing. These results describe two scripted routes per seed and interval. They cannot give a guaranteed minimum number of crossings. The [source archive](../reviews/choir-of-moths-2026-12-13/source-receipts.zip) includes the input policy, full outcomes and summary script.

## Human playtest prompts

1. Try Gatehouse on Normal with sound off. Watch for the bar between the rings to give way to two arrows. Can you tell them apart from the small marks along each ribbon? Try one pass in each direction.
2. On Bell Foundry in Brutal, let a second player cross while the first holds. Check whether both players can see the damage window and tell when the next warning starts.
3. In Ossuary Works on Hellish, watch for the X on the sealed flight. Does the hold signal read clearly near cover? Try reduced motion and high contrast, then listen for the seal over the music. Record the input device, locale and any prompt that arrived too late to act.

## Verified protocol 139 previews

Source **9d01995370e609d532fdab65be95841173c00d83**, build **2026.12.12-choir-of-moths**, protocol **139**, catalog **158**. The full local gate and both exact-source workflows passed 3,379 tests and seven checks. Both local previews verified 2,239 files and passed seven checks. Testing uses [5524](http://127.0.0.1:5524/) with backend 2900. Public review uses [5525](http://127.0.0.1:5525/) with backend 2901. [Push workflow](https://github.com/ProgrammingWithYagle/Bullet-Hell-Game-Open-AI-Contest-/actions/runs/49129656831) · [Draft PR workflow](https://github.com/ProgrammingWithYagle/Bullet-Hell-Game-Open-AI-Contest-/actions/runs/49129671563) · [Frozen checks](../reviews/choir-of-moths-2026-12-13/frozen-verification.json).

Protocol 138 Memory Taxer is the verified rollback in `output/review-rollback.zip`. All 4,481 restored files matched. The archive SHA-256 is `0d6a93186006146205ae559d1676a3ba55cd324b1730ed0ee3d308803a5dae9d`. All 213 original private SQLite-related files and the Service Yard patch and log matched their inventories. [Rotation](../reviews/storage-choir-of-moths-2026-12-13/retention-result.json).
