export function applySaltPatriarchWatch(catalog) {
  const boss = catalog.bosses.find((row) => row.id === 'salt-patriarch');
  if (!boss) throw new Error('Missing Salt Patriarch');
  boss.signature.behavior =
    'Two salt walls close in over three steps. Each step has its own warning and two wide gates. The Patriarch reforms at a diamond and follows the dotted path. Crystal lines lock onto a survivor between steps. Brutal and Crazed can aim a second time.';
  boss.signature.counterplay =
    'Hold Interact and walk across both stripes of either gate in either direction. This breaks the walls, delays the next step by two seconds and lets everyone deal 1.8× damage for 3.4 seconds. You can also slip through without breaking the walls. Move off the crystal lines before the dial empties.';
  boss.signature.parameters = {
    steps: 3,
    gateCount: 2,
    gateWidthPx: 200,
    stepWarningSeconds: 1.6,
    boundaryWidthPx: 25,
    holdSeconds: 2,
    cycleSeconds: 12,
    activeSeconds: 1,
    padWidthPx: 156,
    crossingPx: 44,
    crystalWarningSeconds: 1.2,
    crystalRecoverySeconds: 0.2,
    exposureSeconds: 3.4,
    exposedDamage: 1.8,
    genericPressure: false,
    genericProjectileEchoes: false,
  };
  boss.mechanics = { ...boss.signature.parameters };
}
