export function applyPorcelainMournerWatch(catalog){
  const boss=catalog.bosses.find(row=>row.id==='porcelain-mourner');
  if(!boss)throw Error('The issued Porcelain Mourner encounter is missing.');
  boss.signature.behavior='The Mourner sets four destructible masks on clear ground. They slide to marked stops before a volley. Intact masks stop real projectiles, then flash before their own clipped shard bursts.';
  boss.signature.counterplay='Let the marked mask stop a shot that would hit you for a longer opening. Take the marked exit from behind the intact mask to return fire. Break a mask before the cracks begin to stop its burst and open the Mourner sooner.';
  boss.signature.parameters={
    fragments:4,coverHealthHP:65,fragmentSpeedPxPerSecond:79,warningSeconds:1.58,coverVolleyDelaySeconds:.90,
    firstCrackSeconds:2.56,crackWarningSeconds:1.5,advancedStaggerTicks:7,maximumShardsPerFragment:6,
    coveredOpeningSeconds:3.1,brokenOpeningSeconds:2.2,openingDamageMultiplier:1.43,advancedOpeningMultiplier:1.55,
    genericPressure:false,genericProjectileEchoes:false,
  };
  boss.mechanics={...boss.signature.parameters};
}
