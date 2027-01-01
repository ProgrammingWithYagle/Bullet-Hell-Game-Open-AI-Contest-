const oldWickDescription = 'Your early Flare lands in 9 combat ticks. Aim at a Binding pool within 190 units to use it. Excludes Vent Cap.';
const oldRainDescription = 'One additional weapon projectile; weapon damage -30%.';
const oldWickKeys = new Set(['skill.alchemist-short-wick-1.description','pathway.alchemist-short-wick-1.summary']);

type Catalog = {
  bosses: readonly {id:string}[];
  mutations: readonly {id:string; description:string; modifiers:object}[];
  specializationSkills: readonly {id:string; description:string}[];
};

const oldCloseDescription = "Stay within 108 units of the wounded companion and keep it in sight. Your next damaging beacon hit on the bonded mark restores up to 14 companion health. Excludes Homeward Thread.";
const closeCopyKeys = new Set(['skill.summoner-bond-close-stitch-1.description','pathway.summoner-bond-close-stitch-1.summary']);

const oldBardCopy: Readonly<Record<string,string>> = {
  "ui.bard.entranceManualHelp": "Draw a pursuer off your path by leaving a brief false entrance behind you.",
  "ui.bard.entranceHelp": "Place the cue and walk away from the call to arm it. A nearby ordinary enemy already chasing you can follow the false path for a short time.",
  "skill.bard-false-entrance-1.description": "Earn two cadence. Aim at clear floor and press Action 3 to mark a false entrance for a few seconds. Walk away from the call to arm it. One nearby ordinary enemy already pursuing you can follow the mark briefly. It still hits players it reaches.",
  "pathway.bard-false-entrance-1.summary": "Earn two cadence. Aim at clear floor and press Action 3 to mark a false entrance for a few seconds. Walk away from the call to arm it. One nearby ordinary enemy already pursuing you can follow the mark briefly. It still hits players it reaches."
};
const newBardKeys = new Set(["ui.bard.entranceAimFeint","ui.bard.entranceFeintHeld","ui.bard.entranceFeintCadence"]);

const issuedTriplets = {
  "signature": {
    "id": "bell-triplets",
    "behavior": "Three keepers take turns casting; striking the highlighted keeper interrupts one crossing beam.",
    "counterplay": "Track the single highlighted caster; a fixed safe gap remains even without an interrupt.",
    "parameters": {
      "keepers": 3,
      "activeCasters": 1,
      "interruptHealthHP": 95,
      "beamDelaySeconds": 0.65,
      "safeGapPx": 185,
      "warningSeconds": 1.5,
      "cycleSeconds": 11
    }
  },
  "mechanics": {
    "keepers": 3,
    "activeCasters": 1,
    "interruptHealthHP": 95,
    "beamDelaySeconds": 0.65,
    "safeGapPx": 185,
    "warningSeconds": 1.5,
    "cycleSeconds": 11
  }
};

const issuedHourglassWidow = {
  "signature": {
    "id": "hourglass-widow",
    "behavior": "Record one slow bullet fan and replay its same path once after a visible countdown; never rewind players or health.",
    "counterplay": "Remember the dashed replay paths or use the persistent safe flank.",
    "parameters": {
      "replayDelaySeconds": 2.5,
      "replays": 1,
      "fanBullets": 11,
      "warningSeconds": 1.5,
      "cycleSeconds": 9
    }
  },
  "mechanics": {
    "replayDelaySeconds": 2.5,
    "replays": 1,
    "fanBullets": 11,
    "warningSeconds": 1.5,
    "cycleSeconds": 9
  }
};

const issuedChainColossus = {
  "signature": {
    "id": "chain-colossus",
    "behavior": "Anchor to three pylons and pull a marked floor section; breaking one pylon creates a shared damage opening.",
    "counterplay": "Destroy any pylon or use the unobstructed outer lane; pylon health scales with roster.",
    "parameters": {
      "pylons": 3,
      "pylonHealthHP": 110,
      "pullSpeedPxPerSecond": 45,
      "pullSeconds": 3,
      "openingSeconds": 4,
      "warningSeconds": 1.6,
      "cycleSeconds": 12
    }
  },
  "mechanics": {
    "pylons": 3,
    "pylonHealthHP": 110,
    "pullSpeedPxPerSecond": 45,
    "pullSeconds": 3,
    "openingSeconds": 4,
    "warningSeconds": 1.6,
    "cycleSeconds": 12
  }
};

const issuedAnatomist = {
  "signature": {
    "id": "anatomist",
    "behavior": "Mark two players for a delayed caliper snap, preserving their last marked positions.",
    "counterplay": "Leave the fixed marked circles; warning icons show the target lock has ended.",
    "parameters": {
      "markedPlayersMaximum": 2,
      "markRadiusPx": 70,
      "lockSeconds": 0.7,
      "warningSeconds": 1.6,
      "snapDamageHP": 16,
      "cycleSeconds": 8
    }
  },
  "mechanics": {
    "markedPlayersMaximum": 2,
    "markRadiusPx": 70,
    "lockSeconds": 0.7,
    "warningSeconds": 1.6,
    "snapDamageHP": 16,
    "cycleSeconds": 8
  }
};

const issuedGardener = {
  "signature": {
    "id": "plague-gardener",
    "behavior": "Grow vines along four marked radial strips, then cut one strip into a restorative path.",
    "counterplay": "Use the cut strip; destroying a root shortens the growth phase.",
    "parameters": {
      "roots": 4,
      "rootHealthHP": 70,
      "vineWidthPx": 35,
      "growthSeconds": 3,
      "cutPathHealHP": 10,
      "warningSeconds": 1.4,
      "cycleSeconds": 10
    }
  },
  "mechanics": {
    "roots": 4,
    "rootHealthHP": 70,
    "vineWidthPx": 35,
    "growthSeconds": 3,
    "cutPathHealHP": 10,
    "warningSeconds": 1.4,
    "cycleSeconds": 10
  }
};

const issuedFolded = {
  "signature": {
    "id": "folded-man",
    "behavior": "Fold a visible line across the floor; bullets cross the line at a mirrored angle after a long warning.",
    "counterplay": "Use the permanently unreflected side; predicted paths show both entry and exit directions.",
    "parameters": {
      "foldLines": 1,
      "foldLengthPx": 520,
      "warningSeconds": 1.6,
      "activeSeconds": 3,
      "maximumReflectionsPerBullet": 1,
      "cycleSeconds": 10
    }
  },
  "mechanics": {
    "foldLines": 1,
    "foldLengthPx": 520,
    "warningSeconds": 1.6,
    "activeSeconds": 3,
    "maximumReflectionsPerBullet": 1,
    "cycleSeconds": 10
  }
};

