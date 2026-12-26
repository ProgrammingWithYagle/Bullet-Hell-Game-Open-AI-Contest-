export function applyRedCometWatch(catalog) {
  const boss = catalog.bosses.find(row => row.id === 'red-comet');
  if (!boss) throw new Error('The issued Red Comet encounter is missing.');
  boss.signature.behavior = 'Run along three numbered, terrain-clear legs. The body lays a hot trail as it moves. Later phases turn differently and recover between legs sooner. Brutal adds a separately warned return, and Crazed adds a final reserve dash.';
  boss.signature.counterplay = 'Move to the marked refuge. Once the first trail cools, hold Interact at the dispatch ring to briefly expose Red Comet to the team. This cancels the first advanced return. Crazed keeps its marked reserve dash.';
  boss.signature.parameters = {
    waypoints: 3,
    approachSpeedPxPerSecond: 208,
    dashSpeedPxPerSecond: 354,
    dashSpeedPerPhasePxPerSecond: 18,
    dashWidthPx: 116,
    trailWidthPx: 30,
    trailSeconds: 2.15,
    waypointWarningSeconds: 1.5,
    laterWarningSeconds: 1.35,
    returnWarningSeconds: 1.35,
    reserveWarningSeconds: 1.6,
    dispatchRadiusPx: 23,
    dispatchSeconds: 2.5,
    dispatchHoldSeconds: .5,
    openingSeconds: 2.9,
    openingDamageMultiplier: 1.42,
    advancedOpeningMultiplier: 1.55,
    genericPressure: false,
    genericProjectileEchoes: false,
  };
  boss.mechanics = { ...boss.signature.parameters };
}
