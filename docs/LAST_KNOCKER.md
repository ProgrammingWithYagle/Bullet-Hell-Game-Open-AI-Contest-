# The Last Knocker · 10++

A stranger carries a front door across the arena. Three knocks tell you where it will open. The brass ring marks the moving end. Look for the little bar in a circle behind the hinge.

## Refuse the invitation

Stand inside the rear circle as the door stops. You brace the frame, damage the Knocker and break the spring. You can shoot the whole time. Once the bar catches, step out of any marked track. A bolt that has already started keeps moving.

## Answer the door

1. On the first knock, look at the arrows around the rim. The door will swing in that direction. On the floor between the two curved lines, bigger triangles mark more powerful stops.
2. Press Interact once inside that band before the third knock. With a held or toggled action, release it and press again. The wedge stays where you put it. The door will stop short of your feet if you stay put. The handle is safe to run as soon as the door stops.
3. For an ordinary door, start near the hinge and run along the stopped panel to the ring. A wider swing hits harder. The slam stops incoming bolts and gives the whole party a longer opening at 2.25× damage.
4. After an outward slam, the next door has a chain. Use a short opening. Start at the ring and run back toward the hinge. Walking away drops the chain.

One survivor can set the wedge and another can run. Someone behind the hinge can still brace a wedged door for a smaller hit. A survivor who leaves after setting the wedge leaves it in place. The first survivor to finish the run earns the slam.

## What changes

| Form | Look for | Response |
| --- | --- | --- |
| Normal | A single swing, then a spring, then a sliding bolt | The arrows around the edge reverse before the return. Leave the sweep or break the spring. |
| Brutal | A spring from the start, then bolt tracks on the second and third knocks. Both bolts can run home in the final phase. | Draw the first track away from the ring, then move. Opposing arrows mark a return. |
| Crazed | The wedge slot opens on knock two. The first bolt is already in play in the opening phase. One bolt can return before the other learns to do it. | Prepare your position before the latch opens. Start the run from the correct end as the door stops. |

In a narrow passage the Knocker can use a smaller door. The outline includes both edges of the panel. The arrowheads, chain links, wedge, brace and bolt paths also work with reduced motion. You can find this encounter in Free Play or vote for it when it appears in Endless.

## Development notes

In the earlier fight the rear arrow was beyond a Soldier’s first walk on all six maps. Across 18 stationary firing trials, none of the 48 observed swings reached the Soldier. The three knocks gave little reason to change course after the first one.

The prototype tried a one-way slam. It repeated the same move on 273 of 280 visits. The chain now turns that success into a different question on the next knock. In a controlled Normal Gatehouse run, the Soldier set a wedge on tick 90. The door caught on 133 and the Soldier reached the ring on 149. The second wedge went down on 369. The Soldier pulled the chained ring back on 419.

Simply waiting behind the original prototype’s hinge ran out the Normal clock even in five fights without a hit. Bracing now costs the Knocker part of its health. On advanced forms the rear is still exposed to the sliding bolts. Step off the track after the brace. The floor planner also tries another angle before reusing a hinge. In the tight passage at Ossuary Works it can keep the same hinge and reverse the swing.

Human enjoyment, rendered presentation, controls on physical devices, listening, native-language review and final balance remain open.

## How the routes were checked

A useful place to try the choice is Sunken Chapel. First let the door stop with your feet inside the rear circle. Then try setting a wedge. On the next visit, look for the chain before choosing which end of the panel to stand on. The [six pictures](../reviews/last-knocker-2026-12-29/signals-source.png) use actual game state on a simplified floor.

On Brutal and Crazed, check the second track while the door is still swinging. For a brace, stand toward the edge of the rear circle away from the track, then step out when the bar catches. For a slam, draw the first track away from the handle and try a shorter opening. A wide stop gives the first slam more force but can lead you directly into the bolt.

### Controlled openings

The [study records](../reviews/last-knocker-2026-12-29/source-studies.json) cover six arenas and three forms. Each row below has one attempt per combination. The drivers used keyboard directions, legal purchases, abilities, aim and reload. They waited six ticks (200 ms) for the first cue and for the stop before starting a run. The Crazed trials used Hellish difficulty. These are scripted decisions with precise map and cue data.

| Approach | Normal | Brutal | Crazed | Unhurt across all 18 |
| --- | --- | --- | --- | --- |
| Soldier draws the bolt and runs the panel | 6 | 6 | 6 | 17 |
| Soldier braces at the rear | 6 | 6 | 6 | 18 |
| Swordsman runs the panel | 6 | 6 | 6 | 18 |
| Soldier sets and Engineer runs | 6 | 6 | 6 | 16 |
| Soldier favors a short swing | 6 | 6 | 6 | 18 |
| Soldier favors a wide swing | 6 | 6 | 1 | 7 |
| Soldier leaves the sweep | 6 | 0 | 0 | 6 |

The first Soldier route took a median of 162.45 seconds. The rear route took 232.90. Both cleared all 18 attempts. The other side of that tradeoff shows up when the driver waits twelve ticks (400 ms). With matched seeds, gear and deadlines, the first two routes then cleared 11 and 7 fights. Both still cleared all six Normal fights. Reading the track early and choosing where to brace raised that second result to 18. Favoring the shorter stop at the same delay cleared 17. The Crazed Triage Yard loss after three hits is in the archive.

