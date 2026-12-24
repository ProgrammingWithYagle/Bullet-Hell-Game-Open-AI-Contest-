# Salt Patriarch

A grade 9 finale in Black Bell Pilgrimage. Choose Salt Patriarch in Free Play to practice on any of the six floors. The last Pilgrimage vote can also offer the fight.

## Cross one gate

Two walls move inward in three steps. Each has a 200-pixel opening. The dark diamonds show the tips of a wall. The small diamonds by the gap count the steps. The bars fill after 1.6 seconds and last one second. Each wall pair can hit the same target once during that step.

**Hold Interact while walking across both stripes of either gate.** Start outside the first stripe, cross the pad and keep walking past the other stripe. Both directions work. Start during the warning or cross while the walls are active. If you are already between the stripes, step outside first. A teammate can take the other gate. One full crossing breaks both walls for everyone. If you only want to escape, walk through the opening without holding Interact.

A broken gate buys two seconds before the next attack and opens a 3.4-second window for everyone to deal **1.8× damage**. The gold ring at the Patriarch’s feet shows the time left. A diamond marks where the Patriarch will reform and a dotted line shows the stride. Breaking the farther gate draws the Patriarch toward it. The landing and stride are safe.

## Leave the crystal lines

Between steps a cross marks a survivor’s position. All the lines through it strike together after 1.2 seconds. Walk between them before the dial empties. The lines stay at the marked spot even if the survivor leaves. Brutal and Crazed can aim again. Watch for another cross and a fresh dial.

## Implementation and verification

Protocol 146 keeps all threat grades, health phases, timers, equipment, progression and the other 65 encounter definitions. Gate claims belong to one continuous crossing by one connected survivor. Disconnecting, releasing Interact or switching pads clears that attempt. A break cancels just this step. The next step always has a full warning. Phase changes apply on the next cast. Stagger clears pending attacks and preserves the remaining earned window. An encounter reset clears the whole sequence.

The three-step base sequence lasts 12 seconds. Each extra crystal warning and impact adds 1.4 seconds. Each break adds two seconds. Critical timings use the 30 Hz combat clock. The server keeps participant progress private. The opening and all collision shapes are shared. The client uses the existing action atlas, six distinct signals from the shipped effects bank and the existing Three White Steps track.

The encounter tests cover swept contacts, real walking and firing, multi-player claims, locked warnings, all eleven patterns, the dry crossing and exit geometry, retained Practice ownership and the fifteen guides. Human play, presentation, listening, physical controls, translation review and final balance remain open.

## Protocol 146 evidence

![The wall warning, live gates, a successful crossing and the crystal attack](../reviews/salt-patriarch-2026-12-23/signals.png)

The [signal study](../reviews/salt-patriarch-2026-12-23/signals.json) uses game drawing code and sampled combat states on a simplified floor. It omits the full HUD. The [drawing checks](../reviews/salt-patriarch-2026-12-23/presentation.json) covered 63,492 combinations. Review legibility, the sound mix and the fifteen translations in play.

### Can a player get through?

The [previous fight](../reviews/salt-patriarch-2026-12-23/issued-terrain.json) left the boss stationary for all 299,520 ticks. Of 4,752 openings, 1,496 had no sampled crossing. Terrain overlapped 540 pads. Across the same 168 rooms and 624 phase cases, the [new sequence](../reviews/salt-patriarch-2026-12-23/terrain.json) announced 2,112 landings and walked for 99,084 ticks. None of the 223,872 sampled crossings were blocked. Clear shots from the starting position rose from 162,240 to 286,704 ticks. A clear gate does not guarantee a shot from spawn.

See the [floor sweep](../reviews/salt-patriarch-2026-12-23/floor.json), [moving casts](../reviews/salt-patriarch-2026-12-23/moving-floor.json) and [approach tests](../reviews/salt-patriarch-2026-12-23/approaches.json). In 2,160 scripted response trials each player opened a gate and landed primary damage in the opening. One digital path took lava damage. These samples do not measure human reaction time.

### What did breaking the wall change?

The [708 combat trials](../reviews/salt-patriarch-2026-12-23/comparison.json) include 312 paired comparisons. Each pair shares its map, seed, party, investment, variant and input delay. Avoid seeks a safe shot. Walk goes for the gap without holding Interact. Cross holds it through both stripes. The table counts clears.

| Sample | Investment | Avoid | Walk | Cross |
| --- | --- | ---: | ---: | ---: |
| First set | Long, starter | 6/36 | — | 18/36 |
| First set | Long, damage | 6/36 | — | 26/36 |
| First set | Raid, prepared | 24/36 | 24/36 | 36/36 |
| First set | Raid, reserve | 24/36 | — | 36/36 |
| Second set | Long, starter | 6/36 | — | 18/36 |
| Second set | Long, damage | 6/36 | — | 27/36 |
| Second set | Raid, prepared | 24/36 | 24/36 | 36/36 |
| Second set | Raid, reserve | 24/36 | — | 36/36 |
| Baby | Long, starter | 12/12 | — | 12/12 |
| Baby | Raid, prepared | 12/12 | 12/12 | 12/12 |

In the [timer repeats](../reviews/salt-patriarch-2026-12-23/timers.json) the 72 Long crossing runs from the first set matched the original state at the original end tick. With double time, all 28 missed clears finished. The shared clock is unchanged. Test damage budgets on the higher variants before settling the balance.

In the [no-fire trials](../reviews/salt-patriarch-2026-12-23/stances.json), all 36 stationary players fell within 54 seconds. Moving only for gates saved six of 36. With a 12-tick response, all 36 survived. With a 33-tick response and commands held for four ticks, six survived despite 124 breaks in 129 steps. Crystal strikes accounted for 94 damage ticks and lava for 15 in this last group. Try reading the crystal just after a break, particularly when changing direction on a controller.

### Can a group reach and share the fight?

The [mode checks](../reviews/salt-patriarch-2026-12-23/entrypoints.json) cover 18 entries, the [opening checks](../reviews/salt-patriarch-2026-12-23/free-play-openings.json) cover 180 selected starts and restores, and the [roster checks](../reviews/salt-patriarch-2026-12-23/rosters.json) include 8, 16 and 50 participants. The [prior edition](../reviews/salt-patriarch-2026-12-23/issued-practice-binding.json) binds 26,693 Practice ownership cases. A Summoner completed three sixteen-fight runs and banked the final reward each time.

| Run | Seed | Final fight | Breaks | Rewards banked |
| --- | ---: | ---: | ---: | ---: |
| [baby](../reviews/salt-patriarch-2026-12-23/long-baby.json) | 2870 | 21.4 s | 3 | 16 |
| [easy](../reviews/salt-patriarch-2026-12-23/long-easy.json) | 2870 | 30.8 s | 4 | 16 |
| [normal](../reviews/salt-patriarch-2026-12-23/long-normal.json) | 2867 | 52.4 s | 9 | 16 |

Six [native two-client runs](../reviews/salt-patriarch-2026-12-23/native.json) agreed on 727 shared active updates. The [disconnect trials](../reviews/salt-patriarch-2026-12-23/reconnections.json) discarded an unfinished crossing and retained a completed break. The [seven local checks](../reviews/salt-patriarch-2026-12-23/source-verification.json) passed with 3,528 tests. The [evidence index](../reviews/salt-patriarch-2026-12-23/source-receipt-index.json) identifies the archived inputs and logs. These checks leave enjoyment, human coordination and final difficulty open.
