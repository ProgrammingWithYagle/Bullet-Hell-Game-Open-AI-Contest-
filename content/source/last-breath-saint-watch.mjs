export function applySaintWatch(catalog) {
  const boss = catalog.bosses.find((row) => row.id === 'last-breath-saint');
  if (!boss) throw new Error('Missing Saint of the Last Breath');
  boss.signature.behavior =
    'The iron mask draws survivors toward it, then releases three waves with a gap. Later the Saint recalls the middle wave and demands a second breath. Brutal starts with that gasp, then swings the gaps and suspends returning beads. Crazed recalls the outer waves and snatches a sail after two catches from different waves.';
  boss.signature.counterplay =
    'Walk to fill your air gauge or enter a spool circle. Pull the cloth out to the hoop to catch beads. Keep the sail as cover or send it to the mask with Interact. A send during the second gasp gives everyone air. Attack through the opening or walk a quarter turn between the brass rims to vent the mask and clear loose beads.';
  boss.signature.parameters = {
    pullSpeedPxPerSecond: 45,
    inhaleSeconds: 3,
    exhaleRings: 3,
    shelterPads: 2,
    shelterRadiusPx: 100,
    warningSeconds: 1.8,
    cycleSeconds: 14,
    shelterRadiiPx: [100, 88, 72, 56],
    walkPx: 120,
    gaspWalkPx: 96,
    drawPx: 144,
    sailHalfWidthPx: 24,
    waveGapTurns: 0.23,
    waveIntervalSeconds: 1.2,
    beadsPerWave: [16, 40, 120],
    beadSpeedPxPerSecond: 90,
    beadDamage: 13,
    missedBreathDamage: 20,
    turnSeconds: 3.2,
    holdSeconds: 0.4,
    secondGaspSeconds: [8, 10.8],
    returnFlightSeconds: 1,
    openingSeconds: 3,
    bonusSecondsPerWave: 1,
    openingMultiplier: 1.6,
    valveRadiiPx: [62, 140],
    valveTurns: 0.25,
    ventFractionPerWave: 0.006,
    crazedSendWaves: 2,
    teamVentsPerBreath: 1,
    genericPressure: false,
    genericProjectileEchoes: false,
  };
  boss.mechanics = { ...boss.signature.parameters };
}