In 18 separate starter trials, standing still and firing for up to 40 seconds produced 42 outward contacts and six return contacts. Twelve trials ended in defeat. Under the earlier rules no active swing reached this stationary Soldier. Moving out of the sweep kept the starter unhurt for the first 40 seconds in every trial. That short test cannot predict a win.

### Earned Endless routes

The runs started at the Constable. The driver voted through the offered encounters, earned equipment and cleared the Knocker twelfth in Crown Crypt. Times measure only that final fight.

| Difficulty | Seed | Knocker time | Earlier attempts |
| --- | --- | --- | --- |
| [Baby](../reviews/last-knocker-2026-12-29/endless-baby.json) | 5201 | 20.53 s | None |
| [Easy](../reviews/last-knocker-2026-12-29/endless-easy.json) | 5201 | 44.07 s | None |
| [Normal](../reviews/last-knocker-2026-12-29/endless-normal.json) | 5205 | 32.70 s | One loss to the Lantern Warden and three to the Unlit Astronomer |

These three wins used both directions of the run. The equipment earned over eleven earlier fights changes how many door visits the survivor sees. Try comparing the final fight with a fresh Free Play start.

### Floor, parties and real connections

- All 2,448 [sampled positions](../reviews/last-knocker-2026-12-29/placement.json) had room for the panel. At 45 positions our route to the center test point in the wedge band exceeded 180 pixels. Checking the whole band with eight directions and at most one turn found a wedge within 26 walking ticks at all 2,102 positions threatened by the panel, including all 36 starts. At 44 unthreatened positions the search found no wedge within 32 ticks. All 44 had a dry walk to the rear bar within 40 ticks.
- These are geometric paths at the Tank’s walking speed. They do not test dodging bolts on the way. The separate Tank trials in actual combat completed both directions from all 36 starts.
- Forced phase changes covered 624 visits in 168 rooms, plus 90 mode starts. No ordinary volley, pressure attack or echo interrupted a door. After the placement change, 39 of 456 follow-ups reused a hinge within one pixel, down from 304. These remaining cases occurred at Ossuary Works.
- Simulated groups of 8, 16 and 50 tested a setter leaving and another survivor taking over. The separate [native trials](../reviews/last-knocker-2026-12-29/native-source.json) ran three optimized Solo Workers and three two-player sessions with a non-host. Both clients agreed on 1,075 shared cue samples. The first pilot compared full coordinates to truncated network coordinates. The replay used the encoded precision.
- In two [Crazed reconnects](../reviews/last-knocker-2026-12-29/recovery-source.json), the visitor left once after setting the wedge and once after the slam. The players agreed on 168 paired snapshots after rejoining. The early interruption left the visitor at 9 health after taking a hit. Recovery gives no guarantee of safety.
- The [original records](../reviews/last-knocker-2026-12-29/source-receipts.zip) preserve the earlier failures, provisional rules and later trials. Human review is still needed for enjoyment, clarity in the full game, physical controls, listening, translations and balance.

## Local review builds

Source **bbe4a6a6a945c8ffe332f42f37fd9b7edb487844**, build **2026.12.29-last-knocker**, protocol **151**, catalog **158**. The local run and both exact source workflows each passed seven checks and 3,632 tests. Both local previews passed seven checks each. All 2,239 files matched for each audience. Testing uses [5550](http://127.0.0.1:5550/) with backend 2926. Local public-audience review uses [5551](http://127.0.0.1:5551/) with backend 2927. [Push workflow](https://github.com/ProgrammingWithYagle/Bullet-Hell-Game-Open-AI-Contest-/actions/runs/52591314231) · [Draft PR workflow](https://github.com/ProgrammingWithYagle/Bullet-Hell-Game-Open-AI-Contest-/actions/runs/52591336969) · [Frozen checks](../reviews/last-knocker-2026-12-29/frozen-verification.json).

The first pass cleared 13 of 14 checks. In Crazed Ossuary Works on the testing build, the non-host missed two chained wedge windows and went down on tick 971. The same driver repeated that trial on the same running service and finished its checks with 9 health, three slams and one pull. The earlier loss and the successful repeat are both archived. Check how easy it is to abandon a late run and leave the swing in a two-player room.

Both local audiences passed an HTTP smoke test, three optimized Solo Worker trials and three two-player sessions with a non-host. Each audience then repeated two interruptions on Crazed. The guest rejoined once with the wedge set and once during the opening after a slam. Across the four reconnects, 332 pairs of snapshots agreed after the guest returned. The probes left no rooms or connections. See the [reconnect results](../reviews/last-knocker-2026-12-29/recovery-frozen.json), [build checks](../reviews/last-knocker-2026-12-29/frozen-verification.json) and [original logs and recordings of game state](../reviews/last-knocker-2026-12-29/publication-receipts.zip).

Protocol 150 Saint of the Last Breath is the verified rollback in `output/review-rollback.zip`. All 4,481 restored files matched. The archive SHA-256 is `fd0646ab9af6700055fa3e4f193b595a7d9737cf33c8870e0c5d01471b69de33`. All 213 original private SQLite-related files and the Service Yard patch and log matched their inventories. [Rotation](../reviews/storage-last-knocker-2026-12-29/retention-result.json).
