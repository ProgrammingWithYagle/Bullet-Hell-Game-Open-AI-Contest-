# Walking District

A grade 10 Endless exclusive. In Free Play, choose the District directly on any of the six maps. On an Endless run, look for it on the contract vote every fourth fight.

## Read the street

Leave the empty foundations. After 1.8 seconds their corners meet and the buildings rise. The arrows show where they will move. Go between them or use the outside route. A building can push you. Avoid standing on its footprint even when it looks like a shortcut.

**Leave every arm marked with crosses before the corners meet.** A new mark locks to the ground. Its seal shows what called it.

| Seal | What to do |
| --- | --- |
| Peaked roof | Break the building with the gable to cancel its pending strike. |
| Two windows | Break the flat-roofed building to cancel its pending strike. |
| Bell | Move clear. Breaking a building cannot stop this strike. |

You can shoot either building as soon as it rises. Each one falls for the whole team. If you are close enough with a sword, hit the face of the building. A real wall between you and the building still stops your attack. When a teammate has a good shot at one building, take the other.

## Hit the bell

The District takes 60% of normal damage while a building stands and the bell is still closed. Six seconds into each march, the bell opens. Aim at the bell inside the bright ring. The two marks below it show how many buildings have fallen. The ring runs down as time passes.

| Buildings down | Damage through the bell | Time open |
| --- | --- | --- |
| Neither | 1.5× | 4 seconds |
| One | 2× | 4.8 seconds |
| Both | 2.5× | 5.6 seconds |

Breaking a building during the opening also adds time and increases damage on the next hit. If you are standing inside the bell, your shots can hit it first. Step out toward the remaining building to line up the last hit. The whole team shares the opening. Watch for bell strikes as you shoot. Leave both arms at an intersection. A single crossing hits a survivor at most once.

## Rules and checks

A march lasts 13 seconds. Normal streets warn for 1.4 seconds, Brutal for 1.3 and Crazed for 1.2. Buildings have 64, 80 or 96 health respectively. Eleven phase patterns choose the order of single streets, intersections, building calls and bell calls. The director keeps a committed sequence through a health threshold. A stagger cancels pending attacks while preserving an earned opening and its expiration. Sound is optional.

The layout checks both moving paths, a dry approach, sight lines to the buildings, the central bell and a clear path for the boss. Each street checks its own exit against walls, lava and the future sweep of the buildings. The shared warnings carry coordinates, health, timing, shapes and the team result. They omit target identities, private inputs and equipment.

Protocol 148 keeps the original grade, 210-second base deadline, health phases, progression and other 65 encounters. Practice migration checks 26,693 ownership cases issued under protocol 147.

## Development observations

The earlier geometry audit found 120 building tracks over lava, and all six Hellish arenas reproduced a shove into lava from dry ground. On the same 168 rooms and 624 health phases, the revised director kept all 1,584 tracks dry and all foundations immune before the rise. The stationary audit used invulnerability and selected phases. Separate movement trials used ordinary inputs and purchases.

In 72 prepared Raid starts per strategy, the Soldier alone or with an Engineer cleared 24 aiming at the body, 24 aiming at the bell without breaking buildings, 38 breaking one and 72 breaking both. Shots aimed at the body sometimes caught the bell. The movement policy used the same approach in all four groups.

With both buildings targeted and starter Endless gear, the Soldier groups cleared 6 of 36 on the usual clock. They cleared 30 on the doubled Practice clock and 36 on that clock when they spent on damage instead of a medkit. A Soldier following ordinary votes from the Constable cleared the District in slot 12 on Baby, Easy and Normal after restoring earned intermissions. Four other Normal attempts ended earlier in the route.

In the primary-only trials each of the 12 classes dealt boosted damage. Summoner cleared none of 18 without companions. In a separate companion study with different purchases and orders, Focus and Escort each cleared 14 of 24. Hold cleared three. Review direct starts, hold positions and class resources during Free Play tuning. These seeded policies do not establish human difficulty.

Human enjoyment, full in-game rendering, both HUD layouts, physical controls, listening, native-language review and final balance remain open.

## Protocol 148 evidence

![Empty foundations, solid buildings, a marked strike, two different bell openings and a crossing](../reviews/walking-district-2026-12-26/signals.png)

The [six readings](../reviews/walking-district-2026-12-26/signals.json) use the game drawing code, original atlas and positions from native two-player rooms. The canvas simplifies the floor and players and omits the HUD. The [asset checks](../reviews/walking-district-2026-12-26/presentation.json) cover seven combat poses, six sound events, the three props and 63,492 drawing samples. Human review still needs to cover both HUD layouts, live rendering, physical controls, audio and all fifteen languages.

