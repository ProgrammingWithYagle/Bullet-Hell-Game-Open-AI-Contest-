export function applyPlagueGardenerWatch(catalog) {
  const boss = catalog.bosses.find(row => row.id === 'plague-gardener');
  if (!boss) throw Error('The issued Plague Gardener encounter is missing.');

  boss.signature.behavior = 'The Gardener walks and sends a warned vine toward a shootable root. Later cycles grow a fork from a surviving root and germinate a separate floor pod. Brutal changes the order of the roots and forks. Crazed brings the pod in early and can grow a return vine. Every row and pod stays on reachable floor.';
  boss.signature.counterplay = 'Use the arrow to leave the marked strip or prune the root before its vine finishes. Step into a cut row from outside it for one heal per cycle. Entering a row your party pruned earns a shared opening after the sequence. The first row also wilts into a healing strip on its own.';
  boss.signature.parameters = {
    roots: 2, rootHealthHP: 70, advancedRootHealthMultiplier: 1.55,
    vineWidthPx: [20, 28, 36], warningSeconds: 1.6, branchWarningSeconds: 1.45, vineSeconds: .8,
    podWarningSeconds: 1.7, podRadiusPx: [30, 44, 58], podSeconds: .42,
    cutPathHealHP: 10, prunedPathSeconds: 3.7, naturalPathSeconds: 2.4,
    openingSeconds: 2.6, openingDamageMultiplier: 1.35, normalMinimumCycleSeconds: 7.1, advancedMinimumCycleSeconds: 8.8,
    genericPressure: false, genericProjectileEchoes: false,
  };
  boss.mechanics = { ...boss.signature.parameters };
}
