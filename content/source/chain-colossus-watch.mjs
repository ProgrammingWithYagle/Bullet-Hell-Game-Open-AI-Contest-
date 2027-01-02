export function applyChainColossusWatch(catalog) {
  const boss=catalog.bosses.find(row=>row.id==='chain-colossus');
  if(!boss) throw new Error('The issued Chain Colossus encounter is missing.');

  boss.signature.behavior='Chain Colossus pulls along a marked strip toward a visible pylon. After the first phase it can walk to a new position before the next pull, then snap the chain down its marked center after a separate warning. Later phases add successive anchors, with up to three in the last advanced phase. On tight ground it warns a ring of bolts with an open arc.';
  boss.signature.counterplay='Cross the bracketed exit to get out of the pull. Break any linked pylon in the first Normal phase, or the active pylon on later pulls. An active pylon break stops its attacks and gives four seconds to hit the exposed Colossus. Each later anchor has its own warning.';
  boss.signature.parameters={...boss.signature.parameters,
    pullSeconds:2.6,replyPullSeconds:1.65,warningSeconds:1.8,replyWarningSeconds:1.55,snapWarningSeconds:1.14,
    cycleSeconds:11.8,additionalChainCycleSeconds:3.2,breakDamageMultiplier:1.5,
    maximumAdvancedAnchors:3,reachableBracketedExit:true,genericProjectileEchoes:false};
  boss.mechanics={...boss.signature.parameters};
}
