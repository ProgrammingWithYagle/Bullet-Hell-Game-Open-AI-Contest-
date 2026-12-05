export function applyGraveChoirWatch(catalog) {
  const boss = catalog.bosses.find(row => row.id === 'choir');
  if (!boss) throw Error('The issued Grave Choir encounter is missing.');

  boss.signature.behavior = 'Three independent singers take turns walking into position and locking a terrain-clipped beam. Later phases change the order and add paired notes. Brutal reverses the replies and can repeat one. Crazed opens with a paired note and repeats the lead in later phases.';
  boss.signature.counterplay = 'Follow the marked escape or shoot the singer with the filling interruption bar. Reaching the bar threshold during the warning cuts that singer’s current note. Stopping the marked lead earns a short damage opening after the remaining singers answer.';
  boss.signature.parameters = {
    casterCount: 3, casterRadius: 24, casterHealthFraction: .34, beamWidthPx: 24,
    leadWarningSeconds: 1.7, answerWarningSeconds: 1.45, beamSeconds: .48,
    leadInterruptDamage: 42, advancedLeadInterruptDamage: 58, answerInterruptDamage: 46, advancedAnswerInterruptDamage: 64,
    openingSeconds: 2.9, openingDamageMultiplier: 1.35, advancedOpeningDamageMultiplier: 1.46,
    minimumCycleSeconds: 6.1, genericPressure: false, genericProjectileEchoes: false,
  };
  boss.mechanics = { ...boss.signature.parameters };
}
