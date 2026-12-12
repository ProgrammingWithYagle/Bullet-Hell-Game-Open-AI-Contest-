export function applyChalkMagistrateWatch(catalog){
  const boss=catalog.bosses.find(row=>row.id==='chalk-magistrate');
  if(!boss)throw Error('The issued Chalk Magistrate encounter is missing.');
  boss.signature.behavior='Draw a rectangle that fits the playable floor, erase one edge and flash the other three. A warned ruling crosses the center. Brutal adds a later ruling, and Crazed adds a second reply.';
  boss.signature.counterplay='Follow the green exit, or hold Interact on the center seal when the walls flash. A successful appeal cancels the next center ruling and opens the Magistrate to the team. Later rulings still fire.';
  boss.signature.parameters={walls:4,erasedWalls:1,wallWidthPx:19,centerRulingWidthPx:22,erasureSeconds:.62,warningSeconds:2.96,
    wallActiveSeconds:.77,centerRulingDelaySeconds:1.53,centerRulingActiveSeconds:.56,appealRadiusPx:23,appealHoldSeconds:.8,
    advancedReplyDelaySeconds:1.72,crazedReplySpacingSeconds:.62,openingSeconds:3.16,
    openingDamageMultiplier:1.44,advancedOpeningMultiplier:1.56,genericPressure:false,genericProjectileEchoes:false};
  boss.mechanics={...boss.signature.parameters};
}
