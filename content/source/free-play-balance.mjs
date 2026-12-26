export const authoredDate = '2026-11-25';
export const wickDescription = 'Your early Flare lands in 9 combat ticks. Aim at a Binding pool within 230 units to use it. Excludes Vent Cap.';
export const ironRainDescription = 'Weapon damage falls by 5%. Each ranged primary volley splits its total across one extra projectile. Single-shot weapons spread wider. Sword attacks reach one more ordinary enemy.';

export function applyFreePlayBalance(catalog) {
  const wick = catalog.specializationSkills.find(card => card.id === 'alchemist-short-wick-1');
  const rain = catalog.mutations.find(card => card.id === 'iron-rain');
  wick.description = wickDescription;
  rain.modifiers.damage = .95;
  rain.description = ironRainDescription;
}
