const oldWickDescription = 'Your early Flare lands in 9 combat ticks. Aim at a Binding pool within 190 units to use it. Excludes Vent Cap.';
const oldRainDescription = 'One additional weapon projectile; weapon damage -30%.';
const oldWickKeys = new Set(['skill.alchemist-short-wick-1.description','pathway.alchemist-short-wick-1.summary']);

type Catalog = {
  mutations: readonly {id:string; description:string; modifiers:object}[];
  specializationSkills: readonly {id:string; description:string}[];
};

const oldBardCopy: Readonly<Record<string,string>> = {
  "ui.bard.entranceManualHelp": "Draw a pursuer off your path by leaving a brief false entrance behind you.",
  "ui.bard.entranceHelp": "Place the cue and walk away from the call to arm it. A nearby ordinary enemy already chasing you can follow the false path for a short time.",
  "skill.bard-false-entrance-1.description": "Earn two cadence. Aim at clear floor and press Action 3 to mark a false entrance for a few seconds. Walk away from the call to arm it. One nearby ordinary enemy already pursuing you can follow the mark briefly. It still hits players it reaches.",
  "pathway.bard-false-entrance-1.summary": "Earn two cadence. Aim at clear floor and press Action 3 to mark a false entrance for a few seconds. Walk away from the call to arm it. One nearby ordinary enemy already pursuing you can follow the mark briefly. It still hits players it reaches."
};
const newBardKeys = new Set(["ui.bard.entranceAimFeint","ui.bard.entranceFeintHeld","ui.bard.entranceFeintCadence"]);

export function catalogBeforeBardFanFeint<T extends Catalog>(catalog: T) {
  return {
    ...catalog,
    specializationSkills: catalog.specializationSkills.map(card => card.id === 'bard-false-entrance-1'
      ? {...card, description:"Earn two cadence. Aim at clear floor and press Action 3 to mark a false entrance for a few seconds. Walk away from the call to arm it. One nearby ordinary enemy already pursuing you can follow the mark briefly. It still hits players it reaches."} : card),
  };
}

export function messagesBeforeBardFanFeint<T>(messages: Record<string,T>) {
  return Object.fromEntries(Object.entries(messages).filter(([key]) => !newBardKeys.has(key))
    .map(([key,value]) => [key,oldBardCopy[key] ?? value]));
}

export function catalogBeforeFreePlayBalance<T extends Catalog>(current: T) {
  const catalog = catalogBeforeBardFanFeint(current);
  return {
    ...catalog,
    mutations: catalog.mutations.map(card => card.id === 'iron-rain'
      ? {...card, description:oldRainDescription, modifiers:{...card.modifiers, damage:.7}} : card),
    specializationSkills: catalog.specializationSkills.map(card => card.id === 'alchemist-short-wick-1'
      ? {...card, description:oldWickDescription} : card),
  };
}

export function messagesBeforeFreePlayBalance<T>(messages: Record<string,T>) {
  return Object.fromEntries(Object.entries(messagesBeforeBardFanFeint(messages)).filter(([key]) => key !== 'ui.ironRain.coverage')
    .map(([key,value]) => [key,oldWickKeys.has(key) ? oldWickDescription : value]));
}
