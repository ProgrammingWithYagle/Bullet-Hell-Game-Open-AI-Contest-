const oldWickDescription = 'Your early Flare lands in 9 combat ticks. Aim at a Binding pool within 190 units to use it. Excludes Vent Cap.';
const oldRainDescription = 'One additional weapon projectile; weapon damage -30%.';
const oldWickKeys = new Set(['skill.alchemist-short-wick-1.description','pathway.alchemist-short-wick-1.summary']);

type Catalog = {
  mutations: readonly {id:string; description:string; modifiers:object}[];
  specializationSkills: readonly {id:string; description:string}[];
};

export function catalogBeforeFreePlayBalance<T extends Catalog>(catalog: T) {
  return {
    ...catalog,
    mutations: catalog.mutations.map(card => card.id === 'iron-rain'
      ? {...card, description:oldRainDescription, modifiers:{...card.modifiers, damage:.7}} : card),
    specializationSkills: catalog.specializationSkills.map(card => card.id === 'alchemist-short-wick-1'
      ? {...card, description:oldWickDescription} : card),
  };
}

export function messagesBeforeFreePlayBalance<T>(messages: Record<string,T>) {
  return Object.fromEntries(Object.entries(messages).filter(([key]) => key !== 'ui.ironRain.coverage')
    .map(([key,value]) => [key,oldWickKeys.has(key) ? oldWickDescription : value]));
}
