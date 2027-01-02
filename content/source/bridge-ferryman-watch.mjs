export function applyBridgeFerrymanWatch(catalog){
  const boss=catalog.bosses.find(row=>row.id==='bridge-ferryman');
  if(!boss)throw Error('The issued Bridge Ferryman encounter is missing.');
  boss.signature.behavior='The Ferryman walks to clear ground and lowers one of two marked crossings. The other crossing lies in slowing water. Marked wakes travel from the flooded crossing, and advanced forms send a second wake along the far bank.';
  boss.signature.counterplay='Follow the green arrows around the dry bank, or cross the open wooden bridge and hold Interact at the mooring. Tying off the bridge exposes the Ferryman to the whole team.';
  boss.signature.parameters={
    crossings:2,openCrossings:1,waterSpeedMultiplier:.8,waterDamageHPPerSecond:8,warningSeconds:1.64,
    floodedSeconds:4.65,firstWakeDelaySeconds:.68,advancedWakeDelaySeconds:1.69,holdMooringSeconds:.55,
    openingSeconds:3.05,openingDamageMultiplier:1.42,advancedOpeningMultiplier:1.55,
    genericPressure:false,genericProjectileEchoes:false,
  };
  boss.mechanics={...boss.signature.parameters};
}
