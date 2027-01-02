# Zero-Hour Conductor

A grade 9+ Endless exclusive. The route can offer an exclusive every fourth fight. In Free Play, pick the Conductor directly on any of the six maps.

## Wait for the rim to fill

Four lanes appear beside the podium. On the beat, the three lanes marked with crosses strike once. You can leave the floor completely or stand clear of the edges in the open lane. The center ring offers a reason to stay.

**Stand in the ring when the gold rim fills. Then follow the arrow.** Each new ring is in a neighboring lane. The first warning lasts at least 1.8 seconds and stretches for a long approach. The next three beats come 0.9 seconds apart. In Brutal and Crazed, check the exact position along the lane as well. The Conductor appears at the large empty circle and glides along the marked line. Keep firing as you move. To shorten the next step, stand a little toward the arrow while keeping your center inside the ring. Wait for the beat before crossing.

Look at the four marks by the Conductor’s feet. Anyone can score a beat for the team. One player can dance through all four, or teammates can take turns. Stand in the ring without crossing a live lane on the strike. A single beat only counts once, even when two survivors are inside together.

| Team marks | What happens after beat four |
| --- | --- |
| Four | The team deals **1.9× damage for 4.8 seconds**. |
| Three | The team deals **1.9× damage for 3.6 seconds**. |
| Two or fewer | The Conductor calls down one spotlight for each missed beat. |

Each spotlight locks onto a position for 1.2 seconds. Leave the circle before its rim fills. Spread out before the next warning so a new light catches fewer teammates. Every spotlight has its own cross and countdown. The fight is playable with sound off.

## Rules and checks

Protocol 147 keeps the existing threat grade, health phases, timers, equipment, progression and other 65 encounter definitions. One public sequence carries the floor, ring positions, landing, stride, shared score and timing. It contains no player names, target identities, inputs or loadouts. Hidden players can score. Only visible, connected survivors draw the stage and spotlight aim. Companions, decoys and disconnected survivors cannot score.

The director commits the pattern before the first beat. Changing phases keeps the announced order. Interruptions retire pending attacks and preserve the original expiry of an earned reward. Each lane checks the full sweep of a survivor’s body and can damage that survivor once per beat. The first approach uses the base Tank walk speed, a half-second response allowance and room to stand off the ring. A position exactly tangent to cover can pin a synthetic actor in shared movement. The director excludes that position from targeting. The walking study also checked the 0.0006 px margin left by a six-pixel head-on movement step. Review any shared movement change across encounters during Free Play polish.

## Development observations

In the protocol 146 baseline, 504 of 2,808 lane changes exceeded the fastest class’s movement budget even without cover. In the replacement, all 2,808 adjacent transitions fit the slowest base walk in the same 168-room study. The stationary geometry audit used invulnerability and sampled phase thresholds. Separate trials used real inputs, purchases and damage.

Direct-start tests used a Soldier alone and a Soldier with an Engineer on all six maps. On Hellish Crazed the prepared Raid groups cleared all 12 trials aiming for three marks and all 12 aiming for four. None cleared by evading without scoring. With four marks, the starter Endless groups cleared 0 of 12 at the usual deadline. Spending on damage brought that to 6 of 12. Both spending plans cleared 12 of 12 with the doubled Practice clock. These are results for the tested policies and seeds.

In three natural Endless runs, a Soldier restored earned intermissions and voted for the Conductor in slot eight on Baby, Easy and Normal. All three cleared and used the damage window. The equipment earned along the way differs from a direct start. Check later rotations and other classes before changing the clock.

Human enjoyment, live rendering, both HUD layouts, physical controls, listening, native-language review and final balance remain open.

## Protocol 147 evidence

![The landing, the first ring, shared marks, the damage window and two spotlights](../reviews/zero-hour-conductor-2026-12-25/signals.png)

