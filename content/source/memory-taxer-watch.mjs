export function applyMemoryTaxerWatch(catalog) {
  const boss = catalog.bosses.find(row => row.id === 'memory-taxer');
  if (!boss) throw new Error('The issued Memory Taxer encounter is missing.');
  boss.signature.behavior = 'The Taxer walks to clear ground and presses an ink strip through two of three numbered portraits. The portrait order stays visible and the requested place in the order rotates. Later phases turn the next strip. Brutal adds a Recount. Crazed adds a separately warned Blank Frame.';
  boss.signature.counterplay = 'Step outside the ink or toward the separate marked exit. Stand fully inside the requested portrait when the frame strikes to increase team damage for a short time. Consecutive correct answers in one cycle increase the bonus. Step outside the Blank Frame when it is marked.';
  boss.signature.parameters = {
    portraits: 3,
    walkingSpeedPxPerSecond: 160,
    entryReadSeconds: .85,
    entryAnswerSeconds: 2.15,
    followUpReadSeconds: .63,
    followUpAnswerSeconds: 1.95,
    blankWarningSeconds: 1.65,
    openingSeconds: 2.75,
    openingDamageMultiplier: 1.38,
    secondMatchDamageMultiplier: 1.52,
    thirdMatchDamageMultiplier: 1.62,
    entryDamageHP: 18,
    recountDamageHP: 21,
    blankDamageHP: 23,
    phaseDamageIncreaseHP: 1.5,
    genericPressure: false,
    genericProjectileEchoes: false,
  };
  boss.mechanics = { ...boss.signature.parameters };
}