### Can a survivor walk clear?

The [earlier audit](../reviews/walking-district-2026-12-26/issued-terrain.json) counted 1,584 foundations that could take damage before rising and 3,220 ticks with the bell behind a solid building. The [repeat](../reviews/walking-district-2026-12-26/terrain.json) counted zero of each. A stationary player still lacked a clear shot on 177 of 792 openings. The [walking study](../reviews/walking-district-2026-12-26/approaches.json) found an approach in all 180 layouts it tried, allowing half a second to react at base Tank speed. The latest arrival was at tick 147 of 180.

The [six old shove locations](../reviews/walking-district-2026-12-26/issued-witnesses.json) reproduced lava damage before the change. The [extended repeat](../reviews/walking-district-2026-12-26/durability.json) raised health to survive unrelated street strikes and recorded zero lava damage. The [survivor](../reviews/walking-district-2026-12-26/shove.json) and [larger companion](../reviews/walking-district-2026-12-26/ward.json) sweeps covered 58,764 and 63,910 stationary positions respectively. The [warning study](../reviews/walking-district-2026-12-26/street-warnings.json) recorded a source seal for all 260,928 placements. The [timing study](../reviews/walking-district-2026-12-26/patterns.json) exercised all eleven sequences, including injected breaks before impact.

The [previous contact checks](../reviews/walking-district-2026-12-26/previous-contact.json) found sword attacks stopped by the target itself. The [repeat](../reviews/walking-district-2026-12-26/contact.json) verified all twelve direct strikes and the blocking effect of intervening cover. The [companion study](../reviews/walking-district-2026-12-26/companions.json) tracked 18 matched fights per order for 48 seconds each. Companions landed 66 of 139 final blows on buildings with Focus, 41 of 130 with Hold and 18 of 125 with Escort. The Summoner used the first purchased weapon and did not use Gather. The orders take effect at different times. These counts include the time spent waiting to issue each order.

### Is it worth breaking a building?

The [108 matched sets](../reviews/walking-district-2026-12-26/comparison.json) hold party, form, purchases, map, seed and response time constant across four plans. The second Raid set uses different seeds and a longer delay. Each row counts clears across six arenas, three forms and two party sizes.

| Starting conditions | Aim at body | Aim at bell | Break one | Break both |
| --- | ---: | ---: | ---: | ---: |
| Prepared Raid | 12/36 | 12/36 | 18/36 | 36/36 |
| Second Raid set | 12/36 | 12/36 | 20/36 | 36/36 |
| Starter Endless | 0/36 | 0/36 | 0/36 | 6/36 |

### Can a late break still help?

The [opening checks](../reviews/walking-district-2026-12-26/free-play-openings.json) restored 180 combinations of mode, map, form and timer. The starter Soldier broke both buildings in 130 cases. In a [separate test](../reviews/walking-district-2026-12-26/late-break.json) the Soldier deliberately delayed the second break and moved off the open bell toward the remaining building. All 180 attempts reached 2.5× and recorded at least 3 hits at that level. These trials stop after the opening.

In the [full-fight comparison](../reviews/walking-district-2026-12-26/timers.json), both approaches try to break both buildings immediately. The sidestep applies only if one is still standing when the bell opens. The longer timer uses the central approach. Each row includes all 36 trials, including losses, in the mean time.

| Purchase | Approach | Clock | Clears | Mean time | Took a hit |
| --- | --- | --- | ---: | ---: | ---: |
| Medkit | Center | Regular | 6/36 | 277.5 s | 0 |
| Medkit | Sidestep | Regular | 6/36 | 277.5 s | 0 |
| Medkit | Center | Double | 30/36 | 404.3 s | 0 |
| Damage | Center | Regular | 12/36 | 272.4 s | 0 |
| Damage | Sidestep | Regular | 12/36 | 272.3 s | 0 |
| Damage | Center | Double | 36/36 | 342.6 s | 0 |

### How much do active abilities change a direct start?

The comparisons above use primary fire. In the [ability trials](../reviews/walking-district-2026-12-26/abilities.json) the Soldier takes Ballistics and both players buy damage for their starting weapons. They either fire without abilities, use abilities as they come off cooldown, or save them for an opening. In the last column the Engineer spends three remaining points on weapon skills and both players use abilities when ready. These direct Endless starts keep the regular timer.

