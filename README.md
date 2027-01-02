# Grave Accord

Grave Accord is a cooperative gothic bullet-hell game. Fight solo or with friends, learn each boss’s tells, and shape your class with weapons and specializations. Free Play offers five routes. The story campaign follows a separate progression.

![Grave Accord cover](https://raw.githubusercontent.com/wiki/ProgrammingWithYagle/Bullet-Hell-Game-Open-AI-Contest-/images/cover.jpg)

## Development build

The [current checkpoint](handoff/NEXT_CHAT.md) lists the verified source commit, local review builds, workflow results and next encounter. See the [implementation ledger](docs/DEVELOPMENT_PROGRESS.md) and [Free Play roadmap](docs/FREE_PLAY_POLISH_ROADMAP.md) for remaining work. The public contest build and Windows download below are older releases.

Local review keeps one testing build, one public-audience build and one verified rollback archive under the [storage policy](docs/REVIEW_STORAGE_POLICY.md).

## Public contest checkpoint

Public Site **version 4** uses source `366c12d`. Equipment and abilities can share a panel or use separate panels, with the choice saved in Settings. Boss information stays centered and music changes to each boss theme. Testing and public share these fixes. Portrait arena presentation remains deferred. [Current state](docs/IMPLEMENTATION_STATE.md).

[Play Grave Accord](https://grave-accord.yigallin0423.chatgpt.site/). Only the public audience is published; testing tools remain local. Multiplayer uses the matching Free service at https://grave-accord-contest.onrender.com with an eight-player, one-room limit. Server team records work while its local SQLite storage is retained; durable storage across host sleep/restart is future work. [New-chat handoff](handoff/NEXT_CHAT.md) records exact versions, lessons and remaining verification limits.

## Your first run

Under **New here?**, choose **Start gently** to prepare Soldier, Quarantine Run, Gatehouse, Baby difficulty and Solo. Review the settings, then press Play. The preset remains available after reading the optional **Tutorial**, until a local run is recorded. **New run** offers the full class, mode, map and difficulty selection. Modes show fight counts and estimated duration; map geometry stays on the map step. Difficulty icons are unique, with names and help beside them. Public menus hide development-build details, and testing builds share the same polish.

Equipment and skill tabs retain keyboard focus, support arrow keys and keep purchase errors visible in the panel. Between fights, coins buy equipment, supplies and stat upgrades; skill points buy class skills. Inspect an item before buying it. Gear tiles show names, prices and equipped status. The optional boss guide is available on Baby difficulty and pauses Solo while open. **Local Practice records** shows runs stored on this device.

[Getting Started and controls](https://github.com/ProgrammingWithYagle/Bullet-Hell-Game-Open-AI-Contest-/wiki/Getting-Started) · [Accessibility and languages](https://github.com/ProgrammingWithYagle/Bullet-Hell-Game-Open-AI-Contest-/wiki/Accessibility-and-Languages)

## Choose a build

| Version | What it contains |
| --- | --- |
| Current source, below | Latest content and presentation; offline Solo and matching local online rooms |
| [Play the public contest version](https://grave-accord.yigallin0423.chatgpt.site/) | Contest protocol-43 build, Solo and matching public/private online rooms |
| [Older browser prototype](https://grave-accord-playtest.ivoryflame12.chatgpt.site/) | Earlier protocol-4 Site under the other account; retained separately |
| [Portable Windows development download](https://github.com/ProgrammingWithYagle/Bullet-Hell-Game-Open-AI-Contest-/releases/tag/dev-windows-20261024-1) | Earlier immutable protocol-13 build; unsigned, 706.8 MiB |

Source and Wiki updates do not redeploy the hosted playtest or replace the Windows download. Extract the entire Windows ZIP and run **Grave Accord.exe**. Its manifest, checksums and extraction/copy evidence ship with the download. Manual and physical-device acceptance remain open. See [Windows development](docs/WINDOWS_DESKTOP.md) for local packaging and LAN hosting.

## Run the current source

Use Node 24 or newer and the pinned pnpm 11.25.0. Full development verification also requires Python 3 and the [pinned Pillow dependency](tools/art-verification-requirements.txt).

```powershell
pnpm install --frozen-lockfile
python -m pip install -r tools/art-verification-requirements.txt
pnpm verify
pnpm dev
```

Open [localhost:5173](http://127.0.0.1:5173/). Offline Solo runs in a worker and needs no multiplayer server. For local online rooms from this checkout, run `pnpm server` in a second terminal; its default loopback port is 2567.

In Free Play, the setup review lets you choose any non-secret opening boss and double the boss timer. Both audiences can use these options. Customized runs award no class experience and do not count toward team records. Testing builds also include rehearsal and currency tools. Use `pnpm build:testing` or `pnpm build:public` for the intended audience. [Public polish](docs/PUBLIC_POLISH.md) describes the current scope and review boundaries.

## Current game

| Part | Implemented content |
| --- | --- |
| Survivors | Twelve classes, each with two abilities and an ultimate |
| Builds | 648 General class nodes, four shared techniques, 158 specialization techniques, 36 ability transformations and 48 weapons |
| Encounters | 65 ordinary bosses, including nine scheduled Endless exclusives, plus the optional Uncounted finale |
| Routes | Quarantine Run, Midnight Circuit, Black Bell Pilgrimage, Grand Raid and Endless Vigil |
| Arenas | Six different playable layouts with difficulty-specific cover and hazards |
| Sessions | Offline Solo, public/private online rooms, boundary saves and process-live reconnect |
| Preferences | Remappable keyboard/mouse/gamepad, touch controls, reduced motion, text scaling and fifteen language catalogs |
| Profiles | Class mastery, rescues, discoveries, cosmetics, records and validated JSON import/export |

The optional expanded skill map shows all 54 skills per class with zoom, scrolling and keyboard navigation; classic remains the default. A full Hard campaign unlocks Insane and Hellish. [Difficulty and phase rules](docs/DIFFICULTY_AND_PHASES.md), [profiles](docs/PROFILE_V1.md), [class transformations](docs/CLASS_TALENTS.md) and the [optional skill map](docs/OPTIONAL_SKILL_MAP.md) explain the details.

## Development status

The [historical Heavy Corner Guide checks](reviews/heavy-corner-guide-r2-2026-11-12/frozen-verification.json) cover protocol 76. The October 25 checkpoint recorded 956 passing tests alongside authored content, TypeScript, production build and atlas checks. [Historical verification](docs/CHECKPOINT_2026_10_25.md).

The implementation ledger records the completed encounter quality passes and remaining work. General includes Sprint and Double Dash among its four shared techniques. Complete action/facing animation, final encounter tuning, verified hosted rankings and durable online recovery remain unfinished. Rendered, listening, native-language, physical-device, WAN, endurance, capacity and human balance acceptance remain open.

[Development Progress](docs/DEVELOPMENT_PROGRESS.md) is generated from the single implementation ledger. [Changelog](CHANGELOG.md) and the in-game journal share one update history. The [Wiki](https://github.com/ProgrammingWithYagle/Bullet-Hell-Game-Open-AI-Contest-/wiki) covers playing and the [game bible](docs/GAME_BIBLE.md) preserves the design. Continue development from the [current checkpoint](handoff/NEXT_CHAT.md) and `START_NEXT_CHAT.txt`; dated history retains predecessor evidence.

Online rooms open a **Waiting room** with the player list and a copyable code. Use **Prepare equipment** while waiting; the host presses **Start run**. The **Room code** button remains available during play. Selecting a specific map keeps it for the run; the two random options choose once or before each fight. Painted cover and themed scenery apply across all thirty-six map/difficulty combinations. New rendered/human acceptance remains open.


Medic recovery now has explicit class/difficulty rules: Baby full health plus20% shield, Easy75%, Normal45%, Hard 30%, Insane 1HP, and no revival on Hellish. Medic can spend a self-revival charge in a team; ordinary classes retain Solo-only self-recovery. Passive regeneration is reduced for everyone on Hard/Insane and disabled on Hellish. [Exact rules and balance limits](docs/MEDIC_RECOVERY.md).


Personal shields now share one combined capacity across starting shields, ability shields and armor plates: Baby/Easy/Normal 100% of maximum health, Hard 75%, Insane 50%, Hellish 0, rounded down. Excess shield cannot absorb damage. Hellish cannot buy or consume shield items; deployed walls remain physical cover. The HUD shows current shield/capacity. Tank/Heavy capacity specializations are implemented in the current development branch; selective attack blocking remains deferred. [Future design ideas](docs/FUTURE_DESIGN_IDEAS.md).


Base starting shield is recalculated each fight from the difficulty-adjusted capacity: Heavy 50%, Tank 100%, Soldier 15%, all other classes 0. Hellish gives everyone0. Existing starting-shield mutation bonuses can fill remaining capacity, and all sources respect the same cap. This adds no new branch or maximum-shield upgrade.
