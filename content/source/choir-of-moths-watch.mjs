export function applyChoirOfMothsWatch(catalog) {
  const boss = catalog.bosses.find(row => row.id === 'choir-of-moths');
  if (!boss) throw new Error('Missing Choir of Moths');
  boss.signature.behavior = 'The Choir glides while three curved ribbons sweep the arena. The middle ribbon parts. Later waves turn across the first. Brutal reverses the outer streams in a fresh pass. Crazed closes with a continuous ribbon.';
  boss.signature.counterplay = 'Wait in either circle. Cross through the gap to the other circle when arrows appear to expose the Choir to team damage. Successive crossings in a phrase increase the bonus. Stay put for the sealed wave.';
  boss.signature.parameters = {
    ribbons: 3,
    mothsPerRibbon: 6,
    ribbonSpeedPxPerSecond: 130,
    gapWidthPx: 180,
    warningSeconds: 1.5,
    followUpWarningSeconds: 1.7,
    crossingStartTicks: 34,
    crossingEndTicks: 60,
    openingSeconds: 3.4,
    firstCrossingMultiplier: 1.45,
    secondCrossingMultiplier: 1.58,
    thirdCrossingMultiplier: 1.7,
    flightDamageHP: 16,
    sealedDamageHP: 20,
    phaseDamageIncreaseHP: 1.5,
    genericPressure: false,
    genericProjectileEchoes: false,
  };
  boss.mechanics = { ...boss.signature.parameters };
}
