export function applyCrownProcessionWatch(catalog) {
  const boss = catalog.bosses.find(row => row.id === 'crown-procession');
  if (!boss) throw new Error('Missing Crown Procession');
  boss.signature.behavior = 'Four attendants carry the ruler along the dotted route. Each carpet strikes after 1.7 seconds. A straight strip branches into a T and then a cross. The last advanced phase adds a third axis. Brutal repeats the first bearer’s order. Crazed ends with the ruler’s own strike.';
  boss.signature.counterplay = 'Step clear of every strip. A check marks safe ground. Hits on the bearer inside the diamond hurt the ruler. Drop that bearer before impact to cancel the strike. Drop the first bearer to stop the repeat. The ruler’s final strike cannot be interrupted. Defeat any bearer to lower the throne for five seconds, or use its four-second rest.';
  boss.signature.parameters = {
    attendants: 4, attendantHealthHP: 90, healthPerAlly: .2, routeSpeedPxPerSecond: 65,
    scheduledRestSeconds: 4, openingSeconds: 5, warningSeconds: 1.7, cycleSeconds: 14,
    marchSeconds: 8, carriedMultiplier: .55, loweredMultiplier: 1.5, markedTransfer: 1.5,
    decreeDamage: 17, replyDamage: 19, finalDamage: 21, contactSeconds: .2,
    genericPressure: false, genericProjectileEchoes: false,
  };
  boss.mechanics = { ...boss.signature.parameters };
}
