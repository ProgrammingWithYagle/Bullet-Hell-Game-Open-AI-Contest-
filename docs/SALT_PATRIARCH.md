# Salt Patriarch

A grade 9 finale in Black Bell Pilgrimage. Choose Salt Patriarch in Free Play to practice on any of the six floors. The last Pilgrimage vote can also offer the fight.

## Cross one gate

Two walls move inward in three steps. Each has a 200-pixel opening. The dark diamonds show the tips of a wall. The small diamonds by the gap count the steps. The bars fill after 1.6 seconds and last one second. Each wall pair can hit the same target once during that step.

**Hold Interact while walking across both stripes of either gate.** Start outside the first stripe, cross the pad and keep walking past the other stripe. Both directions work. Start during the warning or cross while the walls are active. If you are already between the stripes, step outside first. Stay visible for the whole crossing. A blink across the stripes or a walk under Invisibility will not break the gate. A teammate can take the other gate. One full crossing breaks both walls for everyone. If you only want to escape, walk through the opening without holding Interact.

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

## Verified protocol 146 previews

Source **47bbc41ce8f2b75674f3adbede5effca9cf5cf9d**, build **2026.12.23-salt-patriarch**, protocol **146**, catalog **158**. The full local gate and both exact-source workflows passed 3,528 tests and seven checks. Both local previews verified 2,239 files and passed seven checks. Testing uses [5540](http://127.0.0.1:5540/) with backend 2916. Local public-audience review uses [5541](http://127.0.0.1:5541/) with backend 2917. [Push workflow](https://github.com/ProgrammingWithYagle/Bullet-Hell-Game-Open-AI-Contest-/actions/runs/51520328263) · [Draft PR workflow](https://github.com/ProgrammingWithYagle/Bullet-Hell-Game-Open-AI-Contest-/actions/runs/51520350419) · [Frozen checks](../reviews/salt-patriarch-2026-12-23/frozen-verification.json).

Protocol 145 Drowned Regent is the verified rollback in `output/review-rollback.zip`. All 4,481 restored files matched. The archive SHA-256 is `9e2bc9177fbcd8c9eb0efed67ece2919e2b64c35dbe288c7bc54bccf8fac5dd8`. All 213 original private SQLite-related files and the Service Yard patch and log matched their inventories. [Rotation](../reviews/storage-salt-patriarch-2026-12-23/retention-result.json).

Each local preview ran the HTTP room test and six combat sessions. A visitor or Worker player let the first wall seal, broke the second and let the third seal. A fresh warning preceded each crystal strike, including repeated strikes on Brutal and Crazed.

The [four reconnect trials](../reviews/salt-patriarch-2026-12-23/recovery-frozen.json) used fresh peer rooms. A visitor who dropped between the stripes had to start over. A visitor who dropped after the break returned during the opening and dealt damage. Clients agreed on the shared updates after recovery in testing (74 after the early disconnect and 91 after the later one) and public (72 after the early disconnect and 92 after the later one).

### Reaction time and steering

The [432 movement trials](../reviews/salt-patriarch-2026-12-23/inputs.json) varied response to a new gate or crystal warning. Each cell in the three survival columns counts players still active after 54 seconds out of 36. The cases combine Soldier and Tank, six maps, and three difficulty and variant pairs. No one fired. The simulation still processed each combat tick.

A held direction can carry a player into lava. The first steering policy rejected paths starting inside a pit. In [216 repeats](../reviews/salt-patriarch-2026-12-23/inputs-exit.json), the player stepped away on the next scheduled input, without an extra update. The last two columns count damage events by tick across those repeats.

| Delay | Every tick | Every 4 ticks | Every 4 with escape | Crystal hits | Lava hits |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 0.40 s | 36 | 33 | 36 | 6 | 2 |
| 0.70 s | 36 | 29 | 30 | 17 | 2 |
| 0.80 s | 36 | 29 | 31 | 17 | 2 |
| 0.90 s | 30 | 19 | 19 | 48 | 0 |
| 1.00 s | 12 | 6 | 6 | 91 | 0 |
| 1.10 s | 6 | 6 | 6 | 96 | 0 |

At a response delay of 0.8 seconds the every-tick policy kept 36 players active. At one second it kept 12. Test whether a player who just crossed can find the next safe angle, particularly on touch and when another ally covers the crystal. These scripts do not measure a person’s timing or a network delay.

### Can each class use the opening?

In [144 Solo Raid fights](../reviews/salt-patriarch-2026-12-23/mixed.json), 10 skill points bought the first four skills on a weapon path. Each class bought the 240-coin weapon, a medkit and available upgrades. In both Ossuary Works and Crown Crypt, the script ran Normal and Brutal on Normal difficulty and Crazed on Hellish. It used abilities and reacted to new cues after nine ticks.

The prepared players cleared 63 of 72 fights by seeking a break and 40 by evading. All 72 crossing runs landed damage during an opening. The final three columns describe the crossing runs. The breaks column counts every successful crossing, even in a loss.

| Class | Evade wins | Cross wins | Runs with opening damage | Breaks while evading | Breaks | Timeouts | Earlier losses |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Soldier | 4/6 | 6/6 | 6/6 | 0 | 148 | 0 | 0 |
| Heavy | 6/6 | 6/6 | 6/6 | 0 | 96 | 0 | 0 |
| Tank | 4/6 | 6/6 | 6/6 | 0 | 126 | 0 | 0 |
| Medic | 2/6 | 4/6 | 6/6 | 0 | 175 | 2 | 0 |
| Mage | 2/6 | 4/6 | 6/6 | 0 | 171 | 2 | 0 |
| Engineer | 4/6 | 6/6 | 6/6 | 0 | 132 | 0 | 0 |
| Assassin | 4/6 | 4/6 | 6/6 | 0 | 90 | 0 | 2 |
| Bard | 4/6 | 6/6 | 6/6 | 0 | 146 | 0 | 0 |
| Swordsman | 2/6 | 6/6 | 6/6 | 0 | 102 | 0 | 0 |
| Summoner | 2/6 | 3/6 | 6/6 | 0 | 191 | 3 | 0 |
| Ranger | 2/6 | 6/6 | 6/6 | 0 | 164 | 0 | 0 |
| Alchemist | 4/6 | 6/6 | 6/6 | 0 | 147 | 0 | 0 |

### Which purchases made a difference?

In [216 more matches](../reviews/salt-patriarch-2026-12-23/raid-weapons.json), players kept the same skill path and pursued the gate with no upgrades or supplies. The last column repeats the prepared results above. The Crazed opener on Hellish offers 510 coins. Spending 460 leaves too little for a 90-coin medkit.

| Class | Starter | 240 coins | 460 coins | Prepared 240 |
| --- | ---: | ---: | ---: | ---: |
| Soldier | 2/6 | 6/6 | 6/6 | 6/6 |
| Heavy | 6/6 | 6/6 | 6/6 | 6/6 |
| Tank | 3/6 | 5/6 | 4/6 | 6/6 |
| Medic | 2/6 | 4/6 | 6/6 | 4/6 |
| Mage | 4/6 | 4/6 | 6/6 | 4/6 |
| Engineer | 4/6 | 6/6 | 6/6 | 6/6 |
| Assassin | 2/6 | 3/6 | 6/6 | 4/6 |
| Bard | 2/6 | 6/6 | 6/6 | 6/6 |
| Swordsman | 5/6 | 5/6 | 6/6 | 6/6 |
| Summoner | 2/6 | 2/6 | 3/6 | 3/6 |
| Ranger | 0/6 | 4/6 | 6/6 | 6/6 |
| Alchemist | 2/6 | 6/6 | 6/6 | 6/6 |
| All classes | 34/72 | 57/72 | 67/72 | 63/72 |

The [120 Hellish repeats](../reviews/salt-patriarch-2026-12-23/raid-lava.json) kept the original inputs until lava contact, then stepped away from the center of the pit. The player stepped out in 7 runs. The Assassin’s crossing run in Ossuary Works changed from a loss to a win. Clears went from 53 to 54. Early losses ending in lava went from 6 to 0. The tables retain the original observations.

### When should a player use a movement skill?

The [ability trials](../reviews/salt-patriarch-2026-12-23/raid-abilities.json) replayed the three weapon budgets with outward steering on lava contact. All 54 reference fights matched the prior traces, including the lava correction on Hellish. Movement saves Rescue Charge, Measured Cut or Shadow Step until nine ticks into an earned opening. Concealment saves Invisibility and Unwritten Passage for the same point. The last column counts runs with any damage taken.

| Class | Reserved | Wins | Early losses | Timeouts | Breaks / gates | Hurt |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Assassin | As ready | 11/18 | 5 | 2 | 282/474 | 11 |
| Assassin | Movement | 12/18 | 0 | 6 | 318/539 | 0 |
| Assassin | Concealment | 11/18 | 4 | 3 | 331/445 | 10 |
| Assassin | Both | 14/18 | 0 | 4 | 380/510 | 0 |
| Tank | As ready | 12/18 | 3 | 3 | 471/484 | 5 |
| Tank | Movement | 16/18 | 0 | 2 | 505/512 | 2 |
| Swordsman | As ready | 16/18 | 2 | 0 | 356/363 | 10 |
| Swordsman | Movement | 18/18 | 0 | 0 | 368/369 | 0 |

Saving Measured Cut for the gold ring took the Swordsman from 16 to 18 clears. Saving Rescue Charge took Tank from 12 to 16. Assassin went from 11 to 14 by saving both Shadow Step and concealment. A long veil can still overlap the next gate. A teammate who stays visible can take that crossing.

### When should a Summoner recall companions?

In the [72 Summoner runs](../reviews/salt-patriarch-2026-12-23/raid-gather.json), Gather fired whenever available while attacking, only when a companion was at or below half health while attacking, or never. The 12-point build added two Beaconwork skills. Call and Muster used the same targeting and activation rules across policies.

| Skill points | Gear | Ready | Injured | Never |
| ---: | --- | ---: | ---: | ---: |
| 10 | Prepared 240 | 3/6 | 4/6 | 4/6 |
| 10 | Bare 460 | 3/6 | 4/6 | 4/6 |
| 12 | Prepared 240 | 3/6 | 4/6 | 4/6 |
| 12 | Bare 460 | 3/6 | 4/6 | 4/6 |

With the [double timer option](../reviews/salt-patriarch-2026-12-23/raid-timer.json), all 72 repeats matched progress through the original finish or deadline. The last column measures additional time in the newly won matches.

| Form | Normal timer | Double timer | Additional clears | Median extra time |
| --- | ---: | ---: | ---: | ---: |
| normal | 24/24 | 24/24 | 0 | — |
| brutal | 20/24 | 24/24 | 4 | 13.1 s |
| crazed | 0/24 | 24/24 | 24 | 103.8 s |

None of the 24 Hellish Crazed trials beat the original clock. The two equipped Summoner builds needed a median of 103.8 more seconds. Retest with other weapon paths and parties before changing the deadline or the class.

A late Raid opener and an equipped party arriving from fifteen earlier fights have different resources. Test both before tuning. Check the crossing stripes, the diamond landing warning and the first crystal volley with both HUD layouts. Human play, physical controls, listening, rendered presentation, native-language review and final balance remain open.
