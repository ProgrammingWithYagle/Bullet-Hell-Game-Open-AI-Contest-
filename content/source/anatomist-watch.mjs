export function applyAnatomistWatch(catalog) {
  const boss = catalog.bosses.find(row => row.id === 'anatomist');
  if (!boss) throw Error('The issued Anatomist encounter is missing.');

  boss.signature.behavior = 'The Anatomist walks sideways while chalk circles follow up to two separated targets. At the cross, a circle fixes to legal floor and shows an exit. Later phases cut across a prior mark. Brutal adds a second tracking circle and Crazed adds earlier crosscuts. Between sequences, a short fan follows its own warning and stops at cover.';
  boss.signature.counterplay = 'Place your circle away from allies, follow the arrow out after it locks, and stay outside. Narrow bands cut across old marks. Side-step each one. A clean escape through the sequence exposes the Anatomist for the team.';
  boss.signature.parameters = {
    ...boss.signature.parameters,
    warningSeconds: 1.8,
    ruledWarningSeconds: 1.4,
    ruledDamageHP: 14,
    activeSeconds: .23,
    retreatPastBodyPx: 19,
    exposureSeconds: 2.8,
    exposureDamageMultiplier: 1.35,
    advancedExposureDamageMultiplier: 1.55,
    minimumCycleSeconds: 6.6,
    secondaryFanWarningSeconds: 1.2,
    secondaryFanMaximumRangePx: 390,
    genericPressure: false,
    genericProjectileEchoes: false,
  };
  delete boss.signature.parameters.cycleSeconds;
  boss.mechanics = { ...boss.signature.parameters };
}
