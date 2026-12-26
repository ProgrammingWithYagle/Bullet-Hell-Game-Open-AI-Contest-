export function applyCrowShepherdWatch(catalog){
  const boss=catalog.bosses.find(row=>row.id==='crow-shepherd');
  if(!boss)throw Error('The issued Crow Shepherd encounter is missing.');
  boss.signature.behavior='Walk to a calling position and show three separate trails with five birds each. Each trail ends at safe terrain. Crazed warns of a fourth flock.';
  boss.signature.counterplay='Take the green path or cross after the birds pass. Break the marked perch before the third flock takes off to scatter it and briefly expose the Shepherd.';
  boss.signature.parameters={flocks:3,birdsPerFlock:5,birdRadiusPx:8,flockSpeedPxPerSecond:158,advancedFlockSpeedPxPerSecond:178,
    warningSeconds:1.5,flockSpacingSeconds:.86,reserveFlockSpacingSeconds:1.05,roostRadiusPx:18,roostHP:75,advancedRoostHP:92,
    openingSeconds:3.12,openingDamageMultiplier:1.48,advancedOpeningMultiplier:1.59,cycleSeconds:8,
    genericPressure:false,genericProjectileEchoes:false};
  boss.mechanics={...boss.signature.parameters};
}
