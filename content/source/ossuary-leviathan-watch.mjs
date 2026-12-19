export function applyOssuaryLeviathanWatch(catalog) {
  const boss = catalog.bosses.find(row => row.id === 'ossuary-leviathan');
  if (!boss) throw new Error('The issued Ossuary Leviathan encounter is missing.');
  boss.signature.behavior = 'The long spine follows a terrain-clear circuit. Three numbered moving ribs open in a different order as the fight advances. Each open rib warns a fixed strike. Brutal adds a separate follow-up tied to the last rib. Crazed keeps an independent tail strike.';
  boss.signature.counterplay = 'Stay outside the spine and use the brackets to evade a marked strike. Break the highlighted rib to cancel its strike. Break two ribs in one pass to open the casket to the whole team.';
  boss.signature.parameters = {
    ribs: 3,
    weakPointRadiusPx: 28,
    weakPointDamageMultiplier: 1.5,
    soloRibHealthHP: 52,
    spineRadiusPx: 31,
    spineLengthPx: 192,
    walkingSpeedPxPerSecond: 73,
    finalPhaseSpeedPxPerSecond: 103,
    initialExposureSeconds: 2.95,
    lastExposureSeconds: 2.4,
    warningSeconds: 1.6,
    followUpWarningSeconds: 1.45,
    strokeLiveSeconds: .44,
    ribsToOpenCasket: 2,
    casketOpeningSeconds: 3.1,
    bodyDamageMultiplier: .72,
    casketDamageMultiplier: 1.5,
    advancedCasketDamageMultiplier: 1.65,
    bodyContactDamageHP: 17,
    strokeDamageHP: 18,
    tailStrikeDamageHP: 23,
    genericPressure: false,
    genericProjectileEchoes: false,
  };
  boss.mechanics = { ...boss.signature.parameters };
}
