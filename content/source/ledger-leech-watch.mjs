export function applyLedgerLeechWatch(catalog) {
  const boss = catalog.bosses.find(row => row.id === 'ledger-leech');
  if (!boss) throw new Error('Missing Ledger Leech');
  boss.signature.behavior = 'Up to two survivors receive a paper seal. After 1.4 seconds it slows movement by 20% for four seconds and marks the ground for a strike. Rows of stamps change order in later phases. Brutal repeats the first stamp. Crazed targets a new row.';
  boss.signature.counterplay = 'Stand fully inside either circle as the seal attaches or walk in before it expires. The shield clears your seal and boosts team damage. The gold arrow hits the boss and gives a stronger boost, then a stamp lands on the circle. Leave the crosses before impact. A seal never takes coins.';
  boss.signature.parameters = {
    sealsMaximum: 2, slowFraction: .2, sealSeconds: 4, cleansingCircles: 2,
    cleanseRadiusPx: 56, smallestRadiusPx: 14, warningSeconds: 1.4, cycleSeconds: 9, phaseReductionSeconds: .36,
    stampWarningSeconds: 1.45, goldWarningSeconds: 1.65, rowWarningSeconds: 1.36, rowIntervalSeconds: .28,
    openingSeconds: 4.5, shieldMultiplier: 1.45, goldMultiplier: 1.75, goldDamage: 145,
    stampDamage: 19, rowDamage: 14, advancedDamageBonus: 3, genericPressure: false, genericProjectileEchoes: false,
  };
  boss.mechanics = { ...boss.signature.parameters };
}
