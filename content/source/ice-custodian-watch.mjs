export function applyIceCustodianWatch(catalog) {
  const boss=catalog.bosses.find(row=>row.id==='ice-custodian');
  if(!boss)throw Error('The issued Ice Custodian encounter is missing.');
  boss.signature.behavior='The Custodian moves to clear ground and freezes three strips. Grounded movement gains a bounded slide on ice and regains normal footing on dry floor or with a dodge. The Custodian warns a fan of shards that leaves the dry lane clear.';
  boss.signature.counterplay='Use the marked dry lane, or run from the round mark down the central ice strip into the square brake while still sliding. A brake earns a team opening when the ice thaws.';
  boss.signature.parameters={
    strips:3,slideAccelerationPxPerSecondSquared:80,maximumSlidePxPerSecond:45,minimumBrakeSlidePxPerSecond:25,
    warningSeconds:1.63,frozenSeconds:4.2,shardDelaySeconds:.48,advancedSecondDelaySeconds:1.02,
    openingSeconds:3.05,openingDamageMultiplier:1.4,advancedOpeningMultiplier:1.54,genericPressure:false,genericProjectileEchoes:false,
  };
  boss.mechanics={...boss.signature.parameters};
}
