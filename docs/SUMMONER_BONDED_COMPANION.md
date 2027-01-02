# Summoner Bonded Companion

Buy Call and Answer for 1 SP and Mending Bond for 2 SP at 3 earned SP. Mending Bond reduces permanent retinue capacity by two, from four to two at entry. Capacity upgrades can still raise the smaller company to four. Call Retinue keeps its ordinary summon types and placement. Open Muster still calls temporary Warders.

Press Action 2 to spend two Focus and bind one living, wounded permanent companion. The bond picks the lowest remaining health percentage among eligible companions, with retinue slot as the tiebreaker. The bond lasts up to four combat seconds. Recovery lasts 190 ticks from the cast.

- **Mending Bond** asks you to put a beacon mark on an enemy and stay within 190 units of the companion with an open line of sight. Its next actual damaging attack on that mark restores up to 20 companion health. A Lanternwing shot has to reach the mark.
- **Close Stitch** uses a 154-unit leash and lets you complete the repair with your next damaging beacon hit on the same mark. It restores up to 14 companion health.
- **Homeward Thread** calls the wounded companion back from up to 240 units away, regardless of the mark. It pauses its attacks, takes a physical route around cover, and recovers up to 18 health if it reaches you. The other companions continue their orders.

Each fitting costs 2 SP at 5 earned SP and excludes the other. Loss, a broken leash, Gather, a new ordinary order, or a missed window ends the bond. A marked bond also ends if the mark changes, expires, or is lost. A failed cast costs no Focus. A bond that was already paid keeps its cost and recovery. The tether appears to the party and the action status belongs to the Summoner.

## Reading your orders

A small plus over one companion and beside its health row shows who will receive Mending Bond. You can move to change who is in reach before you commit. Your target is private until you cast. The tether then shows the party which companion is linked. For a plain bond let that companion hit the marked enemy. For Close Stitch hit the same enemy with your beacon. Give Homeward Thread a clear route back.

Gather ends the link, even if you just paid for it. A successful order ends it too. When you cycle orders, unavailable choices and the current choice are skipped. A direct Hold order can still set a fresh point. Orders recover for six ticks. A temporary Warder alone can answer Gather. Call Retinue and Open Muster also need a legal place for at least one new arrival.

## Retinue interactions

Cohort Drive stays on Action 1 and requires two living permanent companions. At the starting bonded cap, either companion falling removes that option until Call Retinue can fill the vacancy. A damaging Cohort attack can complete Mending Bond. Finish a march, Relay opening, or Homeward return before giving the conflicting movement command. Gather and ordinary retinue orders clear both commitments.

Running Pack still calls Hounds with its ordinary health and speed trade. Closed Ranks keeps Gather's arrival armor. Patient Company keeps its temporary Warder duration and damage trade. The bond repairs companion health. It leaves attack damage, poison, slowing effects, player health, and fixed hazards to their existing rules. It ends at encounter transitions and releases the selected entity on disconnect.

## Automated review

The 72 Normal runs included 36 pairs that bought the same items. Twelve runs replayed exactly. The active policies recorded 235 casts and 186 repairs, with 114/74 for Mending Bond, 57/49 for Close Stitch and 64/63 for Homeward Thread. Each pair of numbers gives casts and repairs. The comparison recorded 0 wins across Short and Standard. [Seeded study](../reviews/summoner-bond-2026-11-23/study-summary.json)

The 27-SP census preserved 24,114 tracked builds and found 894 with Mending Bond, including 645 with Cohort Drive. Protocol 100 restores 15,416 issued protocol 99 Practice fixtures. The local release gate passed 2,945 tests and seven checks. [Build census](../reviews/summoner-bond-2026-11-23/build-census.json) · [Practice binding](../tests/fixtures/summoner-issued99-bindings.json) · [Local evidence](../reviews/summoner-bond-2026-11-23/local-evidence-bindings.json)

## Verified protocol 100 previews

