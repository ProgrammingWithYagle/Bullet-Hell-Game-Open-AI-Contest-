export function applyKnockerWatch(catalog) {
  const boss = catalog.bosses.find((row) => row.id === 'last-knocker');
  if (!boss) throw new Error('Missing The Last Knocker');
  boss.signature.behavior =
    'The first knock marks a doorway. The third locks it. The Knocker steps through and swings the door. Later a spring pulls it shut and sliding bolts cross the floor. Brutal starts with the spring and ends with two returning bolts. In Crazed the wedge slot opens on knock two.';
  boss.signature.counterplay =
    'Stand at the rear bar as the door stops to break the spring and hurt the Knocker. Sidestep bolts even after a brace. Or tap Interact between the arcs before the third knock. Run along the stopped door to the ring to slam it. A wider swing hits harder. The next door is chained. Stop it early and pull the ring back to the hinge. One survivor can set the wedge and another can run.';
  boss.signature.parameters = {
    knocks: 3,
    knockSpacingSeconds: 0.65,
    knockSpacingTicks: 20,
    swingDegrees: 100,
    passageDegrees: [58, 46, 32],
    leafDegrees: 12,
    swingSeconds: 1.4,
    warningSeconds: 1.8,
    recoverySeconds: 3.5,
    cycleSeconds: 9.5,
    doorLengthsPx: [264, 224, 186, 154, 176, 144, 150, 126],
    swingDamage: 22,
    wedgeMinPx: 78,
    wedgeMaxFraction: 0.8,
    braceRadiusPx: 35,
    braceFraction: 0.022,
    bracedWedgeFraction: 0.014,
    ringInsetPx: 9,
    chainEndPx: 74,
    runHalfWidthPx: 34,
    slamSecondsAfterFullSwing: 1.8,
    slamBaseFraction: 0.012,
    slamForceFraction: 0.034,
    slamBonusSeconds: 1,
    closerSeconds: 1.2,
    boltTravelSeconds: 1.2,
    boltRadiusPx: 17,
    boltDamage: 16,
    normalBolts: [0, 0, 1],
    brutalBolts: [0, 1, 2, 2],
    crazedBolts: [1, 2, 2, 2],
    recoveryMultiplier: 1.5,
    wedgeMultiplier: 1.75,
    slamMultiplier: 2.25,
    genericPressure: false,
    genericProjectileEchoes: false,
  };
  boss.mechanics = { ...boss.signature.parameters };
}
