export function applyCinderForemanWatch(catalog) {
  const boss = catalog.bosses.find(row => row.id === 'cinder-foreman');
  if (!boss) throw Error('The issued Cinder Foreman encounter is missing.');
  boss.signature.behavior = 'The Foreman walks to a new position and lays out three separate plates on clear floor. A survivor entering a new plate before the gauges lock makes it cold. The other two warn and pulse on their form’s schedule.';
  boss.signature.counterplay = 'Choose the cold refuge or dodge the warm plates. When the neutral valve opens with the first release, hold Interact within its ring to cut the remaining pulses and expose the Foreman for the team.';
  boss.signature.parameters = {
    zones: 3, ventRadiusPx: 98, minimumVentRadiusPx: 60, valveRadiusPx: 31, coolHoldSeconds: 1.2,
    warningSeconds: 2.22, advancedWarningSeconds: 2.03, gaugesLockTicksBeforeRelease: 9, pulseSeconds: .78,
    minimumCycleSeconds: 6.9, openingSeconds: 2.65, openingMultiplier: 1.38, advancedOpeningMultiplier: 1.49,
    genericPressure: false, genericProjectileEchoes: false,
  };
  boss.mechanics = { ...boss.signature.parameters };
}
