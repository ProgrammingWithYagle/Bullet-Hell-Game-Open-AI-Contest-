export function applyWireSeamstressWatch(catalog) {
  const boss = catalog.bosses.find(row => row.id === 'wire-seamstress');
  if (!boss) throw Error('The issued Seamstress of Wires encounter is missing.');
  boss.signature.behavior = 'The Seamstress walks to a new position and lays three wires between spools on clear floor. The marked gap stays open. One spool warns a fixed needle path. Later advanced forms can lay a second fence.';
  boss.signature.counterplay = 'Cross the marked gap to clear the needle lane, or shoot a spool to cut its attached wires. Breaking a spool exposes the Seamstress after the remaining wires fall and cancels the planned reply.';
  boss.signature.parameters = {
    anchors: 3, anchorHealthHP: 80, advancedAnchorHealthHP: 99, wireWidthPx: 14, gapWidthsPx: [170, 146, 126, 108],
    warningSeconds: 1.8, replyWarningSeconds: 1.6, activeSeconds: 2.3, needleDelaySeconds: .44, needleSpeed: 570,
    openingSeconds: 2.7, openingDamageMultiplier: 1.36, advancedOpeningMultiplier: 1.48,
    genericPressure: false, genericProjectileEchoes: false,
  };
  boss.mechanics = { ...boss.signature.parameters };
}