The [six frames](../reviews/zero-hour-conductor-2026-12-25/signals.json) use the original atlas and game drawing code with positions recorded from native rooms. The study simplifies the floor and players and omits the HUD. The [drawing checks](../reviews/zero-hour-conductor-2026-12-25/presentation.json) cover 63,492 combinations. Readability during live play, the mix of the six sounds and the wording in all fifteen languages still need human review.

### Can players reach the next ring?

The [previous sequence](../reviews/zero-hour-conductor-2026-12-25/issued-terrain.json) had 304 safe centers obstructed by terrain. The [new sequence](../reviews/zero-hour-conductor-2026-12-25/terrain.json) had none in the same 168 rooms and 624 phase cases. The Conductor moved for 100,224 of 299,520 ticks. A clear shot from the starting position was possible for 292,812 ticks, up from 162,240. Standing still earned no damage windows in this sample.

The [floor survey](../reviews/zero-hour-conductor-2026-12-25/floor.json) sampled 19,483 mobile starts and 204,714 transitions. Of 90,984 approaches, 439 required a bend. The [walking study](../reviews/zero-hour-conductor-2026-12-25/approaches.json) covered all eleven patterns at base Tank speed, including a phase change just before the first strike. The [spotlight study](../reviews/zero-hour-conductor-2026-12-25/moving-floor.json) found an escape within 114 pixels in all 58,449 cases.

### How much time does a step leave?

The [first timing study](../reviews/zero-hour-conductor-2026-12-25/comparison.json) used 2,160 simulated responses. The [follow-up](../reviews/zero-hour-conductor-2026-12-25/arrows.json) paired two targets across all twelve classes, six arenas, three forms and two movement styles. One aimed at the center. The other aimed 18 pixels from the center toward the next ring whenever an arrow appeared. All 864 overlapping center trials reproduced the first results exactly.

Each group below has 432 trials. Delay applies at the start and after each beat. The test used only primary fire through tick 416. The columns count trials that earned a window, dealt damage in a window or took a hit. A trial can count in several columns.

| Delay | Center earned | Dealt damage | Took a hit | Arrow earned | Dealt damage | Took a hit |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 0.5 s | 432 | 432 | 0 | 432 | 432 | 0 |
| 0.6 s | 398 | 398 | 67 | 432 | 432 | 21 |
| 0.7 s | 6 | 6 | 396 | 348 | 348 | 283 |

These delays model repeated input waits. A player can read ahead, miss the direction cue or change course early. Check that the next direction remains visible when teammates cross a ring.

### What do the extra marks buy?

The [936 combat runs](../reviews/zero-hour-conductor-2026-12-25/comparison.json) compare three plans on 312 matched setups. The players walked through the open lane away from the ring, aimed for three marks or aimed for all four. Each setup kept the same map, seed, form, party, purchases and input delay. The table counts clears.

| Sample | Investment | Avoid | Aim for three | Aim for four |
| --- | --- | ---: | ---: | ---: |
| First set | Endless, starter | 6/36 | 18/36 | 18/36 |
| First set | Endless, damage | 6/36 | 18/36 | 24/36 |
| First set | Raid, prepared | 18/36 | 36/36 | 36/36 |
| First set | Raid, reserve | 24/36 | 36/36 | 36/36 |
| Second set | Endless, starter | 6/36 | 18/36 | 18/36 |
| Second set | Endless, damage | 6/36 | 18/36 | 24/36 |
| Second set | Raid, prepared | 18/36 | 36/36 | 36/36 |
| Second set | Raid, reserve | 24/36 | 36/36 | 36/36 |
| Baby | Endless, starter | 12/12 | 12/12 | 12/12 |
| Baby | Raid, prepared | 12/12 | 12/12 | 12/12 |

### Did the same equipment work solo and in a pair?

On Hellish Crazed, all of these teams dealt damage in an earned window while aiming for all four marks. The Soldier played alone or with an Engineer. Health left is the mean fraction of starting boss health at the end of each trial, including zero for a clear.

