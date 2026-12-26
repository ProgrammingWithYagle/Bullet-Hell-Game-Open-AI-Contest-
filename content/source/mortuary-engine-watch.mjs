export function applyMortuaryEngineWatch(catalog) {
  const boss = catalog.bosses.find(row => row.id === 'engine');
  if (!boss) throw new Error('Missing Mortuary Engine');
  boss.signature.behavior = 'An armored foreman drives the Engine across clear ground. Crossed steam lanes strike as their dials empty. Later phases turn lanes into crosses and fans. Brutal finishes with a cross. Crazed follows a new cross with a final fan.';
  boss.signature.counterplay = 'Step out of every marked lane. After four seconds of armor, hit the wheel on the side. Wheel hits deal 1.6× damage. Fill the team gauge in 4.2 seconds to stop the main fan and deal 1.35× body damage until the wheel retracts. Keep moving for the return strikes.';
  boss.signature.parameters = {
    weakPointRadius:26, weakPointDamageMultiplier:1.6, armorSeconds:4, armorResistance:.6,
    leadSeconds:1, exposureSeconds:11, stopSeconds:4.2, startingGoal:72, perAlly:18, maxGoal:144,
    bodyWhenJammed:1.35, laneWarning:1.38, fanWarning:2.1, genericPressure:false, genericProjectileEchoes:false,
  };
  boss.mechanics = { ...boss.signature.parameters };
}
