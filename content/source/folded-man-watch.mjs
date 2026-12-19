export function applyFoldedManWatch(catalog) {
  const boss = catalog.bosses.find(row => row.id === 'folded-man');
  if (!boss) throw Error('The issued Folded Man encounter is missing.');

  boss.signature.behavior = 'The Folded Man walks to a new position and draws the real incoming and reflected paths of its volley. Later phases move the seam to a different angle and send linked volleys. Brutal extends the sequence. Crazed includes a return volley from the opening phase. Tight floors can use a clipped straight volley with a marked sidestep.';
  boss.signature.counterplay = 'Leave the solid and dashed lanes. Stand in the refuge behind the seam as the shots pass to earn a brief team damage opening at the end of the sequence. Each shot can rebound once, and cover or a blocker can stop it early.';
  boss.signature.parameters = {
    warningSeconds: 1.7, followupWarningSeconds: 1.4, maximumReflectionsPerBullet: 1,
    standingRefugeRadiusPx: 27, refugeHoldSeconds: .4,
    openingSeconds: 2.7, openingDamageMultiplier: 1.35, advancedOpeningDamageMultiplier: 1.53,
    minimumCycleSeconds: 6.8, genericPressure: false, genericProjectileEchoes: false,
  };
  boss.mechanics = { ...boss.signature.parameters };
}
