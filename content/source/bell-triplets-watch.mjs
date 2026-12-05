export function applyBellTripletsWatch(catalog) {
  const boss = catalog.bosses.find(row=>row.id==='bell-triplets');
  if (!boss) throw new Error('The issued Bell Triplets encounter is missing.');

  boss.signature.behavior = 'Three keepers walk separate routes and share one health pool. The first call favors a horizontal beam. Later the axis can turn, and the final Normal phase gives the same keeper a reply through the same passage. Brutal assigns replies to different keepers and calls a third keeper at the last threshold. Crazed keeps those replies and puts faster pursuit and weaving pressure between sets.';
  boss.signature.counterplay = 'Follow the brackets to a reachable gap in the two beams. Both halves keep the shown angle and release clock. Hit the highlighted keeper to stop the current beam. Each reply gives a fresh interrupt window. A ring of shots begins at a visible keeper with its own warning. When the terrain offers no clear approach, the keepers keep to rings until they can warn a passage.';
  boss.signature.parameters = {
    ...boss.signature.parameters,
    keeperRadiusPx:30,
    firstReleaseSeconds:2.15,
    replyWarningSeconds:1.1,
    replySpacingSeconds:2.2,
    beamLiveSeconds:1,
    beamWidthPx:24,
    seamRadiusPx:38,
    separateAdvancedCasters:true,
    pressureBetweenRelays:true,
    genericProjectileEchoes:false,
  };
  boss.mechanics = {...boss.signature.parameters};
}