const issuedChoir = {
  "signature": {
    "id": "choir",
    "behavior": "Three coordinated casters offset their beam casts, leaving a readable sequence between the individual releases.",
    "counterplay": "Track the three numbered caster tells and move between locked beam directions; attacks remain visible without sound.",
    "parameters": {
      "casterCount": 3,
      "casterRadius": 24,
      "casterHealthFraction": 0.34,
      "beamOffsetSeconds": 0.45
    }
  },
  "mechanics": {
    "casterCount": 3,
    "casterRadius": 24,
    "casterHealthFraction": 0.34,
    "beamOffsetSeconds": 0.45
  }
};

const issuedAbbess = {
  "signature": {
    "id": "red-abbess",
    "behavior": "Move two sanctuaries around the arena before a slow outside-in judgment wave.",
    "counterplay": "Reach either sanctuary; any survivor can hold its neutralizing pad.",
    "parameters": {
      "sanctuaries": 2,
      "safeRadiusPx": 100,
      "padHoldSeconds": 1.2,
      "warningSeconds": 1.6,
      "waveSpeedPxPerSecond": 90,
      "cycleSeconds": 11
    }
  },
  "mechanics": {
    "sanctuaries": 2,
    "safeRadiusPx": 100,
    "padHoldSeconds": 1.2,
    "warningSeconds": 1.6,
    "waveSpeedPxPerSecond": 90,
    "cycleSeconds": 11
  }
};

const issuedJudge = {
  "signature": {
    "id": "vesper-judge",
    "behavior": "Present a left or right floor verdict, then strike that half while the other half stays open.",
    "counterplay": "Move across the central boundary during the long verdict tell; no class-specific interaction is needed.",
    "parameters": {
      "verdictHalfWidthPx": 800,
      "warningSeconds": 1.7,
      "strikeSeconds": 0.6,
      "recoverySeconds": 2.8,
      "cycleSeconds": 9
    }
  },
  "mechanics": {
    "verdictHalfWidthPx": 800,
    "warningSeconds": 1.7,
    "strikeSeconds": 0.6,
    "recoverySeconds": 2.8,
    "cycleSeconds": 9
  }
};

const issuedPallbearer = {
  "signature": {
    "id": "pallbearer",
    "behavior": "Advance behind a resistant coffin front and moving cover, then commit to a long straight charge.",
    "counterplay": "Flank the coffin, use the moving cover against volleys and attack during the charge recovery.",
    "parameters": {
      "movingCoverHealth": 180,
      "movingCoverSpeed": 75,
      "coffinFrontResistance": 0.5
    }
  },
  "mechanics": {
    "movingCoverHealth": 180,
    "movingCoverSpeed": 75,
    "coffinFrontResistance": 0.5
  }
};

const issuedForeman = {
  "signature": {
    "id": "cinder-foreman",
    "behavior": "Assign three marked work zones; the last occupied zone cools while the other two vent.",
    "counterplay": "Touch the reachable neutral cooling switch or use the naturally safe third sector.",
    "parameters": {
      "zones": 3,
      "ventRadiusPx": 105,
      "coolHoldSeconds": 1.2,
      "warningSeconds": 1.5,
      "ventSeconds": 3,
      "cycleSeconds": 9
    }
  },
  "mechanics": {
    "zones": 3,
    "ventRadiusPx": 105,
    "coolHoldSeconds": 1.2,
    "warningSeconds": 1.5,
    "ventSeconds": 3,
    "cycleSeconds": 9
  }
};

const issuedDiver = {
  "signature": {
    "id": "canal-diver",
    "behavior": "Dive into one of three visible puddles and emerge from the one that starts bubbling first.",
    "counterplay": "Read the expanding ring and move clear; the full resurfacing recovery is attackable.",
    "parameters": {
      "puddles": 3,
      "puddleRadiusPx": 65,
      "diveSeconds": 1.8,
      "resurfaceWarningSeconds": 1.5,
      "recoverySeconds": 4,
      "cycleSeconds": 9
    }
  },
  "mechanics": {
    "puddles": 3,
    "puddleRadiusPx": 65,
    "diveSeconds": 1.8,
    "resurfaceWarningSeconds": 1.5,
    "recoverySeconds": 4,
    "cycleSeconds": 9
  }
};

const issuedClock = {
  "signature": {
    "id": "clockmender",
    "behavior": "Stop a ring of slow bullets visibly, then restart it in the same direction after a counted warning.",
    "counterplay": "Cross the stationary ring before the three-beat restart cue ends.",
    "parameters": {
      "stopAfterSeconds": 1.4,
      "stationarySeconds": 2,
      "restartWarningSeconds": 1.2,
      "ringBullets": 24,
      "bulletSpeedPxPerSecond": 125,
      "cycleSeconds": 8
    }
  },
  "mechanics": {
    "stopAfterSeconds": 1.4,
    "stationarySeconds": 2,
    "restartWarningSeconds": 1.2,
    "ringBullets": 24,
    "bulletSpeedPxPerSecond": 125,
    "cycleSeconds": 8
  }
};

const issuedSeamstress = {
  "signature": {
    "id": "wire-seamstress",
    "behavior": "Sew a visible zigzag fence between three anchors, leaving one 170-pixel doorway.",
    "counterplay": "Use the stable doorway or break an anchor to remove its adjoining wire.",
    "parameters": {
      "anchors": 3,
      "anchorHealthHP": 80,
      "wireWidthPx": 14,
      "doorwayWidthPx": 170,
      "warningSeconds": 1.5,
      "activeSeconds": 4,
      "cycleSeconds": 10
    }
  },
  "mechanics": {
    "anchors": 3,
    "anchorHealthHP": 80,
    "wireWidthPx": 14,
    "doorwayWidthPx": 170,
    "warningSeconds": 1.5,
    "activeSeconds": 4,
    "cycleSeconds": 10
  }
};

