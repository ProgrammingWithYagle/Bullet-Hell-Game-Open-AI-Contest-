export function applyCityEaterWatch(catalog) {
  const boss = catalog.bosses.find((row) => row.id === 'city-eater');
  if (!boss) throw new Error('Missing City Eater');
  boss.signature.behavior =
    'The jaw takes an impression of each survivor and bites on both sides of a broad street. Tongues reach from the walls. Later jaws close across the street. Brutal can aim both tongues together. A missed Crazed tongue folds back on either side of its old line.';
  boss.signature.counterplay =
    'Take the street or cross your dotted ring to raise an arch. Return under any raised arch before the bite to catch a tooth. Draw a tongue through the tooth until the check locks. The wall breaks and the whole team gets six seconds at 1.5× damage. Destroy a wall yourself for four seconds. Dodge solid bands and leave the closing jaws.';
  boss.signature.parameters = {
    biteLanes: 2,
    escapeWidthPx: 240,
    biteWarningSeconds: 2.8,
    recoverySeconds: 4,
    temporaryWalls: 2,
    wallHealthHP: 120,
    cycleSeconds: 13,
    archHalfSize: 48,
    raiseDistancePx: 96,
    trapBeyondPx: 60,
    tongueWidthPx: 58,
    returnWidthPx: 72,
    returnGapPx: 96,
    tongueAimSeconds: 1.2,
    tongueWarningSeconds: 1.5,
    biteDamage: 22,
    tongueDamage: 19,
    crushDamage: 18,
    openingMultiplier: 1.5,
    coreTransfer: 1.5,
    trappedRecoverySeconds: 6,
    sharedArches: true,
    wallBreakCancelsTongue: true,
    genericPressure: false,
    genericProjectileEchoes: false,
  };
  boss.mechanics = { ...boss.signature.parameters };
}
