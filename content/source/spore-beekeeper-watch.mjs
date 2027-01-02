export function applySporeBeekeeperWatch(catalog) {
  const boss = catalog.bosses.find(row => row.id === 'spore-beekeeper');
  if (!boss) throw Error('The issued Spore Beekeeper encounter is missing.');
  boss.signature.behavior = 'The Beekeeper walks into range and sends three living drones to marked posts along clear paths. Their separate staggered volleys originate at those posts and leave the marked fallback lane clear. Advanced drones can fire a second volley.';
  boss.signature.counterplay = 'Follow the marked lane without spending shots, or break one drone to erase its live projectiles, stop its next volley and open the Beekeeper to the whole team after the swarm.';
  boss.signature.parameters = {
    drones: 3, droneHealthHP: 55, advancedDroneHealthHP: 71, flightSeconds: 1.17, warningSeconds: 1.42,
    sporeSpeed: 167, advancedSporeSpeed: 201, advancedReplyGapSeconds: 1.19, openingSeconds: 2.85,
    openingDamageMultiplier: 1.41, advancedOpeningMultiplier: 1.53, genericPressure: false, genericProjectileEchoes: false,
  };
  boss.mechanics = { ...boss.signature.parameters };
}