const issuedDigger = {
  "signature": {
    "id": "gravedigger",
    "behavior": "Lift a moving ridge of earth that blocks hostile bullets and then collapses into marked pits.",
    "counterplay": "Use the ridge as cover briefly, then step off the outlined collapse path.",
    "parameters": {
      "ridgeWidthPx": 220,
      "ridgeHealthHP": 150,
      "ridgeSpeedPxPerSecond": 65,
      "collapseWarningSeconds": 1.5,
      "pitSeconds": 3,
      "cycleSeconds": 10
    }
  },
  "mechanics": {
    "ridgeWidthPx": 220,
    "ridgeHealthHP": 150,
    "ridgeSpeedPxPerSecond": 65,
    "collapseWarningSeconds": 1.5,
    "pitSeconds": 3,
    "cycleSeconds": 10
  }
};

const issuedNotary = {
  "signature": {
    "id": "ink-notary",
    "behavior": "Draw an incomplete spiral of ink on the ground, leaving its mouth visibly open before activation.",
    "counterplay": "Exit through the opening rather than crossing the ink stroke after it hardens.",
    "parameters": {
      "strokeWidthPx": 26,
      "openingDegrees": 65,
      "drawSeconds": 2,
      "warningSeconds": 1.4,
      "inkSeconds": 3,
      "cycleSeconds": 9
    }
  },
  "mechanics": {
    "strokeWidthPx": 26,
    "openingDegrees": 65,
    "drawSeconds": 2,
    "warningSeconds": 1.4,
    "inkSeconds": 3,
    "cycleSeconds": 9
  }
};

const issuedHive = {
  "signature": {
    "id": "spore-beekeeper",
    "behavior": "Send three hive drones to fixed posts; destroying a drone opens a whole wedge in the next swarm.",
    "counterplay": "Focus one outlined drone or use the permanently open fallback wedge.",
    "parameters": {
      "drones": 3,
      "droneHealthHP": 55,
      "swarmBullets": 24,
      "fallbackGapDegrees": 45,
      "warningSeconds": 1.5,
      "cycleSeconds": 10
    }
  },
  "mechanics": {
    "drones": 3,
    "droneHealthHP": 55,
    "swarmBullets": 24,
    "fallbackGapDegrees": 45,
    "warningSeconds": 1.5,
    "cycleSeconds": 10
  }
};

const issuedCustodian = {
  "signature": {
    "id": "ice-custodian",
    "behavior": "Freeze three marked floor strips, creating bounded sideways sliding only while players choose to stand there.",
    "counterplay": "Use the dry strips; dodge remains responsive and never adds uncontrolled momentum.",
    "parameters": {
      "strips": 3,
      "stripWidthPx": 120,
      "slideAccelerationPxPerSecondSquared": 80,
      "maximumSlidePxPerSecond": 45,
      "warningSeconds": 1.5,
      "frozenSeconds": 4,
      "cycleSeconds": 9
    }
  },
  "mechanics": {
    "strips": 3,
    "stripWidthPx": 120,
    "slideAccelerationPxPerSecondSquared": 80,
    "maximumSlidePxPerSecond": 45,
    "warningSeconds": 1.5,
    "frozenSeconds": 4,
    "cycleSeconds": 9
  }
};

const issuedFerry = {
  "signature": {
    "id": "bridge-ferryman",
    "behavior": "Place two temporary bridges across explicitly marked dangerous water bands, then alternate which bridge remains open.",
    "counterplay": "Follow the open bridge arrow; all ground stays traversable with a safe outer bypass.",
    "parameters": {
      "bridges": 2,
      "bridgeWidthPx": 180,
      "outerBypassWidthPx": 190,
      "waterDamageHPPerSecond": 8,
      "warningSeconds": 1.6,
      "cycleSeconds": 10
    }
  },
  "mechanics": {
    "bridges": 2,
    "bridgeWidthPx": 180,
    "outerBypassWidthPx": 190,
    "waterDamageHPPerSecond": 8,
    "warningSeconds": 1.6,
    "cycleSeconds": 10
  }
};

const issuedPorcelain = {
  "signature": {
    "id": "porcelain-mourner",
    "behavior": "Shed four large mask fragments that act as moving cover; each fragment cracks before becoming a radial hazard.",
    "counterplay": "Use cover during its intact state and move away from the clearly cracking fragment.",
    "parameters": {
      "fragments": 4,
      "coverHealthHP": 65,
      "fragmentSpeedPxPerSecond": 55,
      "crackWarningSeconds": 1.5,
      "shardsPerFragment": 6,
      "shardSpeedPxPerSecond": 140,
      "cycleSeconds": 11
    }
  },
  "mechanics": {
    "fragments": 4,
    "coverHealthHP": 65,
    "fragmentSpeedPxPerSecond": 55,
    "crackWarningSeconds": 1.5,
    "shardsPerFragment": 6,
    "shardSpeedPxPerSecond": 140,
    "cycleSeconds": 11
  }
};

const issuedBoiler = {
  "signature": {
    "id": "boiler-tender",
    "behavior": "Charge pressure through three visible valves; turning any valve vents a safe wedge.",
    "counterplay": "Hold one neutral valve briefly, or take the always-available marked outer gap.",
    "parameters": {
      "valves": 3,
      "valveHoldSeconds": 1.2,
      "pressureSeconds": 5,
      "warningSeconds": 1.6,
      "safeWedgeDegrees": 70,
      "fallbackGapDegrees": 45,
      "cycleSeconds": 11
    }
  },
  "mechanics": {
    "valves": 3,
    "valveHoldSeconds": 1.2,
    "pressureSeconds": 5,
    "warningSeconds": 1.6,
    "safeWedgeDegrees": 70,
    "fallbackGapDegrees": 45,
    "cycleSeconds": 11
  }
};

const issuedMirror = {
  "signature": {
    "id": "mirror-undertaker",
    "behavior": "Show one non-damaging reflection that copies a previous boss position; the real body retains its black foot marker.",
    "counterplay": "Use the persistent body marker and distinct hollow reflection outline; no invisible collision or surprise damage.",
    "parameters": {
      "reflections": 1,
      "positionDelaySeconds": 1.5,
      "reflectionSeconds": 4,
      "reflectionOpacity": 0.35,
      "warningSeconds": 1.2,
      "cycleSeconds": 9
    }
  },
  "mechanics": {
    "reflections": 1,
    "positionDelaySeconds": 1.5,
    "reflectionSeconds": 4,
    "reflectionOpacity": 0.35,
    "warningSeconds": 1.2,
    "cycleSeconds": 9
  }
};

