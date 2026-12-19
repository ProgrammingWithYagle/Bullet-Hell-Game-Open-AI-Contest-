export const authoredDate = '2026-11-26';
const entrance = 'bard-false-entrance-1';
export const entranceDescription = 'Earn two cadence. Mark clear floor with Action 3 and walk away to draw an ordinary pursuer. After a boss shows an aimed fan, aim back and press again to spend one more cadence on a clear mark. It can then bait one eligible fan aimed at you. The spread still deals full damage.';

export function applyBardFanFeint(catalog) {
  const entry = catalog.specializationSkills.find(skill => skill.id === entrance);
  if (!entry) throw new Error('The issued False Entrance skill is missing.');
  entry.description = entranceDescription;
}

export const fanFeintHelp = {
  'ui.bard.entranceManualHelp': 'Leave a false entrance to draw a pursuer or bait a boss’s next eligible aimed fan.',
  'ui.bard.entranceHelp': 'Place the mark and walk away. An ordinary enemy already chasing you can follow it. After a boss shows an aimed fan, leave the mark where the boss can see it. Aim back at the walked mark and press Action 3 again for one cadence. A fan aimed at you can turn toward the mark. Move clear of the spread.',
  ['skill.' + entrance + '.description']: entranceDescription,
  ['pathway.' + entrance + '.summary']: entranceDescription,
};