| Form | Group | Primary | As ready | During bell | Engineer trained |
| --- | --- | ---: | ---: | ---: | ---: |
| Normal | Soldier | 6/6 | 6/6 | 6/6 | — |
| Normal | Soldier and Engineer | 6/6 | 6/6 | 6/6 | 6/6 |
| Brutal | Soldier | 0/6 | 0/6 | 0/6 | — |
| Brutal | Soldier and Engineer | 0/6 | 6/6 | 6/6 | 6/6 |
| Hellish Crazed | Soldier | 0/6 | 0/6 | 0/6 | — |
| Hellish Crazed | Soldier and Engineer | 0/6 | 6/6 | 6/6 | 6/6 |

The [solo trials](../reviews/walking-district-2026-12-26/solo-starts.json) used the same six configurations per class on Gatehouse and Ossuary Works, with weapon skills, a damage upgrade and active abilities. Each entry in the first three columns counts clears. The fourth counts fights where a broken building led to a stronger bell hit. The same movement and ability policy can miss class-specific techniques. The six Soldier trials reproduced the earlier combat records.

| Class | Normal | Brutal | Hellish Crazed | Boosted hit | Timeouts | Hits taken |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Soldier | 2/2 | 0/2 | 0/2 | 6/6 | 4 | 0 |
| Swordsman | 2/2 | 2/2 | 0/2 | 6/6 | 0 | 6 |
| Summoner | 2/2 | 0/2 | 0/2 | 6/6 | 4 | 0 |
| Mage | 2/2 | 1/2 | 0/2 | 6/6 | 3 | 0 |
| Heavy | 2/2 | 2/2 | 2/2 | 6/6 | 0 | 2 |
| Tank | 2/2 | 2/2 | 0/2 | 6/6 | 0 | 21 |
| Ranger | 0/2 | 0/2 | 0/2 | 6/6 | 6 | 0 |
| Assassin | 2/2 | 0/2 | 0/2 | 6/6 | 2 | 7 |
| Medic | 0/2 | 0/2 | 0/2 | 6/6 | 6 | 1 |
| Engineer | 2/2 | 2/2 | 0/2 | 6/6 | 2 | 0 |
| Alchemist | 2/2 | 0/2 | 0/2 | 6/6 | 4 | 0 |
| Bard | 2/2 | 2/2 | 0/2 | 6/6 | 2 | 0 |

The twelve classes cleared 20 of 24 Normal starts, 11 of 24 Brutal and two of 24 Hellish Crazed. Heavy earned the two Crazed clears. Medic and Ranger reached the deadline in all six of their attempts. The [movement replay](../reviews/walking-district-2026-12-26/movement-risk.json) matched all four Crazed Tank and Assassin fights. Neither player was pushed by a building. Aimed Rescue Charges and Shadow Steps entered lava, and the controller could not steer back out. Withholding these abilities prevented all 21 lava hits, but all four replays reached the deadline. Check your landing point before using movement skills.

### How late can the group respond?

This [eight-direction study](../reviews/walking-district-2026-12-26/combat.json) delays the response to marked streets. Actors still aim and navigate. One group ignores street warnings entirely. These inputs model specific policies. A player can choose different routes or miss the visual cue.

| Wait after a warning | Clears | Runs with injury | Hits | Lava hits |
| --- | ---: | ---: | ---: | ---: |
| 0.50 s | 36/36 | 0 | 0 | 0 |
| 0.70 s | 36/36 | 0 | 0 | 0 |
| 0.83 s | 24/36 | 12 | 54 | 0 |
| 1.00 s | 22/36 | 16 | 74 | 0 |
| No response | 0/36 | 36 | 294 | 0 |

### What survives a disconnect?

The [six transport cases](../reviews/walking-district-2026-12-26/native.json) used the complete optimized Worker and a guest in an actual two-player room for each form. The host and guest agreed on 1,251 common active updates. The [two Crazed reconnections](../reviews/walking-district-2026-12-26/reconnection.json) preserved the shared bonus and its original ending tick. The separate [simulated rosters](../reviews/walking-district-2026-12-26/rosters.json) used 8, 16 and 50 players.

One Brutal peer missed the second break in the [first run](../reviews/walking-district-2026-12-26/first-native-attempt.json). The [traced repeat](../reviews/walking-district-2026-12-26/bell-foundry-trace.json) reproduced a single break. The second building had 4.48 health remaining when the pistol reloaded. The next shot hit the open bell for double damage. The successful checks changed the test movement, kept the Worker bytes identical and measured the late gain to 2.5×.