const issuedChalk = {
  "signature": {
    "id": "chalk-magistrate",
    "behavior": "Draw a rectangle around a marked region, then erase one wall before the other three flash.",
    "counterplay": "Cross the erased wall during the long warning; no player is trapped by solid collision.",
    "parameters": {
      "walls": 4,
      "erasedWalls": 1,
      "wallWidthPx": 22,
      "rectangleWidthPx": 420,
      "rectangleHeightPx": 280,
      "warningSeconds": 1.6,
      "activeSeconds": 1,
      "cycleSeconds": 9
    }
  },
  "mechanics": {
    "walls": 4,
    "erasedWalls": 1,
    "wallWidthPx": 22,
    "rectangleWidthPx": 420,
    "rectangleHeightPx": 280,
    "warningSeconds": 1.6,
    "activeSeconds": 1,
    "cycleSeconds": 9
  }
};

const issuedHarp = {
  "signature": {
    "id": "wire-harpist",
    "behavior": "Pluck parallel strings in a fixed low-middle-high sequence, showing the next string with a thick dashed outline.",
    "counterplay": "Move between the numbered lanes; audio has a matching visual countdown.",
    "parameters": {
      "strings": 3,
      "stringWidthPx": 18,
      "sequence": [
        0,
        1,
        2
      ],
      "spacingSeconds": 0.8,
      "warningSeconds": 1.4,
      "activeSeconds": 0.45,
      "cycleSeconds": 8
    }
  },
  "mechanics": {
    "strings": 3,
    "stringWidthPx": 18,
    "sequence": [
      0,
      1,
      2
    ],
    "spacingSeconds": 0.8,
    "warningSeconds": 1.4,
    "activeSeconds": 0.45,
    "cycleSeconds": 8
  }
};

const issuedCrow = {
  "signature": {
    "id": "crow-shepherd",
    "behavior": "Call three geometric bird flocks along crossing trails; the flocks have discrete silhouettes rather than particle swarms.",
    "counterplay": "Read the three dashed paths and cross after their leading bird passes.",
    "parameters": {
      "flocks": 3,
      "birdsPerFlock": 5,
      "flockSpeedPxPerSecond": 150,
      "trailWidthPx": 40,
      "warningSeconds": 1.5,
      "cycleSeconds": 8
    }
  },
  "mechanics": {
    "flocks": 3,
    "birdsPerFlock": 5,
    "flockSpeedPxPerSecond": 150,
    "trailWidthPx": 40,
    "warningSeconds": 1.5,
    "cycleSeconds": 8
  }
};

const issuedComet = {
  "signature": {
    "id": "red-comet",
    "behavior": "Dash through three fixed waypoints, leaving trails that go harmless in the order they were created.",
    "counterplay": "Follow the numbered path and cross the oldest faded trail.",
    "parameters": {
      "waypoints": 3,
      "dashSpeedPxPerSecond": 360,
      "trailWidthPx": 30,
      "trailSeconds": 2.5,
      "waypointWarningSeconds": 1.3,
      "recoverySeconds": 3,
      "cycleSeconds": 10
    }
  },
  "mechanics": {
    "waypoints": 3,
    "dashSpeedPxPerSecond": 360,
    "trailWidthPx": 30,
    "trailSeconds": 2.5,
    "waypointWarningSeconds": 1.3,
    "recoverySeconds": 3,
    "cycleSeconds": 10
  }
};

const issuedLeviathan = {
  "signature": {
    "id": "ossuary-leviathan",
    "behavior": "Expose three rib weak points sequentially while the body moves along a predictable wide curve.",
    "counterplay": "Attack the numbered exposed rib and stay outside the thick body outline.",
    "parameters": {
      "ribs": 3,
      "weakPointRadiusPx": 28,
      "weakPointDamageMultiplier": 1.5,
      "exposureSeconds": 3,
      "bodySpeedPxPerSecond": 70,
      "warningSeconds": 1.6,
      "cycleSeconds": 12
    }
  },
  "mechanics": {
    "ribs": 3,
    "weakPointRadiusPx": 28,
    "weakPointDamageMultiplier": 1.5,
    "exposureSeconds": 3,
    "bodySpeedPxPerSecond": 70,
    "warningSeconds": 1.6,
    "cycleSeconds": 12
  }
};

const issuedTaxer = {
  "signature": {
    "id": "memory-taxer",
    "behavior": "Show three large safe-pad symbols, then request the first shown symbol before a bounded outside pulse.",
    "counterplay": "Use the numbered visual history that stays on the HUD; memorization is optional and accessible.",
    "parameters": {
      "symbols": 3,
      "pads": 3,
      "padRadiusPx": 105,
      "displaySeconds": 2,
      "answerWarningSeconds": 2,
      "cycleSeconds": 12
    }
  },
  "mechanics": {
    "symbols": 3,
    "pads": 3,
    "padRadiusPx": 105,
    "displaySeconds": 2,
    "answerWarningSeconds": 2,
    "cycleSeconds": 12
  }
};

const issuedMoths = {
  "signature": {
    "id": "choir-of-moths",
    "behavior": "Release three cohesive moth ribbons along curved paths; one ribbon visibly breaks to create a crossing.",
    "counterplay": "Cross at the broken ribbon and ignore decorative wing dust, which is not generated.",
    "parameters": {
      "ribbons": 3,
      "mothsPerRibbon": 6,
      "ribbonSpeedPxPerSecond": 130,
      "gapWidthPx": 180,
      "warningSeconds": 1.5,
      "cycleSeconds": 10
    }
  },
  "mechanics": {
    "ribbons": 3,
    "mothsPerRibbon": 6,
    "ribbonSpeedPxPerSecond": 130,
    "gapWidthPx": 180,
    "warningSeconds": 1.5,
    "cycleSeconds": 10
  }
};

