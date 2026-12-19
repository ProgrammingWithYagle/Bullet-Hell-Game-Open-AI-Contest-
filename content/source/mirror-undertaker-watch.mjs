export function applyMirrorUndertakerWatch(catalog){
  const boss=catalog.bosses.find(row=>row.id==='mirror-undertaker');
  if(!boss)throw Error('The issued Mirror Undertaker encounter is missing.');
  boss.signature.behavior='Mark the real landing before the Undertaker changes position. One harmless reflection of the Undertaker remains at the old position. Every volley comes from the real body, and shots end at terrain.';
  boss.signature.counterplay='Take the green passage or stand on the silver mark as the Undertaker lands. A survivor who reads the landing cuts off the first volley and opens the boss to the whole team. In advanced forms, a warned reply still fires.';
  boss.signature.parameters={reflections:1,reflectionSeconds:4,reflectionOpacity:.35,warningSeconds:2.96,
    silverMarkRadiusPx:25,silverMarkHoldSeconds:8/30,firstVolleyAfterLandingSeconds:1.03,advancedReplyDelaySeconds:1.56,
    openingSeconds:3.15,openingDamageMultiplier:1.44,advancedOpeningMultiplier:1.55,
    genericPressure:false,genericProjectileEchoes:false};
  boss.mechanics={...boss.signature.parameters};
}
