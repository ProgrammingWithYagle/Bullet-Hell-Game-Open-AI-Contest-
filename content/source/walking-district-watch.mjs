export function applyWalkingDistrictWatch(catalog) {
  const boss = catalog.bosses.find((row) => row.id === 'walking-district');
  if (!boss) throw new Error('Missing Walking District');
  boss.signature.behavior =
    'Two buildings rise from outlined foundations and move along the arrows. The District marches beside a bell. Crossed streets strike as their borders fill. A roof, twin windows or a bell marks the source. Later phases add intersections.';
  boss.signature.counterplay =
    'Leave the foundations and step off every marked arm. Break a building to cancel its pending strikes, or go around it. Six seconds in, the bell opens for four seconds at 1.5× damage. Each building destroyed adds 0.8 seconds and raises the multiplier by 0.5 for everyone. Bell strikes still land.';
  boss.signature.parameters = {
    blocks: 2,
    blockWidthPx: 150,
    blockHeightPx: 130,
    blockSpeedPxPerSecond: 55,
    outerBypassWidthPx: 200,
    weakPointSeconds: 4,
    warningSeconds: 1.8,
    cycleSeconds: 13,
    arrivalSeconds: 0.8,
    openAfterSeconds: 6,
    bellRadiusPx: 34,
    baseMultiplier: 1.5,
    bonusPerBuilding: 0.5,
    extraSecondsPerBuilding: 0.8,
    armoredDamageMultiplier: 0.6,
    streetDamage: 15,
    breakCancelsSource: true,
    genericPressure: false,
    genericProjectileEchoes: false,
  };
  boss.mechanics = { ...boss.signature.parameters };
}