const issuedHeart = {
  "signature": {
    "id": "quarantine-heart",
    "behavior": "Pump four streams toward the walls; any survivor can turn one valve to reverse a stream into the core.",
    "counterplay": "Use a neutral valve or maintain damage from the guaranteed open side; no particular class is required.",
    "parameters": {
      "hoses": 4,
      "valveHoldSeconds": 1.5,
      "reverseDamageHP": 120,
      "coreOpeningSeconds": 4,
      "streamWidthPx": 28,
      "warningSeconds": 1.6,
      "cycleSeconds": 12
    }
  },
  "mechanics": {
    "hoses": 4,
    "valveHoldSeconds": 1.5,
    "reverseDamageHP": 120,
    "coreOpeningSeconds": 4,
    "streamWidthPx": 28,
    "warningSeconds": 1.6,
    "cycleSeconds": 12
  }
};

const issuedAstronomer = {
  "signature": {
    "id": "unlit-astronomer",
    "behavior": "Move two large orbiting hazard markers around the core while a third harmless marker outlines a safe orbit.",
    "counterplay": "Follow the clear hollow safe marker; visual paths remain readable without glow.",
    "parameters": {
      "hazardOrbits": 2,
      "orbitRadiusPx": [
        180,
        300
      ],
      "orbitSpeedDegreesPerSecond": 22,
      "safeOrbitRadiusPx": 240,
      "markerRadiusPx": 32,
      "warningSeconds": 1.5,
      "cycleSeconds": 12
    }
  },
  "mechanics": {
    "hazardOrbits": 2,
    "orbitRadiusPx": [
      180,
      300
    ],
    "orbitSpeedDegreesPerSecond": 22,
    "safeOrbitRadiusPx": 240,
    "markerRadiusPx": 32,
    "warningSeconds": 1.5,
    "cycleSeconds": 12
  }
};

const issuedLeech = {
  "signature": {
    "id": "ledger-leech",
    "behavior": "Attach a visible paper seal to a player; walking through a neutral cleansing circle removes its slow before expiration.",
    "counterplay": "Use either cleansing circle or let the bounded slow expire; there is no stolen permanent currency or unavoidable damage.",
    "parameters": {
      "sealsMaximum": 2,
      "slowFraction": 0.2,
      "sealSeconds": 4,
      "cleansingCircles": 2,
      "cleanseRadiusPx": 90,
      "warningSeconds": 1.4,
      "cycleSeconds": 9
    }
  },
  "mechanics": {
    "sealsMaximum": 2,
    "slowFraction": 0.2,
    "sealSeconds": 4,
    "cleansingCircles": 2,
    "cleanseRadiusPx": 90,
    "warningSeconds": 1.4,
    "cycleSeconds": 9
  }
};

const issuedProcession = {
  "signature": {
    "id": "crown-procession",
    "behavior": "Four attendants carry the throne along visible waypoints; defeating one lowers the throne for an opening.",
    "counterplay": "Focus any attendant or use the next scheduled throne rest; damage is never locked behind group participation.",
    "parameters": {
      "attendants": 4,
      "attendantHealthHP": 90,
      "routeSpeedPxPerSecond": 65,
      "scheduledRestSeconds": 4,
      "openingSeconds": 5,
      "warningSeconds": 1.7,
      "cycleSeconds": 14
    }
  },
  "mechanics": {
    "attendants": 4,
    "attendantHealthHP": 90,
    "routeSpeedPxPerSecond": 65,
    "scheduledRestSeconds": 4,
    "openingSeconds": 5,
    "warningSeconds": 1.7,
    "cycleSeconds": 14
  }
};

const issuedEngine = {
  "signature": {
    "id": "engine",
    "behavior": "Alternate armored firing cycles with an exposed weak point while ordered lanes and broad fans cover the floor.",
    "counterplay": "Aim at the outlined weak point, use the firing gaps and save burst damage for the exposed cycle.",
    "parameters": {
      "weakPointRadius": 26,
      "weakPointDamageMultiplier": 1.6,
      "armorSeconds": 4,
      "armorResistance": 0.6
    }
  },
  "mechanics": {
    "weakPointRadius": 26,
    "weakPointDamageMultiplier": 1.6,
    "armorSeconds": 4,
    "armorResistance": 0.6
  }
};

const issuedRegent = {
  "signature": {
    "id": "regent",
    "behavior": "Shift flooded ground and relocate among harmless decoys before announcing the true ring and pool attacks.",
    "counterplay": "Follow the solid true-body marker, use dry paths and wait for the relocation tell before committing a dodge.",
    "parameters": {
      "waterShiftInterval": 12,
      "waterSlow": 0.2,
      "decoyDuration": 2,
      "decoyMaximum": 2
    }
  },
  "mechanics": {
    "waterShiftInterval": 12,
    "waterSlow": 0.2,
    "decoyDuration": 2,
    "decoyMaximum": 2
  }
};

const issuedSalt = {
  "signature": {
    "id": "salt-patriarch",
    "behavior": "Move a salt boundary inward in three visible steps while opening two broad gates through the boundary.",
    "counterplay": "Pass through either gate and use an Accord pad to hold the next step briefly.",
    "parameters": {
      "steps": 3,
      "gateCount": 2,
      "gateWidthPx": 200,
      "stepWarningSeconds": 1.6,
      "boundaryWidthPx": 25,
      "holdSeconds": 2,
      "cycleSeconds": 12
    }
  },
  "mechanics": {
    "steps": 3,
    "gateCount": 2,
    "gateWidthPx": 200,
    "stepWarningSeconds": 1.6,
    "boundaryWidthPx": 25,
    "holdSeconds": 2,
    "cycleSeconds": 12
  }
};

const issuedConductor = {
  "signature": {
    "id": "zero-hour-conductor",
    "behavior": "Count four visible beats and release one alternating lane pattern on each beat with a fixed safe syncopation.",
    "counterplay": "Read the persistent beat pips and safe lane marker; audio rhythm is never required.",
    "parameters": {
      "beats": 4,
      "beatSeconds": 0.9,
      "lanes": 4,
      "safeLanes": 1,
      "warningSeconds": 1.8,
      "cycleSeconds": 11
    }
  },
  "mechanics": {
    "beats": 4,
    "beatSeconds": 0.9,
    "lanes": 4,
    "safeLanes": 1,
    "warningSeconds": 1.8,
    "cycleSeconds": 11
  }
};

