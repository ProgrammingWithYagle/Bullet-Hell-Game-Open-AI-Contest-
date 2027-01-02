export function applyUnlitAstronomerWatch(catalog) {
  const boss = catalog.bosses.find(row => row.id === 'unlit-astronomer');
  if (!boss) throw new Error('Missing Unlit Astronomer');
  boss.signature.behavior = 'The Astronomer charts two solid stars around a moving hollow ring. Later, missed charts can run in reverse and eclipses darken all three disks. Brutal adds a second chart. Crazed ends with a separate eclipse.';
  boss.signature.counterplay = 'Step into the hollow ring before it moves. Follow it for one second to put out both stars and boost team damage for five seconds. Complete the second chart for a stronger opening. During an eclipse, follow the dashed arrow clear of all three disks.';
  boss.signature.parameters = {
    hazardOrbits: 2, orbitRadiusPx: [180, 300], safeOrbitRadiusPx: 240, orbitSpeedDegreesPerSecond: 22,
    starRadiusPx: 22, guideRadiusPx: 31, narrowestStarRadiusPx: 10, narrowestGuideRadiusPx: 17,
    warningSeconds: 1.7, returnWarningSeconds: 2.4, eclipseWarningSeconds: 2, shadowSeconds: .45,
    observationTicks: 30, openingSeconds: 5, teamMultiplier: 1.55, doubleMultiplier: 1.85,
    starDamage: 17, eclipseDamage: 21, phaseDamage: 1.5, pauseSeconds: .5, restSeconds: 1.1,
    genericPressure: false, genericProjectileEchoes: false,
  };
  boss.mechanics = { ...boss.signature.parameters };
}