| Sample | Investment | Solo clears | Health left | Pair clears | Health left |
| --- | --- | ---: | ---: | ---: | ---: |
| First set | Endless, starter | 0/6 | 28.5% | 0/6 | 4.4% |
| First set | Endless, damage | 0/6 | 20.6% | 6/6 | 0.0% |
| First set | Raid, prepared | 6/6 | 0.0% | 6/6 | 0.0% |
| First set | Raid, reserve | 6/6 | 0.0% | 6/6 | 0.0% |
| Second set | Endless, starter | 0/6 | 28.6% | 0/6 | 4.5% |
| Second set | Endless, damage | 0/6 | 20.8% | 6/6 | 0.0% |
| Second set | Raid, prepared | 6/6 | 0.0% | 6/6 | 0.0% |
| Second set | Raid, reserve | 6/6 | 0.0% | 6/6 | 0.0% |

In both samples every Endless clear with the damage upgrade came from a pair. A solo Soldier with the same upgrade took 337 to 340 seconds in the first sample with the longer clock. The usual limit is 270 seconds.

The [doubled timer runs](../reviews/zero-hour-conductor-2026-12-25/timers.json) replayed the first set of 72 Endless trials aiming for all four rings. Each matched the original state at the original end tick. The longer clock let all 30 missed clears finish. The shared clock is unchanged. The second set uses a different seed and a ten-tick delay in place of six, so this comparison cannot separate those effects.

### Can players reach the fight and share a reward?

The [mode checks](../reviews/zero-hour-conductor-2026-12-25/entrypoints.json) cover 18 entries. The [Free Play checks](../reviews/zero-hour-conductor-2026-12-25/free-play-openings.json) cover 180 starts and restores across Short, Standard, Long, Raid and Endless. The [roster checks](../reviews/zero-hour-conductor-2026-12-25/rosters.json) include parties of 8, 16 and 50. The [previous edition](../reviews/zero-hour-conductor-2026-12-25/issued-practice-binding.json) supplies 26,693 ownership cases. These are the results for the three natural routes.

| Run | Seed | Slot | Conductor time | Windows | Fights banked |
| --- | ---: | ---: | ---: | ---: | ---: |
| [baby](../reviews/zero-hour-conductor-2026-12-25/endless-baby.json) | 2853 | 8 | 48.2 s | 3 | 8 |
| [easy](../reviews/zero-hour-conductor-2026-12-25/endless-easy.json) | 2853 | 8 | 51.7 s | 3 | 8 |
| [normal](../reviews/zero-hour-conductor-2026-12-25/endless-normal.json) | 2903 | 8 | 83.4 s | 7 | 8 |

The [first transport run](../reviews/zero-hour-conductor-2026-12-25/first-native-attempt.json) passed five of six cases. The Brutal guest fell at tick 705 in Bell Foundry. A [traced run](../reviews/zero-hour-conductor-2026-12-25/bell-foundry-trace.json) then earned the opening. The original run lacks a full movement trace, so the cause remains unresolved.

The [unchanged repeat](../reviews/zero-hour-conductor-2026-12-25/native.json) passed all three optimized Solo and three two-client cases. Both clients agreed on the cues in 997 paired active updates. In the [disconnect trials](../reviews/zero-hour-conductor-2026-12-25/reconnection.json), the guest returned after earning the first mark or during the attack window. The mark held and the original window expired on schedule.

The [seven local checks](../reviews/zero-hour-conductor-2026-12-25/source-verification.json) passed with 3,544 tests. The [evidence index](../reviews/zero-hour-conductor-2026-12-25/source-receipt-index.json) identifies the archived inputs and logs. These results leave human play, device feedback, enjoyment and final balance open.

## Verified protocol 147 previews

