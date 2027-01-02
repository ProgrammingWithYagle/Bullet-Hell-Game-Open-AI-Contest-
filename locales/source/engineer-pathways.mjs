import { summonerOrderMessages } from './summoner-orders.mjs';
import { bardFanFeintMessages } from './bard-fan-feint.mjs';
import { freePlayBalanceMessages } from './free-play-balance.mjs';
import { alchemistRestorativeMessages } from './alchemist-restorative.mjs';
import { alchemistPreparedMessages } from './alchemist-prepared.mjs';
import { alchemistReactiveMessages } from './alchemist-reactive.mjs';
import { rangerFieldMessages } from './ranger-field.mjs';
import { rangerTrackerMessages } from './ranger-tracker.mjs';
import { rangerSightMessages } from './ranger-sight.mjs';
import { summonerFormationMessages } from './summoner-formation.mjs';
import { summonerBondMessages } from './summoner-bond.mjs';
import { summonerCohortMessages } from './summoner-cohort.mjs';
import { swordsmanPursuitMessages } from './swordsman-pursuit.mjs';
import { swordsmanCounterstrokeMessages } from './swordsman-counterstroke.mjs';
import { swordsmanMeasuredMessages } from './swordsman-measured.mjs';
import { bardMisdirectionMessages } from './bard-misdirection.mjs';
import { bardLamentMessages } from './bard-lament.mjs';
import { bardConductorMessages } from './bard-conductor.mjs';
import { assassinMarkHunterMessages } from './assassin-mark-hunter.mjs';
import { assassinInfiltratorMessages } from './assassin-infiltrator.mjs';
import { assassinDuelistMessages } from './assassin-duelist.mjs';
import { mageVolatileMessages } from './mage-volatile-spellwork.mjs';
import { mageSpatialMessages } from './mage-spatial-craft.mjs';
import { mageBindingMessages } from './mage-binding.mjs';
import { medicPreventiveCareMessages } from './medic-preventive-care.mjs';
import { medicRapidResponseMessages } from './medic-rapid-response.mjs';
import { medicSurgeryFittingMessages } from './medic-surgery-fittings.mjs';
import { fieldSurgeryMessages } from './medic-field-surgery.mjs';
import {tankInterceptorLateMessages} from './tank-interceptor-late.mjs';
import {tankBulwarkLateMessages} from './tank-bulwark-late.mjs';
import {tankBastionMessages} from './tank-bastion.mjs';
import {tankInterceptorMessages} from './tank-interceptor.mjs';
import {tankBulwarkMessages} from './tank-bulwark.mjs';
import {heavyLineworkMessages} from './heavy-linework.mjs';
import { heavyTetheredTraverseMessages } from './heavy-tethered-traverse.mjs';
import{heavyClutchHandlingMessages}from'./heavy-clutch-handling.mjs';
import{heavyClutchMessages}from'./heavy-clutch.mjs';
import{heavyTraverseMessages}from'./heavy-traverse.mjs';
import{heavySeamMessages}from'./heavy-seam.mjs';
import{heavyFlakHandlingMessages}from'./heavy-flak-handling.mjs';
import{heavyFlakMessages}from'./heavy-flak.mjs';
import {soldierSkirmisherMessages}from'./soldier-skirmisher.mjs';
import {engineerMachineryMessages} from './engineer-machinery.mjs';
import {engineerTrapsMessages} from './engineer-traps.mjs';
import {engineerBuilderMessages} from './engineer-builder.mjs';
const en={
  'ui.pathways':'Specializations',
  'ui.pathwayHelp':'Choose one Q specialization for this run. Open General to buy Level Footing (1 SP), then choose one D- technique (2 SP). Choosing neither keeps Rivet Turret.',
  'ui.pathwayConflict':'Conflicts with {name}. Choose a different build on your next run.',
  'branch.engineer-pathways':'Specializations',
  'pathway.engineer-machinery-1.name':'Machinery',
  'pathway.engineer-traps-1.name':'Traps',
  'skill.engineer-machinery-1.name':'Carriage Sentry',
  'skill.engineer-traps-1.name':'Pressure Charges',
  'pathway.engineer-machinery-1.summary':'Move your machine, then hold position to let it brace and fire. Q keeps its 18-second base cooldown.',
  'pathway.engineer-traps-1.summary':'Prepare an approach and lure enemies into armed ground. Q keeps its 18-second base cooldown.',
  'skill.engineer-machinery-1.description':'Q deploys an 80-health carriage for 12 seconds. It follows your movement at 150 pixels/second while holding its deployment offset, then braces for 0.5 seconds before firing at visible enemies within 420 pixels. Base output is 30 damage/second while braced; moving stops fire and banks no shots. Siege overclock, Crossfire Pair and extra-turret capacity still apply. Replaces Rivet Turret; excludes Pressure Charges.',
  'skill.engineer-traps-1.description':'Q places one charge 120 pixels ahead: 1 second to arm, then a 44-pixel trigger and a visible 0.5-second fuse. Its 100-pixel blast deals 150 base damage, with turret-damage bonuses; ordinary enemies slow by 50% for 2 seconds, bosses are never slowed. Cover blocks triggering and blasts. Maximum two owned charges, each expiring after 36 seconds. Invalid ground or full capacity spends no cooldown. Replaces Q turrets; excludes Carriage Sentry, Crossfire Pair and extra-turret capstones. Barricade and Impossible Machine remain available.',
};
// This pilot's detailed copy is explicitly English. Full translations remain pending.
export const engineerPathwayMessages=(locale='en')=>({...en,...engineerMachineryMessages(),...engineerTrapsMessages(),...engineerBuilderMessages(),...soldierSkirmisherMessages(),...heavyFlakMessages(),...heavyFlakHandlingMessages(),...heavySeamMessages(),...heavyTraverseMessages(),...heavyClutchMessages(),...heavyClutchHandlingMessages(),...heavyTetheredTraverseMessages(),...heavyLineworkMessages(),...tankBulwarkMessages(),...tankInterceptorMessages(),...tankBastionMessages(),...tankBulwarkLateMessages(),...tankInterceptorLateMessages(),...fieldSurgeryMessages(),...medicSurgeryFittingMessages(),...medicRapidResponseMessages(),...medicPreventiveCareMessages(),...mageBindingMessages(),...mageSpatialMessages(),...mageVolatileMessages(),...assassinDuelistMessages(),...assassinInfiltratorMessages(),...assassinMarkHunterMessages(),...bardConductorMessages(),...bardLamentMessages(),...bardMisdirectionMessages(),...swordsmanMeasuredMessages(),...swordsmanCounterstrokeMessages(),...swordsmanPursuitMessages(),...summonerCohortMessages(),...summonerBondMessages(),...summonerFormationMessages(),...rangerSightMessages(),...rangerTrackerMessages(),...rangerFieldMessages(),...alchemistReactiveMessages(),...alchemistPreparedMessages(),...alchemistRestorativeMessages(),...freePlayBalanceMessages(locale),...bardFanFeintMessages(locale),...summonerOrderMessages(locale)});
