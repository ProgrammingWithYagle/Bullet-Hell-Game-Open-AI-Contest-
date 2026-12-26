export function applyZeroHourConductorWatch(catalog) {
  const boss = catalog.bosses.find((row) => row.id === 'zero-hour-conductor');
  if (!boss) throw new Error('Missing Zero-Hour Conductor');
  boss.signature.behavior =
    'The Conductor points to a podium beside four lanes. On each beat, only the three crossed lanes strike. A ring marks the scoring spot in the open lane. The next ring moves one lane at a time. Advanced forms also shift the ring along its lane.';
  boss.signature.counterplay =
    'Stand in the ring as its rim fills, then follow the arrow. Anyone can score the beat. Three team marks cancel the spotlights and give everyone 1.9× damage for 3.6 seconds. Four add 1.2 seconds. Below three, dodge one freshly aimed spotlight per miss. Sound is optional.';
  boss.signature.parameters = {
    beats: 4,
    beatSeconds: 0.9,
    lanes: 4,
    safeLanes: 1,
    warningSeconds: 1.8,
    cycleSeconds: 11,
    laneWidthPx: 76,
    ringRadiusPx: 23,
    requiredMarks: 3,
    exposedDamage: 1.9,
    exposureSeconds: 3.6,
    perfectBonusSeconds: 1.2,
    spotlightWarningSeconds: 1.2,
    spotlightPeriodSeconds: 1.5,
    extendWarningForApproach: true,
    genericPressure: false,
    genericProjectileEchoes: false,
  };
  boss.mechanics = { ...boss.signature.parameters };
}