The [mode checks](../reviews/walking-district-2026-12-26/entrypoints.json) covered 18 entries. On the [Baby](../reviews/walking-district-2026-12-26/endless-baby.json), [Easy](../reviews/walking-district-2026-12-26/endless-easy.json) and [Normal](../reviews/walking-district-2026-12-26/endless-normal.json) routes, the Soldier earned gear between encounters and reached the District by voting. The [issued archive](../reviews/walking-district-2026-12-26/issued-practice-binding.json) supplies the separate ownership checks.

All 3,561 tests passed in the [seven local checks](../reviews/walking-district-2026-12-26/source-verification.json). The [evidence index](../reviews/walking-district-2026-12-26/source-receipt-index.json) binds the recorded trials and earlier attempts. Human acceptance and final balance remain open.

## Verified protocol 148 previews

Source **1a714ffcdb7baad1404aa59f63a2c5a5e45af2dd**, build **2026.12.26-walking-district**, protocol **148**, catalog **158**. The full local gate and both exact-source workflows passed 3,561 tests and seven checks. Both local previews verified 2,239 files and passed seven checks. Testing uses [5544](http://127.0.0.1:5544/) with backend 2920. Local public-audience review uses [5545](http://127.0.0.1:5545/) with backend 2921. [Push workflow](https://github.com/ProgrammingWithYagle/Bullet-Hell-Game-Open-AI-Contest-/actions/runs/52059556486) · [Draft PR workflow](https://github.com/ProgrammingWithYagle/Bullet-Hell-Game-Open-AI-Contest-/actions/runs/52059570068) · [Frozen checks](../reviews/walking-district-2026-12-26/frozen-verification.json).

Protocol 147 Zero-Hour Conductor is the verified rollback in `output/review-rollback.zip`. All 4,481 restored files matched. The archive SHA-256 is `56345e76d8ab0712ffc2a4a44a5290c538995df5f727a271599d86590ec1ac17`. All 213 original private SQLite-related files and the Service Yard patch and log matched their inventories. [Rotation](../reviews/storage-walking-district-2026-12-26/retention-result.json).

Each audience ran an HTTP check, three optimized Solo Worker cases and three two-client cases. The first opening started with neither building broken. The second started with one down. Breaking the other during the opening added 24 ticks and raised the multiplier from 2× to 2.5×. Both players saw the same shared cues. The tests recorded actual damage through both openings.

In [four disconnect trials](../reviews/walking-district-2026-12-26/recovery-frozen.json), a guest rejoined after the first break or during the opening. The original clock kept running. Each run recorded a single opening, both breaks and damage after recovery. Matched active updates after the guest rejoined include testing (115 after the first break, 31 during the opening) and public (117 after the first break, 31 during the opening).

### How should a pair choose targets?

The [108 Raid trials](../reviews/walking-district-2026-12-26/party-targets.json) paired all twelve classes. Each team tried two maps with the order reversed on the second, three forms and three targeting plans. Both players used weapon skills, the first purchased weapon, abilities and eight-direction movement with a 0.4 second delay on street warnings. A player who cannot line up the preferred building may shoot the other. Abilities and companions can also hit an unintended target.

| First priority | Clears | Mean time | Buildings broken | Both landed final hits | Hit at 2.5× | Runs with injury | Lava hits |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Same building | 33/36 | 164.5 s | 920 | 33/36 | 36/36 | 9 | 35 |
| Opposite buildings | 34/36 | 163.9 s | 920 | 34/36 | 36/36 | 8 | 38 |
| One player aims at buildings | 31/36 | 170.2 s | 878 | 6/36 | 36/36 | 7 | 42 |

Each team entry shows clears and mean time for all six attempts, including any losses. Compare plans within a row. Different teams used different maps and seeds.

| Team | Same building | Opposite buildings | One breaker |
| --- | ---: | ---: | ---: |
| Medic and Swordsman | 6/6 · 141.7 s | 6/6 · 142.1 s | 6/6 · 145.3 s |
| Ranger and Summoner | 6/6 · 204.8 s | 6/6 · 204 s | 5/6 · 212.5 s |
| Mage and Tank | 5/6 · 177.3 s | 4/6 · 193.8 s | 4/6 · 194.4 s |
| Assassin and Soldier | 4/6 · 188.3 s | 6/6 · 169.2 s | 4/6 · 188.8 s |
| Bard and Engineer | 6/6 · 145.9 s | 6/6 · 145.8 s | 6/6 · 149.4 s |
| Alchemist and Heavy | 6/6 · 128.9 s | 6/6 · 128.6 s | 6/6 · 130.9 s |

These scripts measure movement and damage in specific starting conditions. Human checks still include reading the two seals in a crowd, stepping out of the bell to aim at a building, distinguishing street and bell sounds, using physical controls and checking the translated prompts.