const issuedWalking = {
  "signature": {
    "id": "walking-district",
    "behavior": "Lift two temporary building blocks and shift them along outlined lanes, exposing one large central weak point.",
    "counterplay": "Use the broad outer bypass or the cleared central path after the blocks settle.",
    "parameters": {
      "blocks": 2,
      "blockWidthPx": 150,
      "blockHeightPx": 130,
      "blockSpeedPxPerSecond": 55,
      "outerBypassWidthPx": 200,
      "weakPointSeconds": 4,
      "warningSeconds": 1.8,
      "cycleSeconds": 13
    }
  },
  "mechanics": {
    "blocks": 2,
    "blockWidthPx": 150,
    "blockHeightPx": 130,
    "blockSpeedPxPerSecond": 55,
    "outerBypassWidthPx": 200,
    "weakPointSeconds": 4,
    "warningSeconds": 1.8,
    "cycleSeconds": 13
  }
};

const issuedCity = {
  "signature": {
    "id": "city-eater",
    "behavior": "Mark two bite lanes and leave one broad escape corridor; destroyed temporary walls expose the core.",
    "counterplay": "Use the unmarked corridor and the long recovery; static arena exits never disappear.",
    "parameters": {
      "biteLanes": 2,
      "escapeWidthPx": 240,
      "biteWarningSeconds": 1.8,
      "recoverySeconds": 4,
      "temporaryWalls": 2,
      "wallHealthHP": 120,
      "cycleSeconds": 13
    }
  },
  "mechanics": {
    "biteLanes": 2,
    "escapeWidthPx": 240,
    "biteWarningSeconds": 1.8,
    "recoverySeconds": 4,
    "temporaryWalls": 2,
    "wallHealthHP": 120,
    "cycleSeconds": 13
  }
};

const issuedSaint = {
  "signature": {
    "id": "last-breath-saint",
    "behavior": "Alternate inhalation that gently pulls and exhalation that sends slow rings; two shelter pads cancel the pull.",
    "counterplay": "Use either shelter or steer outward; solo needs only one pad and normal dodge remains available.",
    "parameters": {
      "pullSpeedPxPerSecond": 45,
      "inhaleSeconds": 3,
      "exhaleRings": 3,
      "shelterPads": 2,
      "shelterRadiusPx": 100,
      "warningSeconds": 1.8,
      "cycleSeconds": 14
    }
  },
  "mechanics": {
    "pullSpeedPxPerSecond": 45,
    "inhaleSeconds": 3,
    "exhaleRings": 3,
    "shelterPads": 2,
    "shelterRadiusPx": 100,
    "warningSeconds": 1.8,
    "cycleSeconds": 14
  }
};

const issuedKnocker = {
  "signature": {
    "id": "last-knocker",
    "behavior": "Knock three times before the door swings through a marked sector; the opposite sector remains open.",
    "counterplay": "Follow the three visible knocks and move behind the hinge; attack during the open-door recovery.",
    "parameters": {
      "knocks": 3,
      "knockSpacingSeconds": 0.65,
      "swingDegrees": 100,
      "swingSeconds": 1.4,
      "warningSeconds": 1.8,
      "recoverySeconds": 3.5,
      "cycleSeconds": 11
    }
  },
  "mechanics": {
    "knocks": 3,
    "knockSpacingSeconds": 0.65,
    "swingDegrees": 100,
    "swingSeconds": 1.4,
    "warningSeconds": 1.8,
    "recoverySeconds": 3.5,
    "cycleSeconds": 11
  }
};

const issuedUncounted = {
  "signature": {
    "id": "uncounted",
    "behavior": "Combine ledger echoes, announced relocations, offset beams and bounded summons after the campaign victory is banked.",
    "counterplay": "Use the persistent echo warnings and wide final ring gap, clear nearby summons and treat the extension as a separate challenge.",
    "parameters": {
      "ledgerEchoInterval": 10,
      "echoMaximum": 4,
      "finalRingGapDegrees": 40
    }
  },
  "mechanics": {
    "ledgerEchoInterval": 10,
    "echoMaximum": 4,
    "finalRingGapDegrees": 40
  }
};

const oldMendingDescription = "Give up two permanent retinue slots. Keep a wounded permanent companion within 190 units and in sight. Mark an enemy with your beacon, then press Action 2 to spend two Focus on the bond. The companion’s next damaging hit on that mark restores up to 20 health.";
const mendingCopyKeys = new Set(["skill.summoner-mending-bond-1.description","pathway.summoner-mending-bond-1.summary"]);
const orderHints = new Set(["ui.retinue.target","ui.retinue.watch","ui.retinue.stitch","ui.retinue.returning","ui.retinue.sever","ui.retinue.full","ui.retinue.space"]);

export function catalogBeforeOrders<T extends Catalog>(catalog: T) {
  return { ...catalog, specializationSkills: catalog.specializationSkills.map(card => card.id === 'summoner-mending-bond-1'
    ? {...card, description:oldMendingDescription} : card) };
}

export function messagesBeforeOrders<T>(messages: Record<string,T>) {
  return Object.fromEntries(Object.entries(messages).filter(([key]) => !orderHints.has(key))
    .map(([key,value]) => [key,mendingCopyKeys.has(key) ? oldMendingDescription : value]));
}

export function catalogBeforeUncounted<T extends Catalog>(current: T) {
  const catalog = catalogBeforeOrders(current);
  return { ...catalog, bosses: catalog.bosses.map(boss => boss.id === 'uncounted' ? { ...boss, ...issuedUncounted } : boss) };
}

export function catalogBeforeKnocker<T extends Catalog>(current: T) {
  const catalog = catalogBeforeUncounted(current);
  return { ...catalog, bosses: catalog.bosses.map(boss => boss.id === 'last-knocker' ? { ...boss, ...issuedKnocker } : boss) };
}

export function catalogBeforeSaint<T extends Catalog>(current: T) {
  const catalog = catalogBeforeKnocker(current);
  return { ...catalog, bosses: catalog.bosses.map(boss => boss.id === 'last-breath-saint' ? { ...boss, ...issuedSaint } : boss) };
}

export function catalogBeforeCity<T extends Catalog>(current: T) {
  const catalog = catalogBeforeSaint(current);
  return { ...catalog, bosses: catalog.bosses.map(boss => boss.id === 'city-eater' ? { ...boss, ...issuedCity } : boss) };
}

export function catalogBeforeWalking<T extends Catalog>(current: T) {
  const catalog = catalogBeforeCity(current);
  return { ...catalog, bosses: catalog.bosses.map(boss => boss.id === 'walking-district' ? { ...boss, ...issuedWalking } : boss) };
}

