export function applyVesperJudgeWatch(catalog) {
  const boss = catalog.bosses.find(row => row.id === 'vesper-judge');
  if (!boss) throw Error('The issued Vesper Judge encounter is missing.');

  boss.signature.behavior = 'The Judge walks to a new position and locks the marked side of a floor verdict with a reachable crossing. Later phases turn the boundary and warn additional verdicts one at a time. Brutal opens with a side verdict and Crazed starts on an angle.';
  boss.signature.counterplay = 'Leave the marked floor before the strike. Cross the arrowed path from the marked side during the warning and stay across until the strike to earn a team reprieve after the sequence.';
  boss.signature.parameters = {
    verdictDepthPx: 176, verdictLengthPx: 476, warningSeconds: 1.8, followupWarningSeconds: 1.5,
    strikeSeconds: .46, openingSeconds: 2.8, openingDamageMultiplier: 1.4, advancedOpeningDamageMultiplier: 1.52,
    minimumCycleSeconds: 6.5, genericPressure: false, genericProjectileEchoes: false,
  };
  boss.mechanics = { ...boss.signature.parameters };
}