Source **0a9a5c083e844d431f751ea38fd5fddb59950da7**, build **2026.11.23-summoner-bond**, protocol **100**, catalog **137**. The local gate and both GitHub workflows passed 2,945 tests and seven checks. Each frozen audience verified 2,218 files and passed seven checks. Testing uses [5444](http://127.0.0.1:5444/) with backend 2820. Public-audience review uses [5445](http://127.0.0.1:5445/) with backend 2821. [Push workflow](https://github.com/ProgrammingWithYagle/Bullet-Hell-Game-Open-AI-Contest-/actions/runs/45308910957) · [Draft-PR workflow](https://github.com/ProgrammingWithYagle/Bullet-Hell-Game-Open-AI-Contest-/actions/runs/45308930077) · [Frozen checks](../reviews/summoner-bond-2026-11-23/frozen-verification.json).

Protocol 99 Summoner Cohort Commander is the verified rollback in `output/review-rollback.zip`. All 4,433 restored files matched the archive. Archive SHA-256 `7ca02d4f72def040db9916458bba2937bd429b96b86be73f68a216dd4a990ad7`. All 213 original private SQLite-related files matched their inventory. [Rotation](../reviews/storage-summoner-bond-2026-11-23/retention-result.json).

## Close Stitch range study

The issued fitting required a wounded, visible companion within 108 units. In matched Standard trials the close-build player often reached the next shop without a successful fitting use. The opening Bond still cost two permanent retinue places. For a fitting with an earned five-point gate, the study aimed to give the player an actual opportunity to repair while keeping the same Focus and mark requirements.

The main three-seed comparison tested 108, 135, 154 and 172 units in Solo and with a partner. At 154 units, the revised controlled Solo policy recorded 2, 8 and 10 clears and 82 repair events. At 108 it recorded 2, 1 and 2 clears and 18 repair events. Independent Normal Solo holdouts recorded 10, 2 and 2 clears with 53 repairs at 108 and 8, 2 and 5 clears with 90 repairs at 154. The Normal paired holdout produced fewer clears at 154 on one seed and more on another. Hard outcomes varied. The fitting opens more real repair opportunities at medium distance. These trials leave final balance and player acceptance open.

Close Stitch can trigger when the owner's next damaging beacon hit reaches the same marked target and the wounded companion stays in sight and within 154 units. It remains shorter than the entry Bond's 190-unit reach. It spends two Focus and repairs up to 14 health. Homeward Thread retains its longer recall route and remains mutually exclusive with Close Stitch. The mechanic still clears after a successful order, lost mark, blocked line, death or disconnect.

## Verified protocol 110 previews

Source **3b867aa71eb895681e4a7cdea6f2cef4fc2e5422**, build **2026.11.30-summoner-close-stitch**, protocol **110**, catalog **158**. The local gate and exact-source GitHub workflows passed 3,079 tests and seven checks. Both frozen previews verified 2,239 files and passed seven checks. Testing uses [5464](http://127.0.0.1:5464/) with backend 2840. Public review uses [5465](http://127.0.0.1:5465/) with backend 2841. [Push workflow](https://github.com/ProgrammingWithYagle/Bullet-Hell-Game-Open-AI-Contest-/actions/runs/46661643818) · [Draft-PR workflow](https://github.com/ProgrammingWithYagle/Bullet-Hell-Game-Open-AI-Contest-/actions/runs/46661672509) · [Frozen checks](../reviews/summoner-close-stitch-2026-11-30/frozen-verification.json).

Protocol 109 Bard fan feint is the verified rollback in `output/review-rollback.zip`. All 4,481 restored files matched. SHA-256 `95bb0a8bd2265622264c09664a6032d18ae57427be3617ffd030203484dd322c`. All 213 original private SQLite-related files and the Service Yard patch and log matched their inventories. [Rotation](../reviews/storage-summoner-close-stitch-2026-11-30/retention-result.json).

## Summoner Orders review

A ready command should work when you press it. In nine controlled attempts with real casts and recovery, four commands looked available when the game would reject them. The new display matched all nine decisions. When Mending Bond is ready you can see the selected companion before paying, change who qualifies by moving, and see when a new order would break the link. The Focus cost, two lost slots, repair values, skill prices and weapon damage stay the same.

[Earlier decisions](../reviews/summoner-orders-2026-12-31/commands-before.json) · [Rechecked decisions](../reviews/summoner-orders-2026-12-31/commands-after.json) · [Source checks](../reviews/summoner-orders-2026-12-31/source-studies.json) · [Practice migration](../reviews/summoner-orders-2026-12-31/issued-practice-binding.json)

### How the class performed

The starting comparison used protocol 152 Standard Free Play, one offensive plan and one selected specialization per class. Each run used the real starting budget, shop, contracts and mutation votes. Gatehouse used seed 73, Sunken Chapel 67 and Ossuary Works 103. Paired teams included a Soldier. The table counts full ten-fight victories. Each cell lists **offensive plan / specialization**. Each plan had 12 starts per column on Normal and three on Hard.

| Class | Normal solo | Normal pair | Hard solo | Hard pair |
| --- | ---: | ---: | ---: | ---: |
| Soldier | 12 / 8 | 11 / 12 | 1 / 0 | 2 / 2 |
| Heavy | 12 / 9 | 12 / 12 | 3 / 3 | 3 / 2 |
| Tank | 11 / 12 | 12 / 12 | 3 / 3 | 3 / 2 |
| Medic | 12 / 12 | 12 / 12 | 3 / 3 | 3 / 3 |
| Mage | 10 / 8 | 12 / 10 | 1 / 0 | 0 / 2 |
| Engineer | 12 / 7 | 12 / 12 | 0 / 0 | 0 / 0 |
| Assassin | 12 / 12 | 12 / 12 | 2 / 2 | 0 / 1 |
| Bard | 12 / 12 | 12 / 12 | 1 / 1 | 2 / 0 |
| Swordsman | 10 / 12 | 12 / 12 | 1 / 0 | 3 / 2 |
| Summoner | 9 / 3 | 11 / 12 | 0 / 0 | 1 / 0 |
| Ranger | 8 / 10 | 12 / 12 | 0 / 0 | 1 / 2 |
| Alchemist | 12 / 12 | 12 / 12 | 3 / 2 | 3 / 2 |

Across 864 starts the controllers played 6,755 encounters and finished 604 runs. Of 801 distinct traces, 555 finished. On Normal they won 533 of 576 runs, with eight timeouts and 35 party defeats. Hard produced 71 wins in 144 starts. On Insane all 144 teams fell to the opening Brutal Constable before a second shop. That sample cannot compare later purchases. These small fixed scenarios measure the input policies as well as the builds. They do not establish player win rates.

On Normal each plan combined two weapon spending rules and two mutation preferences. Across 288 matched pairs per comparison, 27 victories belonged only to the offensive build and 12 only to the specialization. Capping spending at tier two produced four exclusive wins and saving toward tier three produced three. Only 205 pairs used different weapons in fights they both reached, and 63 pairs replayed identically. An offensive mutation preference produced 17 exclusive wins and a defensive preference ten. Hard and Insane used the higher budget ceiling and defensive card preference throughout. Each scenario pairs a map with one seed, so terrain and seed effects remain coupled.

The solo Summoner’s Close Stitch plan won three of 12 Normal runs, including repeated traces. With a Soldier it won all 12. Earlier Gather helped one Sunken Chapel run reach nine clears instead of one but reduced a Gatehouse run from four to two. On Hard, following the trailing side of the Lantern Warden’s light raised Summoner clears there from one to six in six attempts. All six still lost later. The same change raised Swordsman Warden clears from four to six and full wins from one to four. The next checks need to separate movement, team support and attack access before tuning damage.

[Class comparisons](../reviews/summoner-orders-2026-12-31/class-comparison.json) · [Matched runs](../reviews/summoner-orders-2026-12-31/matrix.json) · [Warden controls](../reviews/summoner-orders-2026-12-31/lantern-controls.json)

### Separating evasion from attack access

A protocol 153 follow-up repeated all 144 Insane openers exactly and then changed the players’ movement and dodge decisions. They responded to live shots, zones and marked lanes with the actual player radius. Six solo and 17 paired teams beat the Brutal Constable. Adding forecasts from visible fan, ring and echo warnings gained eight clears and lost four, for seven solo and 20 paired wins. The two movement policies followed identical traces in 91 cases. Each win stopped at the mutation vote. The equipment and all purchases matched the original starts.

In four of six solo Swordsman starts all three policies dealt zero damage. Two of those trials lasted the entire 180 seconds with the forecast enabled. Check approach paths, attack windows and guard timing before drawing conclusions about weapon strength. [Insane opening comparisons](../reviews/summoner-orders-2026-12-31/insane-openings.json)

### What changed in testing

All 48 Normal Summoner runs repeated on protocol 153 with the same purchases, actions and outcomes across 432 fights. The new hints are visible to the owner. These controllers followed their original plans and did not use the new hints. The repeated fights check combat parity. Players still need to judge the help and timing in play.

Three optimized Solo Worker checks and three real non-host room checks covered the basic bond and both fittings on Normal. The fittings followed a first victory and five earned points. All six recorded actual repairs. They include three earlier attempts within those fights. An earlier Worker pilot paid for Homeward Thread without completing a repair. That failure remains in the archive. A separate guest reconnected with fresh recovery and target state. Controlled multiplayer snapshots checked 11,280 owner and observer combinations at eight Standard, 16 Raid and 50 Endless clients. The 50-client case measures visibility under load.

Two earlier batch controllers ended without a terminal status. Completed groups were retained and only missing groups reran. All 53 overlapping one-line summaries agreed. The interrupted groups had no complete traces to compare. The archive preserves the original logs and later checks. Rendered readability, physical controls, listening, translation review, enjoyment and final balance remain open.

[Local evidence](../reviews/summoner-orders-2026-12-31/local-evidence-bindings.json) · [Native runs](../reviews/summoner-orders-2026-12-31/native-source.json) · [Reconnection](../reviews/summoner-orders-2026-12-31/recovery-source.json) · [Archive index](../reviews/summoner-orders-2026-12-31/source-receipt-index.json)

## Verified protocol 153 previews

Source **84d4c8702e471facc2e06feda0d181068a783d76**, build **2026.12.31-summoner-orders**, protocol **153**, catalog **158**. The local run and both exact source workflows each passed seven checks and 3,679 tests. Both local previews passed seven checks each. All 2,239 files matched for each audience. Testing uses [5554](http://127.0.0.1:5554/) with backend 2930. Local public-audience review uses [5555](http://127.0.0.1:5555/) with backend 2931. [Push workflow](https://github.com/ProgrammingWithYagle/Bullet-Hell-Game-Open-AI-Contest-/actions/runs/53172604012) · [Draft PR workflow](https://github.com/ProgrammingWithYagle/Bullet-Hell-Game-Open-AI-Contest-/actions/runs/53172620372) · [Frozen checks](../reviews/summoner-orders-2026-12-31/frozen-verification.json).

Each audience passed the HTTP check, three unmodified Solo Worker fights and three two-player rooms with a non-host Summoner. The six fights covered the entry bond, Close Stitch and Homeward Thread on Normal. Each fitting followed an earned victory and five skill points. Together the 12 fights recorded 14,062 owner samples and 9,399 observer samples. All 12 reached an actual repair. The fight logs retain 8 earlier attempts before those repairs. [Frozen results](../reviews/summoner-orders-2026-12-31/frozen-verification.json).

In a separate room for each audience the guest disconnected after a paid bond and returned with the same identity. Both hosts saw the absence. The restored owner could no longer Gather the departed companions, and the host never received private command choices. Both probes left the servers idle. [Reconnect checks](../reviews/summoner-orders-2026-12-31/recovery-frozen.json) · [All release attempts](../reviews/summoner-orders-2026-12-31/publication-receipt-index.json).

The first public-audience check expected Hold to be available everywhere. The guest rejoined with Escort available and Hold disabled. That trial did not record position. Both repeat checks saw Hold available. In two further rooms we recorded the guest’s position and submitted the order on both sides of the placement limit. At a wall, Hold was disabled on return and the server kept Escort. After the guest moved clear, Hold became available and both players saw the order take effect. The verification archive preserves the first attempt, repeats and wall checks in `rescue01`, `rescue02` and `rescue03`.

Protocol 152 The Uncounted is the verified rollback in `output/review-rollback.zip`. All 4,481 restored files matched. The archive SHA-256 is `67e12c0f92c95da6c1e1b46cbb973aaf2beb5f4ffbeaa5ee05e5dd8a723a07cf`. All 213 original private SQLite-related files and the Service Yard patch and log matched their inventories. [Rotation](../reviews/storage-summoner-orders-2026-12-31/retention-result.json).
