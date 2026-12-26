export function applyClockmenderWatch(catalog) {
  const boss = catalog.bosses.find(row => row.id === 'clockmender');
  if (!boss) throw Error('The issued Clockmender encounter is missing.');
  boss.signature.behavior = 'Clockmender walks to a clear position and warns a ring of clipped rays with a traversable gap. The actual projectiles stop for two seconds and restart with their original velocities after three ticks. Later Crazed can reply with a new gap.';
  boss.signature.counterplay = 'Pass through the marked gap while the ring is still. Stay across until the restart to open a team recovery after the shots finish.';
  boss.signature.parameters = {
    minimumTravelTicks: 21, maximumTravelTicks: 40, stationarySeconds: 2, restartWarningSeconds: 1.2,
    warningSeconds: 1.45, replyWarningSeconds: 1.23, baseProjectileSpeed: 132, advancedProjectileSpeed: 149, replyProjectileSpeed: 140,
    gateHalfAngle: .27, openingSeconds: 2.9, openingDamageMultiplier: 1.4, advancedOpeningMultiplier: 1.52,
    genericPressure: false, genericProjectileEchoes: false,
  };
  boss.mechanics = { ...boss.signature.parameters };
}
