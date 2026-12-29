import { saintGuide } from './saint-text.ts';
import { cityGuide, cityHint } from './city-text.ts';
import { walkingGuide, walkingHint } from './walking-text.ts';
import { conductorGuide, conductorHint } from './conductor-text.ts';
import { saltGuide, saltHint } from './salt-text.ts';
import { regentGuide, regentHint } from './regent-text.ts';
import { engineGuide, engineHint } from './engine-text.ts';
import { processionGuide, processionHint } from './procession-text.ts';
import { ledgerGuide, ledgerHint } from './ledger-text.ts';
import { skyGuide, skyHint } from './sky-text.ts';
import { heartGuide } from './heart-text.ts';
import { mothGuide, mothHint } from './moth-text.ts';
import { taxerGuide, taxerHint } from './memory-taxer-text.ts';
import { leviathanGuide } from './leviathan-text.ts';
import { cometGuide } from './red-comet-text.ts';
import { crowGuide } from './crow-text.ts';
import { harpGuide } from './harp-text.ts';
import { chalkGuide } from './chalk-text.ts';
import { mirrorGuide } from './mirror-text.ts';
import { boilerGuide } from './boiler-text.ts';
import { porcelainGuide } from './porcelain-text.ts';
import { ferryGuide } from './ferry-text.ts';
import { freezerGuide } from './ice-text.ts';
import { hiveGuide } from './spore-text.ts';
import { inkGuide } from './ink-text.ts';
import { gravediggerGuide } from './gravedigger-text.ts';
import { seamGuide } from './seam-text.ts';
import { clockGuide } from './clock-text.ts';
import { canalGuide } from './canal-text.ts';
import { foremanGuide } from './foreman-text.ts';
import { pallbearerGuide } from './pallbearer-text.ts';
import { judgeGuide } from './judge-text.ts';
import { abbessGuide } from './abbess-text.ts';
import { choirGuide } from './choir-text.ts';
import { foldedGuide } from './folded-text.ts';
import { gardenGuide } from './garden-text.ts';
import { anatomistGuide } from './anatomist-text.ts';
import { tripletGuide } from './bell-triplets-text.ts';
import { hourglassGuide } from './hourglass-widow-text.ts';
import { colossusGuide } from './chain-colossus-text.ts';
import {glassHelp} from './glass-text.ts';
import {stitchHelp} from './stitch-text.ts';
import {bellHelp} from './bell-text.ts';
import {moldHelp} from './mold-text.ts';
import {matronHelp} from './matron-text.ts';
import {ambulanceHelp} from './ambulance-text.ts';
import {widowHelp} from './widow-text.ts';
import {marshalHelp} from './marshal-text.ts';
import {tollkeeperHelp} from './tollkeeper-text.ts';
import {clerkHelp} from './clerk-text.ts';
import {ratcatcherHelp} from './ratcatcher-text.ts';
import {courierHelp} from './courier-text.ts';
import smallWakesHelp from './small-wakes-help.json';
import {smallWakesIds} from '../shared/small-wakes-director.ts';
import earlyWatchHelp from './early-watch-help.json';
import { earlyWatchBossIds } from '../shared/early-watch-director.ts';
import messages from './extension-ui.json';
import type { View } from '../shared/view.ts';
export type ExtensionMessage = keyof typeof messages.en;
export function extensionText(
  locale: string,
  key: ExtensionMessage,
  values: Record<string, string | number> = {},
) {
  let text = (messages[locale as keyof typeof messages] ?? messages.en)[key];
  for (const [k, v] of Object.entries(values)) text = text.replaceAll('{' + k + '}', String(v));
  return text;
}
export function signatureHelp(view: View, locale: string, actorId?:string) {
  if(view.boss.id==='bell-triplets')return tripletGuide(locale);
  if(view.boss.id==='hourglass-widow')return view.phase==='combat'?'':hourglassGuide(locale,view.boss.variant);
  if(view.boss.id==='chain-colossus')return view.phase==='combat'?'':colossusGuide(locale);
  if(view.boss.id==='quarantine-heart')return view.phase==='combat'?'':heartGuide(locale);
  if(view.boss.id==='ossuary-leviathan')return view.phase==='combat'?'':leviathanGuide(locale);
  if(view.boss.id==='anatomist')return view.phase==='combat'?'':anatomistGuide(locale);
  if(view.boss.id==='plague-gardener')return view.phase==='combat'?'':gardenGuide(locale);
  if(view.boss.id==='folded-man')return view.phase==='combat'?'':foldedGuide(locale);
  if(view.boss.id==='red-comet')return view.phase==='combat'?'':cometGuide(locale);
  if (view.boss.id === 'last-breath-saint') return view.phase === 'combat' ? '' : saintGuide(locale);
  if (view.boss.id === 'city-eater') return view.phase === 'combat' ?
    cityHint(locale,view.combatTick,view.bossCues,view.players.find(p=>p.id===actorId)) : cityGuide(locale);
  if (view.boss.id === 'crown-procession') return view.phase === 'combat' ? processionHint(locale, view.combatTick, view.bossCues, view.players.find(p=>p.id===actorId)) : processionGuide(locale);
  if (view.boss.id === 'salt-patriarch') return view.phase === 'combat' ? saltHint(locale, view.combatTick, view.bossCues, view.players.find(p=>p.id===actorId)) : saltGuide(locale);
  if (view.boss.id === 'regent') return view.phase === 'combat' ? regentHint(locale, view.combatTick, view.bossCues, view.players.find(p=>p.id===actorId)) : regentGuide(locale);
  if (view.boss.id === 'engine') return view.phase === 'combat' ? engineHint(locale, view.combatTick, view.bossCues, view.players.find(p=>p.id===actorId)) : engineGuide(locale);
  if (view.boss.id === 'ledger-leech') return view.phase === 'combat' ? ledgerHint(locale, view.combatTick, view.bossCues, view.players.find(p=>p.id===actorId)) : ledgerGuide(locale);
  if (view.boss.id === 'walking-district') return view.phase === 'combat' ? walkingHint(locale, view.combatTick, view.bossCues, view.players.find(p=>p.id===actorId)) : walkingGuide(locale);
  if (view.boss.id === 'zero-hour-conductor') return view.phase === 'combat' ? conductorHint(locale, view.combatTick, view.bossCues, view.players.find(p=>p.id===actorId)) : conductorGuide(locale);
  if (view.boss.id === 'unlit-astronomer') return view.phase === 'combat' ? skyHint(locale, view.combatTick, view.bossCues) : skyGuide(locale);
  if (view.boss.id === 'choir-of-moths') return view.phase === 'combat' ? mothHint(locale, view.combatTick, view.bossCues) : mothGuide(locale);
  if (view.boss.id === 'memory-taxer') return view.phase === 'combat' ? taxerHint(locale, view.combatTick, view.bossCues) : taxerGuide(locale);
  if(view.boss.id==='choir')return view.phase==='combat'?'':choirGuide(locale);
  if(view.boss.id==='red-abbess')return view.phase==='combat'?'':abbessGuide(locale);
  if(view.boss.id==='vesper-judge')return view.phase==='combat'?'':judgeGuide(locale);
  if(view.boss.id==='pallbearer')return view.phase==='combat'?'':pallbearerGuide(locale);
  if(view.boss.id==='cinder-foreman')return view.phase==='combat'?'':foremanGuide(locale);
  if(view.boss.id==='canal-diver')return view.phase==='combat'?'':canalGuide(locale);
  if(view.boss.id==='clockmender')return view.phase==='combat'?'':clockGuide(locale);
  if(view.boss.id==='wire-seamstress')return view.phase==='combat'?'':seamGuide(locale);
  if(view.boss.id==='gravedigger')return view.phase==='combat'?'':gravediggerGuide(locale);
  if(view.boss.id==='ink-notary')return view.phase==='combat'?'':inkGuide(locale);
  if(view.boss.id==='spore-beekeeper')return view.phase==='combat'?'':hiveGuide(locale);
  if(view.boss.id==='ice-custodian')return view.phase==='combat'?'':freezerGuide(locale);
  if(view.boss.id==='bridge-ferryman')return view.phase==='combat'?'':ferryGuide(locale);
  if(view.boss.id==='porcelain-mourner')return view.phase==='combat'?'':porcelainGuide(locale);
  if(view.boss.id==='boiler-tender')return view.phase==='combat'?'':boilerGuide(locale);
  if(view.boss.id==='mirror-undertaker')return view.phase==='combat'?'':mirrorGuide(locale);
  if(view.boss.id==='chalk-magistrate')return view.phase==='combat'?'':chalkGuide(locale);
  if(view.boss.id==='wire-harpist')return view.phase==='combat'?'':harpGuide(locale);
  if(view.boss.id==='crow-shepherd')return view.phase==='combat'?'':crowGuide(locale);
  if(view.boss.id==='glass-surgeon')return glassHelp(view.boss.variant,locale);
  if(view.boss.id==='stitchwright')return stitchHelp(view.boss.variant,locale);
  if(view.boss.id==='bellringer')return bellHelp(view.boss.variant,locale);
  if(view.boss.id==='alchemist')return moldHelp(view.boss.variant,locale);
  if(view.boss.id==='matron')return matronHelp(view.boss.variant,locale);
  if(view.boss.id==='black-ambulance')return ambulanceHelp(view.boss.variant,locale);
  if(view.boss.id==='gate-widow')return widowHelp(view.boss.variant,locale);
  if(view.boss.id==='chain-marshal')return marshalHelp(view.boss.variant,locale);
  if(view.boss.id==='tollkeeper')return tollkeeperHelp(view.boss.variant,locale);
  if(view.boss.id==='quarantine-clerk')return clerkHelp(view.boss.variant,locale);
  if(view.boss.id==='ratcatcher')return ratcatcherHelp(view.boss.variant,locale);
  if(view.boss.id==='courier')return courierHelp(view.boss.variant,locale);
  if(smallWakesIds.some(id=>id===view.boss.id)){
    const words=(smallWakesHelp[locale as keyof typeof smallWakesHelp]??smallWakesHelp.en) as Record<string,string>;
    return words[`boss.${view.boss.id}.description`]+(view.boss.variant!=='normal'?' '+words[`boss.${view.boss.id}.brutalHelp`]:'');
  }
  if (earlyWatchBossIds.some(id=>id===view.boss.id)) {
    const words = (earlyWatchHelp[locale as keyof typeof earlyWatchHelp] ?? earlyWatchHelp.en) as Record<string,string>;
    return words[`boss.${view.boss.id}.description`] + (view.boss.variant !== 'normal' ? ' ' + words[`boss.${view.boss.id}.brutalHelp`] : '');
  }
  const now = view.combatTick,
    number = (n: number) => new Intl.NumberFormat(locale).format(n);
  const knock = view.bossCues.find(
    (c) => c.kind === 'endless-state' && c.style === 'knock' && now < c.until,
  );
  if (knock?.kind === 'endless-state')
    return extensionText(locale, 'knock', {
      count: number(Math.min(3, Math.max(1, knock.progress))),
    });
  return '';
}
