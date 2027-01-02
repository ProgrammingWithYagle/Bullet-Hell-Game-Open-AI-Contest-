export function applyGravediggerWatch(catalog) {
  const boss = catalog.bosses.find(row => row.id === 'gravedigger');
  if (!boss) throw Error('The issued Gravedigger encounter is missing.');
  boss.signature.behavior = 'Gravedigger walks to clear ground and raises a moving earth ridge. It stops part of the warned dust fan before pausing at the outlined collapse site. In later advanced phases an intact collapse can lead to a second ridge.';
  boss.signature.counterplay = 'Shelter behind the moving ridge, then step off the marked floor. Shoot the earth to lose the cover, cancel the collapse and expose Gravedigger for the whole team.';
  boss.signature.parameters = {
    ridgeWidthsPx: [220, 192, 158, 126], ridgeDepthPx: 55, ridgeHealthHP: 150, advancedRidgeHealthHP: 174,
    ridgeSpeedPxPerSecond: 74, advancedRidgeSpeedPxPerSecond: 91, warningSeconds: 1.55, replyWarningSeconds: 1.32,
    dustDelaySeconds: .62, dustSpeed: 278, advancedDustSpeed: 306, collapseWarningSeconds: 1.5, pitSeconds: 3,
    openingSeconds: 2.8, openingDamageMultiplier: 1.39, advancedOpeningMultiplier: 1.49,
    genericPressure: false, genericProjectileEchoes: false,
  };
  boss.mechanics = { ...boss.signature.parameters };
}
