export function applyDrownedRegentWatch(catalog) {
  const boss = catalog.bosses.find(row => row.id === 'regent');
  if (!boss) throw new Error('Missing Drowned Regent');
  boss.signature.behavior = 'A solid crown marks the Regent and the next landing. One survivor carries a dial. When it empties, a pool locks in place. Rings can leave a dry eye until a new warning fills it. Brutal adds a third wave to the first pattern. In Crazed the final wave returns to the first pool.';
  boss.signature.counterplay = 'Lead the dial to a hollow crown and hold the check. Leave the crosses as soon as the pool locks. A broken reflection drains the pool, cancels the surge and lets everyone deal 1.7× damage for 5.6 seconds. Avoid the remaining waves. Flooded ground slows movement by 20%.';
  boss.signature.parameters = {
    cycleSeconds:12, landingSeconds:1.3, lockSeconds:3.4, splashWarning:1.6, waveWarning:1.4,
    reflectionRadius:36, reflectionPool:58, decoyMaximum:2, waterSlow:.2, floodSeconds:3,
    exposureSeconds:5.6, exposedDamage:1.7, genericPressure:false, genericProjectileEchoes:false,
  };
  boss.mechanics = { ...boss.signature.parameters };
}
