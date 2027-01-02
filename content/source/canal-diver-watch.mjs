export function applyCanalDiverWatch(catalog) {
  const boss = catalog.bosses.find(row => row.id === 'canal-diver');
  if (!boss) throw Error('The issued Canal Diver encounter is missing.');
  boss.signature.behavior = 'The Diver approaches on foot when out of range, then travels under a traced wake to one real pool. It remains protected while submerged. Later advanced phases return through a second pool before the recovery.';
  boss.signature.counterplay = 'Read the marked rise and step outside the wash to use the normal recovery. Shoot the real float while it is visible to cut the wash, cancel a planned return and extend the team opening.';
  boss.signature.parameters = {
    puddles: 3, puddleRadiusPx: 74, minimumPuddleRadiusPx: 58, decoyRadiusPx: 47, floatRadiusPx: 18,
    floatHealth: 52, advancedFloatHealth: 70, diveWarningSeconds: .69, resurfaceWarningSeconds: 1.9,
    returnWarningSeconds: 1.64, swimSpeed: 205, advancedSwimSpeed: 238, washSeconds: .29, recoverySeconds: 4.0,
    cutRecoverySeconds: 4.45, recoveryDamageMultiplier: 1.13, cutDamageMultiplier: 1.36, advancedCutMultiplier: 1.49,
    genericPressure: false, genericProjectileEchoes: false,
  };
  boss.mechanics = { ...boss.signature.parameters };
}
