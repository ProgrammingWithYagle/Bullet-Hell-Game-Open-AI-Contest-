# Memory Taxer

The Taxer walks to clear ground before raising its frame. Three numbered portraits use a circle, square and triangle. The full order stays in the combat hint. The requested portrait gains brackets after the short read. A strike presses the marked ink strip once. Step beyond the strip, move to the bracketed exit, or stand fully inside the requested portrait at impact. A correct answer gives the team a 2.75-second damage opportunity. A second and third consecutive correct answer in the same cycle increase the bonus. The two other portraits lie in the ink.

From the third health band onward, a second press turns the strip and locks its own request. Brutal adds a Recount that may target another survivor. Crazed also presses a separate Blank Frame. Its own marked circle and exit apply even while a portrait opening remains active. The footprint, release time and printed order stay fixed after each warning.

The encounter retains grade 6++, its 180-second base timer, health and phase thresholds, the Endless route and its six issued arenas. It uses the issued animated frame poses and *Empty Portrait* score. The register, request, press, opening and Blank Frame have five distinct cues. The hints localize all fifteen game languages. Shape and bracket markings support high-contrast and reduced-motion display.

The terrain study exercised 624 phases in 168 rooms across all six arenas with 2,299 checked releases and zero observed terrain violations or generic attacks. It used controlled phases and stationary players to cover the full floor matrix. The earned ordinary Raider movement and co-op weapon tests independently exercise the correct portrait and damage bonus. This edition restores all 26,693 captured Practice ownership cases.

## Scripted play comparisons

Both policies cleared every run in two 72-run sets. Each set included six arenas, three forms, Solo and a two-player roster. Each portrait policy earned ordinary damage during an opening. The exit policy cleared by walking away and firing from ordinary positions. The Baby Normal follow-up with additional cover cleared all 24 runs, and every portrait-policy run earned an opening.

| Form | First seeds mean exit / portrait | Holdout mean exit / portrait |
| --- | ---: | ---: |
| Normal | 96.1 s / 82.6 s | 95.6 s / 82.3 s |
| Brutal | 189.5 s / 152.0 s | 189.9 s / 151.0 s |
| Crazed on Hellish | 229.9 s / 190.5 s | 231.3 s / 189.4 s |

These tests use legal fitted builds, ordinary movement and weapons, and the authoritative 30 Hz clock. Human feel, rendered presentation, physical controls, listening, native-language review, and final balance remain open.

## Timing and team play

The standard deadline is 180 seconds. Brutal and Crazed allow 270 seconds. A survivor whose body just touches the portrait border earns no bonus. More than one correct survivor still earns one opening per press.

The [edge study](../reviews/memory-taxer-2026-12-09/edges.json) placed a Soldier near walls, corners, cover and lava. After a nine-tick reaction delay, 57 approaches to the portrait and 57 escapes arrived with at least 41 ticks to spare. Holding still took shield damage in all 26 Baby cases and health damage in all 31 Hellish cases. The first measurement missed the shield loss. Both attempts are archived.

The [roster study](../reviews/memory-taxer-2026-12-09/rosters.json) used normal input at the 8-player Standard, 16-player Raid and 50-player Endless limits. One survivor disconnected immediately before the first impact. Everyone else matched the portrait and received a single 1.38× window. The returning survivor saw that same window. These nine simulations shared one game process.

## Verification records

Two Solo Soldiers reached the Taxer through ordinary Endless offers. Both started at the Constable and restored each earned intermission. On [Baby seed 2853](../reviews/memory-taxer-2026-12-09/endless-baby.json), the twelfth fight took 953 ticks and included three openings. On [Normal seed 2903](../reviews/memory-taxer-2026-12-09/endless-normal.json), it took 1,258 ticks and included six openings. Earlier Baby runs ended at Saint of the Last Breath and Zero-Hour Conductor. These samples stopped on the first matching clear per difficulty.

The [catalog check](../reviews/memory-taxer-2026-12-09/catalog-regeneration.json) compares all 23 outputs and the Memory Taxer description. Run `node tools/build-stage1.mjs --check-catalog` to verify the catalog without writing files. The `--catalog-only` option leaves maintained documentation alone. The original balance report referred to the previous edition and was regenerated before the full run.

Standard, Raid and Endless start the encounter in all six fixed arenas. Six native cases verified the optimized Solo worker and a real non-host across the three forms. Each used the escape and dealt damage during an earned opening. The two Crazed cases observed the separate Blank Frame after an opening. [Terrain](../reviews/memory-taxer-2026-12-09/terrain.json) · [Openings](../reviews/memory-taxer-2026-12-09/entrypoints.json) · [First seeds](../reviews/memory-taxer-2026-12-09/seeded.json) · [Holdouts](../reviews/memory-taxer-2026-12-09/holdout.json) · [Baby with cover](../reviews/memory-taxer-2026-12-09/assisted.json) · [Native cases](../reviews/memory-taxer-2026-12-09/native.json)

## Verified protocol 138 previews

Source **ba673f4ffd8f2a6f28d4e7dcf24209720311c82b**, build **2026.12.09-memory-taxer**, protocol **138**, catalog **158**. The full local gate and both exact-source workflows passed 3,363 tests and seven checks. Both local previews verified 2,239 files and passed seven checks. Testing uses [5520](http://127.0.0.1:5520/) with backend 2896. Public review uses [5521](http://127.0.0.1:5521/) with backend 2897. [Push workflow](https://github.com/ProgrammingWithYagle/Bullet-Hell-Game-Open-AI-Contest-/actions/runs/48992127086) · [Draft PR workflow](https://github.com/ProgrammingWithYagle/Bullet-Hell-Game-Open-AI-Contest-/actions/runs/48992140191) · [Frozen checks](../reviews/memory-taxer-2026-12-09/frozen-verification.json).

Protocol 137 Ossuary Leviathan is the verified rollback in `output/review-rollback.zip`. All 4,481 restored files matched. The archive SHA-256 is `c9d974cb0cbfd160b02d635ca9492cf442cf588ebfe43f61e489a04cef02741c`. All 213 original private SQLite-related files and the Service Yard patch and log matched their inventories. [Rotation](../reviews/storage-memory-taxer-2026-12-09/retention-result.json).