Source **73971e73596a4558d30c6987a6bdff590f41f53d**, build **2026.12.25-zero-hour-conductor**, protocol **147**, catalog **158**. The full local gate and both exact-source workflows passed 3,544 tests and seven checks. Both local previews verified 2,239 files and passed seven checks. Testing uses [5542](http://127.0.0.1:5542/) with backend 2918. Local public-audience review uses [5543](http://127.0.0.1:5543/) with backend 2919. [Push workflow](https://github.com/ProgrammingWithYagle/Bullet-Hell-Game-Open-AI-Contest-/actions/runs/51905687402) · [Draft PR workflow](https://github.com/ProgrammingWithYagle/Bullet-Hell-Game-Open-AI-Contest-/actions/runs/51905704064) · [Frozen checks](../reviews/zero-hour-conductor-2026-12-25/frozen-verification.json).

Protocol 146 Salt Patriarch is the verified rollback in `output/review-rollback.zip`. All 4,481 restored files matched. The archive SHA-256 is `b4dd3c4571420418cb70195dee57274b663537171a74a6f9005aa90e7a401122`. All 213 original private SQLite-related files and the Service Yard patch and log matched their inventories. [Rotation](../reviews/storage-zero-hour-conductor-2026-12-25/retention-result.json).

Each audience ran an HTTP room check, three optimized Solo fights and three two-client fights. The player skipped the first set of rings, escaped four spotlights and earned a damage window in the second set. The cases cover Normal in Gatehouse, Brutal in Bell Foundry and Hellish Crazed in Ossuary Works.

In the [four recovery trials](../reviews/zero-hour-conductor-2026-12-25/recovery-frozen.json), a guest disconnected after scoring the first mark or after the window began. Every team retained its score and the original window. The returning players and their hosts agreed on the following counts of shared active updates for testing (120 after the early disconnect and 71 after the later one) and public (115 after the early disconnect and 70 after the later one).

### What could explain the first Bell Foundry loss?

The room server picks a fresh random seed. The seed in a peer report records the requested setting. Only the optimized Solo case uses that supplied seed. The first loss has no movement trace. The successful diagnostic run recorded 372 intervals between 373 views.

In the [control timing study](../reviews/zero-hour-conductor-2026-12-25/bell-foundry-controls.json), sixteen fixed seeds gave the same marks and hits for each of fourteen input schedules. A second simulation used the recorded intervals with zero to three additional ticks of input delay. The stress cases skipped updates in each three-second period, shifting the start of the gap across fifteen positions. Both actors used the same schedule. The table counts trials.

| Gap every three seconds | Trials | Damage in window | Took a hit | Fell | Fell at tick 705 |
| --- | ---: | ---: | ---: | ---: | ---: |
| 0.0 s | 4 | 4 | 2 | 0 | 0 |
| 0.2 s | 60 | 59 | 20 | 1 | 0 |
| 0.4 s | 60 | 57 | 26 | 3 | 0 |
| 0.8 s | 60 | 46 | 43 | 9 | 3 |
| 1.2 s | 60 | 23 | 59 | 28 | 1 |

Four trials ended at the same tick as the original guest loss. In all four, the team missed every mark on the second sequence and the fourth spotlight downed the guest. The simulation demonstrates a possible failure path. The first session has no evidence of gaps this long. Test busy rooms and slower devices separately.

### Which classes could use the window?

The [144 solo Raid trials](../reviews/zero-hour-conductor-2026-12-25/mixed.json) used Ossuary Works and Crown Crypt on all three forms. Each player spent ten skill points along the first weapon path, bought the 240-coin weapon and a medkit, then spent remaining funds on upgrades. The two plans used the same purchases and a nine-tick delay on new beats. One plan evaded the strike away from the scoring ring. The other aimed for all four rings.

Aiming for all four gave 62 clears out of 72. Evading gave 38. The last two columns describe losses while aiming for the rings. The two window counts include every earned window, even if the player missed the attack.

| Class | Evade wins | Ring wins | Fights with window damage on rings | Evade windows | Ring windows | Timeouts | Earlier losses |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Soldier | 2/6 | 6/6 | 6/6 | 0 | 96 | 0 | 0 |
| Heavy | 6/6 | 6/6 | 6/6 | 0 | 61 | 0 | 0 |
| Tank | 4/6 | 5/6 | 6/6 | 0 | 74 | 0 | 1 |
| Medic | 2/6 | 4/6 | 6/6 | 0 | 110 | 2 | 0 |
| Mage | 2/6 | 4/6 | 6/6 | 0 | 111 | 2 | 0 |
| Engineer | 4/6 | 6/6 | 6/6 | 0 | 86 | 0 | 0 |
| Assassin | 4/6 | 5/6 | 6/6 | 0 | 66 | 0 | 1 |
| Bard | 4/6 | 6/6 | 6/6 | 0 | 94 | 0 | 0 |
| Swordsman | 5/6 | 6/6 | 6/6 | 0 | 83 | 0 | 0 |
| Summoner | 0/6 | 2/6 | 6/6 | 0 | 118 | 4 | 0 |
| Ranger | 2/6 | 6/6 | 6/6 | 0 | 105 | 0 | 0 |
| Alchemist | 3/6 | 6/6 | 6/6 | 0 | 96 | 0 | 0 |

### What changed with different purchases?

In [216 more matches](../reviews/zero-hour-conductor-2026-12-25/raid-weapons.json), each class kept its skill path and aimed for the four rings. The first three columns use the selected weapon without additional supplies or upgrades. The last column repeats the prepared results from the table above. The 460-coin weapon leaves too little for a medkit on Hellish.

| Class | Starter | 240 coins | 460 coins | Prepared 240 |
| --- | ---: | ---: | ---: | ---: |
| Soldier | 2/6 | 5/6 | 6/6 | 6/6 |
| Heavy | 6/6 | 6/6 | 6/6 | 6/6 |
| Tank | 2/6 | 5/6 | 4/6 | 5/6 |
| Medic | 0/6 | 2/6 | 6/6 | 4/6 |
| Mage | 2/6 | 4/6 | 6/6 | 4/6 |
| Engineer | 4/6 | 6/6 | 6/6 | 6/6 |
| Assassin | 2/6 | 4/6 | 6/6 | 5/6 |
| Bard | 2/6 | 6/6 | 6/6 | 6/6 |
| Swordsman | 4/6 | 6/6 | 5/6 | 6/6 |
| Summoner | 2/6 | 2/6 | 2/6 | 2/6 |
| Ranger | 0/6 | 4/6 | 6/6 | 6/6 |
| Alchemist | 2/6 | 6/6 | 6/6 | 6/6 |
| All classes | 28/72 | 56/72 | 65/72 | 62/72 |

### When should a player commit a movement skill?

The [66 movement trials](../reviews/zero-hour-conductor-2026-12-25/raid-movement.json) kept the prepared gear. The first plan reproduced all 18 earlier fights for these three classes. The second steered away from the center of a lava pit on contact. The remaining plans kept that escape and waited until the team window had been visible for nine ticks before sending a reserved ability. The last column counts earned windows over sequences begun.

| Class | Plan | Wins | Fights with hits | Hits | Lava hits | Windows |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Assassin | As ready | 5/6 | 6 | 14 | 6 | 66/67 |
| Assassin | Escape lava | 6/6 | 6 | 8 | 0 | 73/74 |
| Assassin | Save movement | 6/6 | 0 | 0 | 0 | 72/72 |
| Assassin | Save concealment | 5/6 | 5 | 8 | 0 | 89/91 |
| Assassin | Save both | 6/6 | 0 | 0 | 0 | 94/94 |
| Tank | As ready | 5/6 | 2 | 7 | 0 | 74/88 |
| Tank | Escape lava | 5/6 | 2 | 7 | 0 | 74/88 |
| Tank | Save movement | 6/6 | 0 | 0 | 0 | 82/85 |
| Swordsman | As ready | 6/6 | 1 | 1 | 0 | 83/83 |
| Swordsman | Escape lava | 6/6 | 1 | 1 | 0 | 83/83 |
| Swordsman | Save movement | 6/6 | 0 | 0 | 0 | 80/81 |

On these two maps, saving Shadow Step, Rescue Charge or Measured Cut for the opening gave 18 clears with no hits. Steering out of lava on contact saved the Assassin in Crown Crypt. Saving only the two concealment skills still left one loss. Try keeping movement skills available until the fourth beat, especially when a charge would carry you beyond the next ring.

### When did the Summoner use Gather?

The [72 Summoner trials](../reviews/zero-hour-conductor-2026-12-25/raid-gather.json) compare using Gather while attacking whenever available, waiting until a companion falls to half health, and withholding it. The twelve-point plan buys two more Beaconwork side skills. The ten-point immediate trials reproduce their two earlier equipment groups.

| Skill points | Gear | Ready | Injured | Never |
| ---: | --- | ---: | ---: | ---: |
| 10 | Prepared 240 | 2/6 | 2/6 | 2/6 |
| 10 | Bare 460 | 2/6 | 2/6 | 2/6 |
| 12 | Prepared 240 | 2/6 | 2/6 | 2/6 |
| 12 | Bare 460 | 2/6 | 2/6 | 4/6 |

| Form | Wins | Timeouts | Earlier losses |
| --- | ---: | ---: | ---: |
| Normal | 24 | 0 | 0 |
| Brutal | 2 | 22 | 0 |
| Hellish Crazed | 0 | 24 | 0 |

Only two Brutal trials cleared within the usual time. Both used the 460-coin weapon, twelve skill points and no Gather. Across all three forms the 46 losses occurred at the deadline.

### Can orders or different purchases help?

The [order comparison](../reviews/zero-hour-conductor-2026-12-25/raid-orders.json) kept those twelve skill points and withheld Gather. Escort was the default. The other players ordered Focus after marking the boss or Hold once the first window had been visible for nine ticks. The first twelve Escort comparisons on the prepared staff and crook matched their earlier trials exactly.

The upgraded Caller’s Baton puts two levels into damage and two into fire rate. The prepared Braided Staff includes a medkit. Its other setup buys damage, fire rate and reload. The Surveyor’s Crook uses no upgrades. The last column shows boss health left in Ossuary Works and Crown Crypt on Hellish, in that order.

| Order | Purchases | Normal | Brutal | Hellish Crazed | Health left |
| --- | --- | ---: | ---: | ---: | ---: |
| Escort | Staff, prepared | 2/2 | 0/2 | 0/2 | 22.9% and 16.4% |
| Escort | Crook | 2/2 | 2/2 | 0/2 | 12.7% and 10.9% |
| Escort | Baton, upgraded | 2/2 | 0/2 | 0/2 | 26.3% and 19.2% |
| Escort | Staff, reload | 2/2 | 0/2 | 0/2 | 22.6% and 14.4% |
| Focus | Staff, prepared | 2/2 | 0/2 | 0/2 | 20.7% and 13.8% |
| Focus | Crook | 2/2 | 2/2 | 0/2 | 9.5% and 5.9% |
| Focus | Baton, upgraded | 2/2 | 1/2 | 0/2 | 5.5% and 19.1% |
| Focus | Staff, reload | 2/2 | 0/2 | 0/2 | 20.6% and 9.2% |
| Hold | Staff, prepared | 2/2 | 0/2 | 0/2 | 49.9% and 43.5% |
| Hold | Crook | 2/2 | 0/2 | 0/2 | 45.8% and 40.7% |
| Hold | Baton, upgraded | 1/2 | 0/2 | 0/2 | 54.7% and 56.2% |
| Hold | Staff, reload | 2/2 | 0/2 | 0/2 | 49.6% and 43.2% |

With the Surveyor’s Crook, both Escort and Focus finished both Brutal fights. On Hellish, Focus left 9.5% and 5.9% boss health, compared with 12.7% and 10.9% for Escort. No order and purchase combination finished a Hellish trial by the deadline. Hold left more than 40% on both maps with each purchase plan. Compare later earned runs before changing any class values.

The class tables measure scripted play on two maps. The results depend on the starting budget, the timing of movement and ability use, and how well each weapon can reach the moving Conductor. Review later encounters in earned runs and try shooting while reading the next arrow on physical controls before tuning classes or the timer.
