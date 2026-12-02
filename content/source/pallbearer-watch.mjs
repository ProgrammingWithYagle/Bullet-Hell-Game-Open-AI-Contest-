export function applyPallbearerWatch(catalog) {
  const boss = catalog.bosses.find(row => row.id === 'pallbearer');
  if (!boss) throw Error('The issued Pallbearer encounter is missing.');
  boss.signature.behavior = 'The Pallbearer marches behind one breakable coffin, commits to marked charges on clear floor, and warns separate short fans. The intact coffin blocks rays that hit it. Crazed follows a later charge with a fresh charge warning.';
  boss.signature.counterplay = 'Break the coffin to remove its front protection or keep it as cover from the fan. Step sideways from a marked charge before it starts and avoid the impact to earn a longer team opening.';
  boss.signature.parameters = {
    movingCoverHealth: 180, movingCoverSpeed: 75, coffinFrontResistance: .5, coffinDepthPx: 38, coffinSpanPx: 92,
    chargeWarningSeconds: 1.62, advancedChargeWarningSeconds: 1.46, fanWarningSeconds: 1.26, fanRangePx: 416,
    recoverySeconds: 1.55, earnedRecoverySeconds: 2.38, recoveryDamageMultiplier: 1.14,
    earnedDamageMultiplier: 1.34, advancedEarnedDamageMultiplier: 1.43, genericPressure: false, genericProjectileEchoes: false,
  };
  boss.mechanics = { ...boss.signature.parameters };
}
