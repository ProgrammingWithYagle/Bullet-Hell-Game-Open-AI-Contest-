export function applyInkNotaryWatch(catalog) {
  const boss = catalog.bosses.find(row => row.id === 'ink-notary');
  if (!boss) throw Error('The issued Ink Notary encounter is missing.');
  boss.signature.behavior = 'Ink Notary walks and draws a floor-checked spiral with one marked exit. Its ink sets together and a delayed blot fills the area behind the seal. Later advanced phases can shift the opening in a new drawing.';
  boss.signature.counterplay = 'Leave by the marked mouth while the ink is wet. To earn a team opening, wait in the seal until it fills, carry it through the mouth without touching the ink and stay outside until the drawing fades.';
  boss.signature.parameters = {
    strokeWidthPx: 26, openingDegrees: 65, drawSeconds: 1.6, warningSeconds: .95, activeSeconds: 2.95,
    sealHoldSeconds: .52, blotDelaySeconds: 1.24, sealRadiusPx: 35, openingSeconds: 2.9,
    openingDamageMultiplier: 1.38, advancedOpeningMultiplier: 1.52, genericPressure: false, genericProjectileEchoes: false,
  };
  boss.mechanics = { ...boss.signature.parameters };
}
