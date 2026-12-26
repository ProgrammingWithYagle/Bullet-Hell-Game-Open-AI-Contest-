export function applyQuarantineHeartWatch(catalog) {
  const boss = catalog.bosses.find(row => row.id === 'quarantine-heart');
  if (!boss) throw new Error('Missing Quarantine Heart');
  boss.signature.behavior = 'The Heart drifts as a pump locks four jets onto the floor. Later, untouched wheels burst, then burst in alternating pairs. Brutal sends pressure from each unturned wheel back to the hub. Crazed adds a final blast.';
  boss.signature.counterplay = 'Step between jets or hold Interact on a wheel for 1.5 seconds to reverse its jet and expose the Heart for four seconds. Match the dots. Turn another wheel for extra team damage. Follow the final arrow out of the blast.';
  boss.signature.parameters = {
    hoses: 4, warningSeconds: 1.6, streamSeconds: 2, valveHoldSeconds: 1.5, reverseDamageHP: 120,
    coreOpeningSeconds: 4, openingMultiplier: 1.5, linkedMultiplier: 1.75, cycleSeconds: 10,
    streamDamage: 14, washDamage: 13, returnDamage: 15, ruptureDamage: 17,
    washWarningSeconds: 2, returnWarningSeconds: 1.7, ruptureWarningSeconds: 1.8,
    streamWidthPx: 28, recoilWidthPx: 20, valveRadiusPx: 23, compactRadiusPx: 18, washRadiusPx: 32,
    genericPressure: false, genericProjectileEchoes: false,
  };
  boss.mechanics = { ...boss.signature.parameters };
}
