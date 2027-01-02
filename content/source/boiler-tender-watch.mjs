export function applyBoilerTenderWatch(catalog){
  const boss=catalog.bosses.find(row=>row.id==='boiler-tender');
  if(!boss)throw Error('The issued Boiler Tender encounter is missing.');
  boss.signature.behavior='The Tender moves to clear floor and charges three separate steam outlets. Their marked shots stop at terrain. Advanced forms send a second burst from the same outlets.';
  boss.signature.counterplay='Use the marked green bypass, or hold one valve to shut its outlet and stay in the sheltered lane. A vent opens the Tender to the whole team when the boiler releases.';
  boss.signature.parameters={
    valves:3,valveHoldSeconds:1.2,valveReachPx:25,warningSeconds:1.63,chargeSeconds:2.22,
    advancedSecondBurstSeconds:1.02,openingSeconds:3.12,openingDamageMultiplier:1.45,advancedOpeningMultiplier:1.57,
    genericPressure:false,genericProjectileEchoes:false,
  };
  boss.mechanics={...boss.signature.parameters};
}
