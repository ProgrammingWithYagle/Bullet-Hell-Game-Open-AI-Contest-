export function applyWireHarpistWatch(catalog){
  const boss=catalog.bosses.find(row=>row.id==='wire-harpist');
  if(!boss)throw Error('The issued Wire Harpist encounter is missing.');
  boss.signature.behavior='Walk to a playing position and pluck three numbered strings in low, middle and high order. Each string stops at terrain. Advanced forms schedule a return note, and Crazed plays one more.';
  boss.signature.counterplay='Take the green path around the strings or walk across each in order after it sounds. A survivor who crosses all three can hold Interact at the last mark during the rest, opening the Harpist and muting the first return note.';
  boss.signature.parameters={strings:3,stringWidthPx:16,sequence:[0,1,2],warningSeconds:1.96,spacingSeconds:1.12,
    activeSeconds:.43,advancedActiveSeconds:.53,restWindowSeconds:1.78,restHoldSeconds:.53,restRadiusPx:20,
    advancedReturnSeconds:2.25,crazedReturnSpacingSeconds:.64,openingSeconds:3.12,
    openingDamageMultiplier:1.48,advancedOpeningMultiplier:1.59,genericPressure:false,genericProjectileEchoes:false};
  boss.mechanics={...boss.signature.parameters};
}
