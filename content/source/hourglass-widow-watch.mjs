export function applyHourglassWidowWatch(catalog) {
  const boss=catalog.bosses.find(row=>row.id==='hourglass-widow');
  if (!boss) throw new Error('The issued Hourglass Widow encounter is missing.');

  boss.signature.behavior = 'The Widow records a warned fan and replays the same physical trajectories from their original position. Later she can walk away while the replay stays fixed. Brutal adds a separate fan from her new position in the later phases. Crazed can add it from the first phase. Walls shorten every displayed trajectory, and purple pressure starts between the fan sequences.';
  boss.signature.counterplay = 'Read the solid first fan and dashed replay. The dotted third fan has its own warning after the replay. Use real cover or a clear flank. A double chevron marks the Widow’s recovery after the last fan, when she takes extra damage.';
  boss.signature.parameters = {
    ...boss.signature.parameters,
    laterFanBullets:13,
    thirdFanDelaySeconds:2,
    thirdFanWarningSeconds:1.35,
    guideRangePx:660,
    recoverySeconds:3.2,
    recoveryDamageMultiplier:1.35,
    advancedRecoveryDamageMultiplier:1.65,
    genericProjectileEchoes:false,
  };
  boss.mechanics = {...boss.signature.parameters};
}
