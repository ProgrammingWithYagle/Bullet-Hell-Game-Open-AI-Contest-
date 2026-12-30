export function applyUncountedWatch(catalog) {
  const boss = catalog.bosses.find((b) => b.id === 'uncounted');
  if (!boss || !boss.secret) throw Error('Missing The Uncounted');
  boss.signature.behavior =
    'The Uncounted takes up to four footprints in turn, lands beside paper figures and sends two pairs of hands to cross them out. The bell sends out a wave with a gap. Later the boss stamps the very shelter you drew, or the first footprints on a blank page. Brutal starts with two figures, adds a black diamond and ends with the wave returning through a different opening. Crazed starts with the diamond and later copies fresh footprints at the landing.';
  boss.signature.counterplay =
    'Leave the numbered prints, sidestep each stroke and pass through the gap. Or hold Interact and walk a closed loop around a figure. The rescue hurts the boss and anyone inside the outline can shelter from the hands and wave. Circle the diamond alone to cancel the second stroke and pending copies. Rescue two together to keep the shape against the next footprints. Leave the hatching before the stamp, then return for the inward wave.';
  boss.signature.parameters = {
    ledgerEchoInterval: 10,
    echoMaximum: 4,
    finalRingGapDegrees: 40,
    firstPrintTicks: 45,
    spacingTicks: 6,
    stampRadiusPx: 52,
    landingTicks: 72,
    copyTicks: 120,
    copySpacingTicks: 5,
    handCount: 4,
    acrossTicks: 145,
    downTicks: 177,
    handWidthPx: 108,
    bellTicks: 187,
    latePressTicks: 232,
    returnTicks: 240,
    expiryTicks: 294,
    waveReachPx: 535,
    figureSpacingPx: 112,
    clearancePx: 54,
    autoClosePx: 22,
    releasePx: 58,
    maximumPoints: 64,
    rescuedFraction: 0.033,
    normalFigures: [1, 2, 2],
    brutalFigures: [2, 2, 2, 2],
    crazedCopies: [false, true, true, true],
    stampDamage: 16,
    handDamage: 19,
    waveDamage: 16,
    pressDamage: 18,
    recoveryMultiplier: 1.5,
    singleMultiplier: 2,
    pairMultiplier: 2.35,
    genericPressure: false,
    genericProjectileEchoes: false,
  };
  boss.mechanics = { ...boss.signature.parameters };
}