export function catalogBeforeConductor<T extends Catalog>(current: T) {
  const catalog = catalogBeforeWalking(current);
  return { ...catalog, bosses: catalog.bosses.map(boss => boss.id === 'zero-hour-conductor' ? { ...boss, ...issuedConductor } : boss) };
}

export function catalogBeforeSalt<T extends Catalog>(current: T) {
  const catalog = catalogBeforeConductor(current);
  return { ...catalog, bosses: catalog.bosses.map(boss => boss.id === 'salt-patriarch' ? { ...boss, ...issuedSalt } : boss) };
}

export function catalogBeforeRegent<T extends Catalog>(current: T) {
  const catalog = catalogBeforeSalt(current);
  return { ...catalog, bosses: catalog.bosses.map(boss => boss.id === 'regent' ? { ...boss, ...issuedRegent } : boss) };
}

export function catalogBeforeEngine<T extends Catalog>(current: T) {
  const catalog = catalogBeforeRegent(current);
  return { ...catalog, bosses: catalog.bosses.map(boss => boss.id === 'engine' ? { ...boss, ...issuedEngine } : boss) };
}

export function catalogBeforeProcession<T extends Catalog>(current: T) {
  const catalog = catalogBeforeEngine(current);
  return { ...catalog, bosses: catalog.bosses.map(boss => boss.id === 'crown-procession' ? { ...boss, ...issuedProcession } : boss) };
}

export function catalogBeforeLeech<T extends Catalog>(current: T) {
  const catalog = catalogBeforeProcession(current);
  return { ...catalog, bosses: catalog.bosses.map(boss => boss.id === 'ledger-leech' ? { ...boss, ...issuedLeech } : boss) };
}

export function catalogBeforeAstronomer<T extends Catalog>(current: T) {
  const catalog = catalogBeforeLeech(current);
  return { ...catalog, bosses: catalog.bosses.map(boss => boss.id === 'unlit-astronomer' ? { ...boss, ...issuedAstronomer } : boss) };
}

export function catalogBeforeHeart<T extends Catalog>(current: T) {
  const catalog = catalogBeforeAstronomer(current);
  return { ...catalog, bosses: catalog.bosses.map(boss => boss.id === 'quarantine-heart' ? { ...boss, ...issuedHeart } : boss) };
}

export function catalogBeforeMoths<T extends Catalog>(current: T) {
  const catalog = catalogBeforeHeart(current);
  return { ...catalog, bosses: catalog.bosses.map(boss => boss.id === 'choir-of-moths' ? { ...boss, ...issuedMoths } : boss) };
}

export function catalogBeforeTaxer<T extends Catalog>(current: T) {
  const catalog = catalogBeforeMoths(current);
  return { ...catalog, bosses: catalog.bosses.map(boss => boss.id === 'memory-taxer' ? { ...boss, ...issuedTaxer } : boss) };
}

export function catalogBeforeLeviathan<T extends Catalog>(current: T) {
  const catalog = catalogBeforeTaxer(current);
  return { ...catalog, bosses: catalog.bosses.map(boss => boss.id === 'ossuary-leviathan' ? { ...boss, ...issuedLeviathan } : boss) };
}

export function catalogBeforeComet<T extends Catalog>(current: T) {
  const catalog = catalogBeforeLeviathan(current);
  return { ...catalog, bosses: catalog.bosses.map(boss => boss.id === 'red-comet' ? { ...boss, ...issuedComet } : boss) };
}

export function catalogBeforeCrow<T extends Catalog>(current: T) {
  const catalog = catalogBeforeComet(current);
  return {...catalog,bosses:catalog.bosses.map(boss=>boss.id==='crow-shepherd'?{...boss,...issuedCrow}:boss)};
}

export function catalogBeforeHarp<T extends Catalog>(current: T) {
  const catalog = catalogBeforeCrow(current);
  return {...catalog,bosses:catalog.bosses.map(boss=>boss.id==='wire-harpist'?{...boss,...issuedHarp}:boss)};
}

export function catalogBeforeChalk<T extends Catalog>(current: T) {
  const catalog = catalogBeforeHarp(current);
  return {...catalog,bosses:catalog.bosses.map(boss=>boss.id==='chalk-magistrate'?{...boss,...issuedChalk}:boss)};
}

export function catalogBeforeMirror<T extends Catalog>(current: T) {
  const catalog = catalogBeforeChalk(current);
  return {...catalog,bosses:catalog.bosses.map(boss=>boss.id==='mirror-undertaker'?{...boss,...issuedMirror}:boss)};
}

export function catalogBeforeBoiler<T extends Catalog>(current: T) {
  const catalog = catalogBeforeMirror(current);
  return {...catalog,bosses:catalog.bosses.map(boss=>boss.id==='boiler-tender'?{...boss,...issuedBoiler}:boss)};
}

export function catalogBeforePorcelain<T extends Catalog>(current: T) {
  const catalog = catalogBeforeBoiler(current);
  return {...catalog,bosses:catalog.bosses.map(boss=>boss.id==='porcelain-mourner'?{...boss,...issuedPorcelain}:boss)};
}

export function catalogBeforeFerry<T extends Catalog>(current: T) {
  const catalog = catalogBeforePorcelain(current);
  return {...catalog,bosses:catalog.bosses.map(boss=>boss.id==='bridge-ferryman'?{...boss,...issuedFerry}:boss)};
}

export function catalogBeforeCustodian<T extends Catalog>(current: T) {
  const catalog = catalogBeforeFerry(current);
  return {...catalog,bosses:catalog.bosses.map(boss=>boss.id==='ice-custodian'?{...boss,...issuedCustodian}:boss)};
}

export function catalogBeforeHive<T extends Catalog>(current: T) {
  const catalog = catalogBeforeCustodian(current);
  return {...catalog,bosses:catalog.bosses.map(boss=>boss.id==='spore-beekeeper'?{...boss,...issuedHive}:boss)};
}

export function catalogBeforeNotary<T extends Catalog>(current: T) {
  const catalog = catalogBeforeHive(current);
  return {...catalog,bosses:catalog.bosses.map(boss=>boss.id==='ink-notary'?{...boss,...issuedNotary}:boss)};
}

export function catalogBeforeDigger<T extends Catalog>(current: T) {
  const catalog = catalogBeforeNotary(current);
  return {...catalog,bosses:catalog.bosses.map(boss=>boss.id==='gravedigger'?{...boss,...issuedDigger}:boss)};
}

