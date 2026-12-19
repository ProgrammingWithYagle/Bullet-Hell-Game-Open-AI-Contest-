export function applyRedAbbessWatch(catalog) {
  const boss = catalog.bosses.find(row => row.id === 'red-abbess');
  if (!boss) throw Error('The issued Red Abbess encounter is missing.');

  boss.signature.behavior = 'The Abbess walks to the actual wave origin. Two sanctuaries seek open floor, move during the warning and then settle. The wave stops at cover or lava. Later phases change direction and link warned waves. Brutal leads inward and Crazed leads outward.';
  boss.signature.counterplay = 'Use the single circle for shelter. Give up attacks briefly and use Interact inside the settled double circle to complete a vigil. A surviving attendant earns a shared damage opening after the last wave.';
  boss.signature.parameters = {
    sanctuaries: 2, mercyRadiusPx: 52, vigilRadiusPx: 43, waveWidthPx: 24,
    warningSeconds: 1.8, replyWarningSeconds: 1.5, waveSeconds: 2.8, advancedWaveSeconds: 2.45,
    vigilSeconds: .9, advancedVigilSeconds: 1.1, openingSeconds: 3.1,
    openingDamageMultiplier: 1.4, advancedOpeningDamageMultiplier: 1.51,
    minimumCycleSeconds: 7.1, genericPressure: false, genericProjectileEchoes: false,
  };
  boss.mechanics = { ...boss.signature.parameters };
}
