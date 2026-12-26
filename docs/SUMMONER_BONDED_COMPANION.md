# Summoner Bonded Companion

Buy Call and Answer for 1 SP and Mending Bond for 2 SP at 3 earned SP. Mending Bond reduces permanent retinue capacity by two, from four to two at entry. Capacity upgrades can still raise the smaller company to four. Call Retinue keeps its ordinary summon types and placement. Open Muster still calls temporary Warders.

Press Action 2 to spend two Focus and bind one living, wounded permanent companion. The bond picks the lowest remaining health percentage among eligible companions, with retinue slot as the tiebreaker. The bond lasts up to four combat seconds. Recovery lasts 190 ticks from the cast.

- **Mending Bond** asks you to put a beacon mark on an enemy and stay within 190 units of the companion with an open line of sight. Its next actual damaging attack on that mark restores up to 20 companion health. A Lanternwing shot has to reach the mark.
- **Close Stitch** uses a 154-unit leash and lets you complete the repair with your next damaging beacon hit on the same mark. It restores up to 14 companion health.
- **Homeward Thread** calls the wounded companion back from up to 240 units away, regardless of the mark. It pauses its attacks, takes a physical route around cover, and recovers up to 18 health if it reaches you. The other companions continue their orders.

Each fitting costs 2 SP at 5 earned SP and excludes the other. Loss, a broken leash, Gather, a new ordinary order, or a missed window ends the bond. A marked bond also ends if the mark changes, expires, or is lost. A failed cast costs no Focus. A bond that was already paid keeps its cost and recovery. The tether appears to the party and the action status belongs to the Summoner.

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

Close Stitch can trigger when the owner's next damaging beacon hit reaches the same marked target and the wounded companion stays in sight and within 154 units. It remains shorter than the entry Bond's 190-unit reach. It spends two Focus and repairs up to 14 health. Homeward Thread retains its longer recall route and remains mutually exclusive with Close Stitch. The mechanic still clears after an illegal order, lost mark, blocked line, death or disconnect.

## Verified protocol 110 previews

Source **3b867aa71eb895681e4a7cdea6f2cef4fc2e5422**, build **2026.11.30-summoner-close-stitch**, protocol **110**, catalog **158**. The local gate and exact-source GitHub workflows passed 3,079 tests and seven checks. Both frozen previews verified 2,239 files and passed seven checks. Testing uses [5464](http://127.0.0.1:5464/) with backend 2840. Public review uses [5465](http://127.0.0.1:5465/) with backend 2841. [Push workflow](https://github.com/ProgrammingWithYagle/Bullet-Hell-Game-Open-AI-Contest-/actions/runs/46661643818) · [Draft-PR workflow](https://github.com/ProgrammingWithYagle/Bullet-Hell-Game-Open-AI-Contest-/actions/runs/46661672509) · [Frozen checks](../reviews/summoner-close-stitch-2026-11-30/frozen-verification.json).

Protocol 109 Bard fan feint is the verified rollback in `output/review-rollback.zip`. All 4,481 restored files matched. SHA-256 `95bb0a8bd2265622264c09664a6032d18ae57427be3617ffd030203484dd322c`. All 213 original private SQLite-related files and the Service Yard patch and log matched their inventories. [Rotation](../reviews/storage-summoner-close-stitch-2026-11-30/retention-result.json).