export function catalogBeforeSeamstress<T extends Catalog>(current: T) {
  const catalog = catalogBeforeDigger(current);
  return {...catalog,bosses:catalog.bosses.map(boss=>boss.id==='wire-seamstress'?{...boss,...issuedSeamstress}:boss)};
}

export function catalogBeforeClock<T extends Catalog>(current: T) {
  const catalog = catalogBeforeSeamstress(current);
  return {...catalog,bosses:catalog.bosses.map(boss=>boss.id==='clockmender'?{...boss,...issuedClock}:boss)};
}

export function catalogBeforeDiver<T extends Catalog>(current: T) {
  const catalog = catalogBeforeClock(current);
  return {...catalog,bosses:catalog.bosses.map(boss=>boss.id==='canal-diver'?{...boss,...issuedDiver}:boss)};
}

export function catalogBeforeForeman<T extends Catalog>(current: T) {
  const catalog = catalogBeforeDiver(current);
  return {...catalog,bosses:catalog.bosses.map(boss=>boss.id==='cinder-foreman'?{...boss,...issuedForeman}:boss)};
}

export function catalogBeforePallbearer<T extends Catalog>(current: T) {
  const catalog = catalogBeforeForeman(current);
  return {...catalog,bosses:catalog.bosses.map(boss=>boss.id==='pallbearer'?{...boss,...issuedPallbearer}:boss)};
}

export function catalogBeforeJudge<T extends Catalog>(current: T) {
  const catalog = catalogBeforePallbearer(current);
  return {...catalog,bosses:catalog.bosses.map(boss=>boss.id==='vesper-judge'?{...boss,...issuedJudge}:boss)};
}

export function catalogBeforeAbbess<T extends Catalog>(current: T) {
  const catalog = catalogBeforeJudge(current);
  return {...catalog,bosses:catalog.bosses.map(boss=>boss.id==='red-abbess'?{...boss,...issuedAbbess}:boss)};
}

export function catalogBeforeChoir<T extends Catalog>(current: T) {
  const catalog = catalogBeforeAbbess(current);
  return {...catalog,bosses:catalog.bosses.map(boss=>boss.id==='choir'?{...boss,...issuedChoir}:boss)};
}

export function catalogBeforeFolded<T extends Catalog>(current: T) {
  const catalog = catalogBeforeChoir(current);
  return {...catalog,bosses:catalog.bosses.map(boss=>boss.id==='folded-man'?{...boss,...issuedFolded}:boss)};
}

export function catalogBeforeGardener<T extends Catalog>(current: T) {
  const catalog = catalogBeforeFolded(current);
  return {...catalog,bosses:catalog.bosses.map(boss=>boss.id==='plague-gardener'?{...boss,...issuedGardener}:boss)};
}

export function catalogBeforeAnatomist<T extends Catalog>(current: T) {
  const catalog = catalogBeforeGardener(current);
  return {...catalog,bosses:catalog.bosses.map(boss=>boss.id==='anatomist'?{...boss,...issuedAnatomist}:boss)};
}

export function catalogBeforeChainColossus<T extends Catalog>(current: T) {
  const catalog = catalogBeforeAnatomist(current);
  return {...catalog,bosses:catalog.bosses.map(boss=>boss.id==='chain-colossus'?{...boss,...issuedChainColossus}:boss)};
}

export function catalogBeforeHourglassWidow<T extends Catalog>(current: T) {
  const catalog = catalogBeforeChainColossus(current);
  return {...catalog,bosses:catalog.bosses.map(boss=>boss.id==='hourglass-widow'?{...boss,...issuedHourglassWidow}:boss)};
}

export function catalogBeforeBellTriplets<T extends Catalog>(current: T) {
  const catalog = catalogBeforeHourglassWidow(current);
  return {...catalog,bosses:catalog.bosses.map(boss=>boss.id==='bell-triplets'?{...boss,...issuedTriplets}:boss)};
}

export function catalogBeforeCloseStitch<T extends Catalog>(current: T) {
  const catalog = catalogBeforeBellTriplets(current);
  return {
    ...catalog,
    specializationSkills: catalog.specializationSkills.map(card => card.id === 'summoner-bond-close-stitch-1'
      ? {...card, description:oldCloseDescription} : card),
  };
}

export function messagesBeforeCloseStitch<T>(messages: Record<string,T>) {
  return Object.fromEntries(Object.entries(messagesBeforeOrders(messages)).map(([key,value]) => [key,closeCopyKeys.has(key) ? oldCloseDescription : value]));
}

export function catalogBeforeBardFanFeint<T extends Catalog>(current: T) {
  const catalog = catalogBeforeCloseStitch(current);
  return {
    ...catalog,
    specializationSkills: catalog.specializationSkills.map(card => card.id === 'bard-false-entrance-1'
      ? {...card, description:"Earn two cadence. Aim at clear floor and press Action 3 to mark a false entrance for a few seconds. Walk away from the call to arm it. One nearby ordinary enemy already pursuing you can follow the mark briefly. It still hits players it reaches."} : card),
  };
}

export function messagesBeforeBardFanFeint<T>(messages: Record<string,T>) {
  return Object.fromEntries(Object.entries(messagesBeforeCloseStitch(messages)).filter(([key]) => !newBardKeys.has(key))
    .map(([key,value]) => [key,oldBardCopy[key] ?? value]));
}

export function catalogBeforeFreePlayBalance<T extends Catalog>(current: T) {
  const catalog = catalogBeforeBardFanFeint(current);
  return {
    ...catalog,
    mutations: catalog.mutations.map(card => card.id === 'iron-rain'
      ? {...card, description:oldRainDescription, modifiers:{...card.modifiers, damage:.7}} : card),
    specializationSkills: catalog.specializationSkills.map(card => card.id === 'alchemist-short-wick-1'
      ? {...card, description:oldWickDescription} : card),
  };
}

export function messagesBeforeFreePlayBalance<T>(messages: Record<string,T>) {
  return Object.fromEntries(Object.entries(messagesBeforeBardFanFeint(messages)).filter(([key]) => key !== 'ui.ironRain.coverage')
    .map(([key,value]) => [key,oldWickKeys.has(key) ? oldWickDescription : value]));
}
