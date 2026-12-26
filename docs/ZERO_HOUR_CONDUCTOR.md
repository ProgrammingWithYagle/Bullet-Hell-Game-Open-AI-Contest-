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
