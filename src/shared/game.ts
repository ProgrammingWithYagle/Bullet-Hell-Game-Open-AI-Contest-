import { formationFitting, formationIds, formationRules } from './summoner-formation.ts';
import { bondFitting, bondIds, bondRules } from './summoner-bond.ts';
import { pursuitIds, type PursuitContext } from './swordsman-pursuit.ts';
import { counterstrokeIds, counterstrokeRules, type CounterstrokeContext } from './swordsman-counterstroke.ts';
import { measuredIds, type MeasuredStanceContext } from './swordsman-measured.ts';
import { misdirectionIds } from './bard-misdirection.ts';
import { lamentIds, lamentRules } from './bard-lament.ts';
import { callAndResponseId, type BardPrimaryNote } from './bard-kit.ts';
import { CrossingWrit, crossingWritId, type CrossingWritWorld } from './assassin-crossing-writ.ts';
import { SlipRoute, slipRouteId, type SlipRouteWorld } from './assassin-slip-route.ts';
import { CalledOpening, calledOpeningId, type CalledOpeningWorld } from './assassin-called-opening.ts';
import { FuseSeal, fuseSealId, fuseSealRules, type FuseWorld } from './mage-fuse-seal.ts';
import { WaymarkReturn, waymarkReturnId, type WaymarkWorld } from './mage-waymark-return.ts';
import { PivotSigil, pivotSigilId, pivotSigilRules, type PivotWorld } from './mage-pivot-sigil.ts';
import { PreventiveCare, precautionWrapId, type PrecautionWorld } from './medic-preventive-care.ts';
import { RapidResponse, rapidResponseIds, type RapidResponseWorld } from './medic-rapid-response.ts';
import { careLineClear } from './medic-patients.ts';
import { FieldSurgery, fieldSurgeryIds, type FieldSurgeryWorld } from './medic-field-surgery.ts';
import { TankBastion, bastionIds } from './tank-bastion.ts';
import {TankInterceptor} from './tank-interceptor.ts';
import {RESCUE_CHARGE_TICKS as interceptorDuration} from './class-kits.ts';
import{HeavyLinework,lineworkIds,lineworkTemporaryConstructs,type LineworkContext}from './heavy-linework.ts';
import{HeavyTraverse,traverseIds,type TraverseContext}from'./heavy-traverse.ts';
import{HeavyFlak,heavyFlakRules,flakIds,type FlakContext}from'./heavy-flak.ts';
import{SoldierSniper,sniperId,sniperRules,type SniperContext}from'./soldier-sniper.ts';
import type{Vec}from'./protocol.ts';
import{SoldierGrenadier,grenadierIds,grenadierRules,type GrenadierContext}from'./soldier-grenadier.ts';
import {SoldierMarksman,marksmanId,marksmanRules}from'./soldier-marksman.ts';
import {motionAt,type MotionWindow}from'./motion-window.ts';
import {SoldierSkirmisher,type SkirmisherContext} from './soldier-skirmisher.ts';
import {AlchemistKit,type AlchemyContext,type AlchemyOptions,type AlchemyArea} from './alchemist-kit.ts';
import alchemyRules from './alchemy-rules.json';
import { reactiveFitting, reactiveIds, type ReactiveFitting } from './alchemist-reactive.ts';
import { compoundFitting, preparedIds } from './alchemist-prepared.ts';
import { restorativeFitting, restorativeIds, type RestorativeFitting } from './alchemist-restorative.ts';
import {RangerKit, type RangerContext, type RangerOptions, type RangerTarget} from './ranger-kit.ts';
import { rangerSightFitting, rangerSightIds } from './ranger-sight.ts';
import { rangerTrackerFitting, rangerTrackerIds, type TrackerWorld, type TrackArrow } from './ranger-tracker.ts';
import { rangerFieldFitting, rangerFieldIds } from './ranger-field.ts';
import {SummonerKit,baseSummonerOptions,type SummonerOptions,type SummonerContext,type SummonTarget,type SummonEntity} from './summoner-kit.ts';
import { cohortFitting, cohortIds } from './summoner-cohort.ts';
import summonerRules from './summoner-rules.json';
import { SwordsmanKit, type SwordContext, type SwordTalents } from './swordsman-kit.ts';
import swordRules from './sword-rules.json';
import { swordCircleContact, swordTrace } from './sword-geometry.ts';
import { BardKit, type BardContext } from './bard-kit.ts';
import {WardSkirmish,type SkirmishView} from './ward-skirmish.ts';
import {StoryChapter,openingChapterId,validStoryChapter,validChapterBoundary,chapterParticipation,type StoryChapterState} from './story-chapter.ts';
import {StoryTraining,chapterLessons,validStoryTraining,type StoryTrainingState,type TrainingEventKind} from './story-training.ts';
import {validFreePlay,customizedFreePlay,type FreePlayOptions} from './free-play.ts';
import {storyCampaign,storyBossOffers,validStoryBoundary} from './story-campaign.ts';
import {allSkills,skillFor,advanceMobility,dodgeIntent,takeDodge,resetMobility,dodgeMaximum,sprintUnlocked,mobilityRules} from './mobility.ts';
import {VariantPressure} from './variant-pressure.ts';
import { bossDefeatRemaining, showingBossDefeat } from './boss-defeat-flow.ts';
import { arenaSelections, selectedArenaId, type ArenaSelection } from './arena-selection.ts';
import {WardenPatrol} from './warden-patrol.ts';
import {AbilityTransforms,type TransformContext} from './ability-transforms.ts';
import {hasTalent} from './class-talents.ts';
import {fieldPosition} from './field-follow.ts';
import {phaseBreakPoints} from './phase-break-layout.ts';
import { BrutalVolley } from './brutal-volley.ts';
import { encounterAssists, phaseShieldBreak, encounterPhases, bossPatternPhase, encounterVariant, variantRules } from './encounter-policy.ts';
import {combatReviveAllowed,revivedHealth,revivalShield,passiveRegenerationMultiplier,selfReviveAllowed,selfReviveCharges,maximumPersonalShield,startingShieldFraction} from './recovery-policy.ts';
import {smallWakesIds} from './small-wakes-director.ts';
import {bossBorderObstacles,bossFloorPosition,bossMovementBounds} from './boss-body-bounds.ts';
import { earlyWatchBossIds, earlyWatchMovement } from './early-watch-director.ts';
import { constablePattern, moveConstable } from './constable-signature.ts';
import { freshProgress, validProgress, type RunProgress } from './run-progress.ts';
import {
  bossThreat,
  classifiedContract,
  rankedThreatCandidates,
  threatHealth,
  threatPressure,
  threatBounty,
} from './boss-threat.ts';
import { finalBossIds, endlessSolids, leaveMovingBlocks } from './endless-director.ts';
import { EndlessSchedule, validEndlessHistory, routeBossIds } from './endless-schedule.ts';
import { raidBossIds, raidMovement } from './raid-director.ts';
import {
  districtMovement,
  districtBossIds,
  freshTerrain,
  type TerrainStatus,
} from './district-director.ts';
// Shared authoritative first-playable rules. Phaser, networking and clocks stay outside this module.
import catalog from '../../content/catalog.json' with { type: 'json' };
import {
  HZ,
  DT,
  CONTENT_REVISION,
  PROTOCOL,
  idleInput,
  validInput,
  validCommand,
  implementedClassIds,
  implementedModeIds,
  type ModeId,
  type ClassId,
  type BossId,
  type InputFrame,
  type Phase,
  type Shot,
  type Warning,
  type Field,
  type Event,
  type Command,
  type Contract,
  type Result,
  type SupplySlot,
} from './protocol.ts';
import {
  moveBody,
  segmentCircle,
  segmentCircleXY,
  segmentRect,
  distance,
  clamp,
  SpatialGrid,
} from './geometry.ts';
import { runtimeArena } from './arena-layouts.ts';
import { Random } from './random.ts';
import { clerkAppealRules } from './clerk-appeal.ts';
import { migratePracticeBoundary } from './practice-migration.ts';
import { Minions, type MinionSpawn } from './minions.ts';
import { BossDirector, type SignatureContext } from './boss-director.ts';
import {specializationSpRequired} from './engineer-pathways.ts';
import { conflictingSkill } from './skill-conflicts.ts';
import { ClassKits, constructHit, type Construct, type KitContext } from './class-kits.ts';
import { leaveClosingGates } from './civic-director.ts';
import {
  WardenClock,
  WARDEN_SIGNATURE,
  wardenCanHit,
  type WardenSample,
} from './warden-signature.ts';
const constructOrder = (a: Construct, b: Construct) => a.id - b.id;
export const data = catalog;
const ticks = (s: number) => Math.ceil(s * HZ);
const rule = data.rules;
export const arena = data.arenas.find((x) => x.id === 'gatehouse')!;
export const implementedBossIds: readonly BossId[] = [
  ...smallWakesIds,
  ...earlyWatchBossIds,
  'constable',
  'lantern-warden',
  'courier',
  'ratcatcher',
  'quarantine-clerk',
  'tollkeeper',
  'chain-marshal',
  'gate-widow',
  'black-ambulance',
  'matron',
  'alchemist',
  'bellringer',
  'stitchwright',
  'glass-surgeon',
  'ash-baker',
  'sluice-keeper',
  'stationmaster',
  'lamplighter',
  'anatomist',
  'plague-gardener',
  'choir',
  'red-abbess',
  'vesper-judge',
  ...districtBossIds,
  ...raidBossIds,
  ...finalBossIds,
];
export type Settings = {
  storyChapterId?:typeof openingChapterId;
  freePlay?:FreePlayOptions;
  runId: string;
  seed: number;
  mode: ModeId;
  difficulty: string;
  maxPlayers: number;
  openingBossId: BossId;
  openingArenaId: string;
  arenaSelection: ArenaSelection;
};
export type Player = {
  progress: RunProgress;
  terrain: TerrainStatus;
  id: string;
  name: string;
  classId: ClassId;
  x: number;
  y: number;
  oldX: number;
  oldY: number;
  aim: number;
  health: number;
  maxHealth: number;
  shield: number;
  status: 'active' | 'downed' | 'eliminated' | 'waiting';
  connected: boolean;
  lastSeen: number;
  expired: boolean;
  ack: number;
  lastInputAt: number;
  input: InputFrame;
  pending: InputFrame[];
  weapon: string;
  ammo: number;
  reloadAt: number;
  fireAt: number;
  wasFiring: boolean;
  dodgeAt: number;
  dodgeCharges:number;
  dodgeMaximum:number;
  sprintStamina:number;
  sprintRecoveryAt:number;
  sprintExhausted:boolean;
  sprinting:boolean;
  dodgeInputDown?:boolean;dodgeSteered?:boolean;dodgeControlUntil?:number;
  dashUntil: number;
  invulnerableUntil: number;
  dashX: number;
  dashY: number;
  qAt: number;
  eAt: number;
  ultimateAt: number;
  channelUntil: number;
  slowUntil: number;
  poisonUntil: number;
  poisonNextAt: number;
  poisonDamage: number;
  downUntil: number;
  reviveTarget: string;
  reviveProgress: number;
  selfRevives: number;
  coins: number;
  incomeGranted: number;
  totalSp: number;
  skills: string[];
  upgrades: Record<string, number>;
  supplies: SupplySlot[];
  supplyAt: number;
  adrenalineUntil: number;
  braceUntil: number;
  overdriveUntil: number;
  supplyShield: number;
  supplyShieldUntil: number;
  damageTaken: number;
  damageDealt: number;
  healing: number;
  eligible: boolean;
};
export type Boss = {
  id: BossId;
  hurtAt: number;
  defeatedAt: number;
  castAt: number;
  castReleaseAt: number;
  castEndsAt: number;
  variant: 'normal' | 'brutal' | 'crazed';
  x: number;
  y: number;
  health: number;
  maxHealth: number;
  phase: number;
  threat: number;
  deadline: number;
  staggerUntil: number;
  vulnerableUntil: number;
};
export type Stats = {
  health: number;
  speed: number;
  armor: number;
  damage: number;
  fireRate: number;
  magazine: number;
  reload: number;
  cooldown: number;
  ultimateCooldown: number;
  ability: number;
  crit: number;
  critMultiplier: number;
  pierce: number;
  regen: number;
  reviveRate: number;
  dodgeCooldown: number;
  extraShots: number;
  effects: Record<string, number>;
};
export class Game {
  readonly settings: Settings;
  readonly players = new Map<string, Player>();
  readonly shots = new Map<number, Shot>();
  readonly minions = new Minions();
  readonly director = new BossDirector();
  readonly brutalVolley = new BrutalVolley();
  readonly variantPressure = new VariantPressure();
  readonly completedBossForms = new Map<BossId, 'normal'|'brutal'|'crazed'>();
  private phaseAttackReadyAt = 0;
  private arenaHazardAt = 0;
  private lavaHitAt = new Map<string,number>();
  bossCues() {
    const lava = this.phase === 'combat' ? this.arena.lavaPits.map((pit,i)=>({
      ...pit,kind:'arena-lava' as const,id:-(i+1),at:this.arenaHazardAt,until:Number.MAX_SAFE_INTEGER,
    })) : [];
    return [...this.director.cues(),...this.brutalVolley.cues(),...this.variantPressure.cues(),...this.wardenPatrol.cues(),...lava];
  }
  readonly interceptor = new TankInterceptor(()=>this.id(),event=>{
    const sounds:Record<string,string>={armed:'tank-intercept-set',ready:'tank-intercept-ready',launched:'tank-intercept-launch','manual-brake':'tank-intercept-brake','walk-brake':'tank-intercept-brake','blocked-ground':'tank-intercept-blocked','blocked-shot':'tank-intercept-impact','reversed-crossing':'tank-intercept-return','offset-launched':'tank-intercept-offset'};
    const id=sounds[event.kind];
    if(id&&!this.events.some(e=>e.type==='sound'&&e.id===id&&e.owner===event.owner))this.events.push({type:'sound',id,owner:event.owner,x:event.x,y:event.y});
  });
  readonly fieldSurgery = new FieldSurgery();
  private readonly rapidResponse = new RapidResponse();
  private readonly preventiveCare = new PreventiveCare();
  private readonly pivotSigil = new PivotSigil();
  private readonly waymarkReturn = new WaymarkReturn();
  private readonly fuseSeal = new FuseSeal();
  private readonly calledOpening = new CalledOpening();
  private readonly slipRoute = new SlipRoute();
  private readonly crossingWrit = new CrossingWrit();
  private readonly bastion = new TankBastion(() => this.id());
  readonly classKits = new ClassKits();
  readonly bard = new BardKit();
  readonly sword = new SwordsmanKit();
  readonly retinue = new SummonerKit();
  readonly ranger = new RangerKit();
  readonly alchemy = new AlchemistKit();
  readonly skirmisher = new SoldierSkirmisher();
  readonly flak = new HeavyFlak(heavyFlakRules);
  readonly traverse = new HeavyTraverse();
  readonly linework = new HeavyLinework();
  readonly sniper = new SoldierSniper();
  readonly grenadier = new SoldierGrenadier();
  readonly marksman = new SoldierMarksman();
  kitStatus(id:string){return {...this.medicStatus(id),...this.magePivotStatus(id),...this.mageSpatialStatus(id),...this.mageFuseStatus(id),...this.assassinDuelStatus(id),...this.assassinSlipStatus(id),...this.assassinWritStatus(id),...this.bastionStatus(this.players.get(id)),...this.classKits.status(id,this.combatTick),...(this.players.get(id)?.classId==='tank'?this.interceptor.ownerStatus(this.players.get(id)!,{tick:this.combatTick,playerRadius:rule.playerRadius,bounds:this.arena.bounds,obstacles:this.obstacles,lavaPits:this.arena.lavaPits},this.classKits.tankWallCarried(id,this.combatTick),this.phase==='combat'):{}),...(this.players.get(id)?.classId==='tank'?this.classKits.bulwarkStatus(this.players.get(id)!,{tick:this.combatTick,bounds:this.arena.bounds,obstacles:this.obstacles,lavaPits:this.arena.lavaPits}):{}),...(this.players.get(id)?.classId==='heavy'&&this.players.get(id)?.skills.includes(lineworkIds.entry)?this.lineworkStatus(this.players.get(id)!):{}),...(this.players.get(id)?.classId==='heavy'&&this.players.get(id)?.skills.includes(traverseIds.entry)?this.traverse.status(this.players.get(id)!,this.combatTick):{}),...(this.players.get(id)?.classId==='heavy'&&this.players.get(id)?.skills.includes(flakIds.entry)?this.flak.status(this.players.get(id),this.combatTick):{}),...(this.players.get(id)?.classId==='soldier'?{...this.skirmisher.status(id),...(this.players.get(id)?.skills.includes(sniperId)?this.sniper.status(this.players.get(id),this.combatTick):{}),...(this.players.get(id)?.skills.includes(grenadierIds.entry)?this.grenadier.status(this.players.get(id),this.grenadierContext()):{}),...(this.players.get(id)?.skills.includes(marksmanId)?this.marksman.status(this.players.get(id),this.combatTick):{}),soldierMagazineCapacity:this.stats(this.players.get(id)!).magazine}:{}),...(this.players.get(id)?.classId==='alchemist'?{...this.alchemy.status(id,this.combatTick,this.alchemyOptions(this.players.get(id)!)),alchemySamplesCapacity:this.stats(this.players.get(id)!).magazine,...this.alchemyTechniqueStatus(this.players.get(id)!)}:{}),...(this.players.get(id)?.classId==='ranger'?{...this.ranger.status(id,this.combatTick,this.rangerOptions(this.players.get(id)!)),rangerQuiverCapacity:this.stats(this.players.get(id)!).magazine,...this.rangerSightStatus(this.players.get(id)!),...this.rangerTrackerStatus(this.players.get(id)!),...this.rangerFieldStatus(this.players.get(id)!)}:{}),...this.bardStatus(id),...this.swordsmanStatus(id),...this.summonerStatus(id)};}
  readonly transforms = new AbilityTransforms();
  classCues(){return [...(this.phase==='combat'?this.fieldSurgery.cues(this.combatTick):[]),...(this.phase==='combat'?this.rapidResponse.cues(this.combatTick):[]),...(this.phase==='combat'?this.preventiveCare.cues({players:this.players,tick:this.combatTick}):[]),...(this.phase==='combat'?[...this.pivotSigil.cues(),...this.waymarkReturn.cues(),...this.fuseSeal.cues(),...this.calledOpening.cues(),...(this.crossingWrit.active?this.crossingWrit.cues(this.crossingWritWorld()):[])]:[]),...(this.phase==='combat'?this.bastion.cues(this.combatTick):[]),...this.interceptor.cues(this.roster(),this.combatTick,this.phase==='combat'),...this.flak.cues(),...this.sniper.cues(this.roster()),...this.grenadier.cues(this.roster()),...this.marksman.cues(),...this.skirmisher.cues(this.roster()),...this.classKits.cues(),...this.transforms.cues(),...this.bard.cues(),...this.bard.conductorCues(),...this.bard.lament.cues(),...this.bard.misdirection.cues(),...this.sword.cues(this.roster(),this.combatTick),...(this.phase==='combat'?[...this.sword.measured.cues(this.combatTick),...this.sword.counterstroke.cues(this.players,this.combatTick),...this.sword.pursuit.cues(this.players,this.combatTick)]:[]),...(this.phase==='combat'?[...this.retinue.cohortCues(this.combatTick),...this.retinue.bondCues(this.combatTick,this.players),...this.retinue.formationCues(this.combatTick)]:[]),...this.ranger.cues(this.rangerContext()),...this.ranger.sightCues(this.rangerContext()),...this.alchemy.cues(this.alchemyContext())];}
  private aimTargets(wardsOnly=true){const real=this.roster().filter(p=>p.status==='active'&&!this.classKits.untargetable(p.id,this.combatTick));return [...real,...this.classKits.decoyTargets(this.roster(),this.combatTick),...this.retinueTargets(wardsOnly)];}
  private hurtTarget(id: string, amount: number, contact?: 'direct') {
    const player = this.players.get(id);
    if (player) {
      if (contact === 'direct') this.directHostileHit(player, amount);
      else this.damage(player, amount);
    } else if (/^retinue:\d+$/.test(id)) this.retinue.hit(Number(id.slice(8)), amount, this.combatTick);
    else this.classKits.hitDecoy(id, amount);
  }
  private directHostileHit(player: Player, amount: number) {
    const before = player.health;
    this.damage(player, amount);
    if (this.preventiveCare.active && player.health < before) {
      this.preventiveCare.hostileImpact(player, before - player.health, this.precautionWorld());
    }
  }
  private bossPrevious = { x: 800, y: 250 };
  private shotEffects = new Map<
    number,
    { slowTicks: number; slowMultiplier: number; rangeRemaining: number }
  >();
  private shotHits = new Map<number, Set<number>>();
  readonly warnings: Warning[] = [];
  private sawGenericFan = false;
  readonly fields: Field[] = [];
  readonly mutations: { id: string; remaining: number }[] = [];
  readonly rng: Random;
  tick = 0;
  combatTick = 0;
  phase: Phase = 'lobby';
  phaseEnds = 0;
  encounter = 0;
  peakPlayers = 0;
  accords = 0;
  timeouts = 0;
  readonly endless = new EndlessSchedule();
  extensionParticipants: string[] = [];
  secretStatus: 'locked' | 'offered' | 'declined' | 'active' | 'cleared' | 'failed' = 'locked';
  campaignBank: null | {
    runId: string;
    mode: ModeId;
    difficulty: string;
    encounters: number;
    accords: number;
    combatTick: number;
    timeouts: number;
    bankedAt: number;
  } = null;
  boss: Boss = {
    id: 'constable',
    hurtAt: -100,
    defeatedAt: 0,
    castAt: 0,
    castReleaseAt: 0,
    castEndsAt: 0,
    variant: 'normal',
    x: 800,
    y: 250,
    health: 1,
    maxHealth: 1,
    phase: 0,
    threat: 1,
    deadline: 0,
    staggerUntil: 0,
    vulnerableUntil: 0,
  };
  accord: {
    until: number;
    progress: number;
    required: number;
    channelTicks: number;
    points: { x: number; y: number }[];
  } | null = null;
  mutationCards: string[] = [];
  contractCards: Contract[] = [];
  storyChoices:number[]=[];
  readonly votes = new Map<string, number>();
  private nextId = 1;
  testingModified = false;
  private skirmish:WardSkirmish|undefined;
  private chapterState:StoryChapter|undefined;
  private training = new Map<string,StoryTraining>();
  private trainingShots = new Map<number,TrainingEventKind>();
  private readonly writPrimaryShots = new Map<number, number>();
  private bardPrimaryShots = new Map<number, BardPrimaryNote>();
  private summonerPrimaryShots = new Set<number>();
  private retinueShots = new Map<number,{unit:number;x:number;y:number}>();
  private alchemyPrimaryShots = new Set<number>();
  private rangerShots = new Map<number,{ x: number; y: number; track?: TrackArrow }>();
  private practiceEncounter = '';
  private wardPatients = new Map<string,{owner:string;x:number;y:number;health:number;maxHealth:number}>();
  get chapter():StoryChapterState|undefined {return this.chapterState?.snapshot();}
  trainingFor(id:string):StoryTrainingState|undefined {return this.training.get(id)?.snapshot();}
  get patients(){return [...this.wardPatients.values()].map(p=>({...p}));}
  get objective():SkirmishView|undefined {return this.skirmish?.view();}
  get customized(){return customizedFreePlay(this.settings.freePlay);}
  get bossDeadlineMultiplier(){return this.chapterState?data.storyChapters[0].bossDeadlineMultiplier:this.settings.freePlay?.bossDeadlineMultiplier??1;}
  scoreObserver?: { start(game: Game): void; damage(id: string, hp: number): void; clear(game: Game): void };
  private freeShots: Shot[] = [];
  private hostileShots = 0;
  private spawns: Shot[] = [];
  private removals: number[] = [];
  private events: Event[] = [];
  private grid = new SpatialGrid<Player>();
  private projectilePlayers: Player[] = [];
  private constructGrid = new SpatialGrid<Construct>();
  private projectileConstructs: Construct[] = [];
  private retinueGrid = new SpatialGrid<SummonEntity>();
  private projectileRetinue: SummonEntity[] = [];
  private collisionHits: { time: number; minionId?: number; weakId?: number }[] = [];

  private attackAt = [0, 0];
  readonly completedBossIds = new Set<BossId>();
  signatures: WardenSample[] = [];
  private readonly wardenPatrol = new WardenPatrol();
  private wardenHitAt = new Map<string, number>();
  private transactions = new Map<string, Map<string, { request: string; result: Result }>>();
  private statsCache = new Map<string, Stats>();
  private healOnHitAt = new Map<string, number>();
  private selectedContract: Contract = {
    id: 'initial',
    bossId: 'constable',
    threat: 1,
    risk: 0,
    bounty: 1,
    recommendedRating: 1,
  };
  private currentArenaId: string;
  // The second argument is an in-process compatibility path for issued prototype saves.
  // Fresh clients/rooms never supply it: Story starts the chapter system by default.
  constructor(settings: Partial<Settings> = {}, restoreLegacyStory = false) {
    if(settings.mode==='story'&&settings.storyChapterId===undefined&&!restoreLegacyStory)settings={...settings,storyChapterId:openingChapterId};
    if(settings.storyChapterId!==undefined && (settings.storyChapterId!==openingChapterId || settings.mode!=='story'))throw Error('Invalid story chapter');
    if(settings.freePlay!==undefined&&(!validFreePlay(settings.freePlay)||settings.mode==='story'))throw Error('Invalid Free Play settings');
    this.settings = {
      ...(settings.storyChapterId?{storyChapterId:settings.storyChapterId}:{}),
      ...(settings.freePlay?{freePlay:{...settings.freePlay}}:{}),
      runId: settings.runId ?? 'simulation-' + (settings.seed ?? 1).toString(36),
      seed: settings.freePlay?.seed ?? settings.seed ?? 1,
      mode: settings.mode ?? 'short',
      difficulty: settings.difficulty ?? 'normal',
      maxPlayers: settings.maxPlayers ?? (settings.mode === 'raid' ? 16 : 8),
      openingBossId:
        settings.freePlay?.openingBossId ?? settings.openingBossId ?? (settings.mode === 'raid' ? 'chain-colossus' : 'constable'),
      openingArenaId:
        settings.openingArenaId ?? (settings.mode === 'raid' ? 'ossuary-works' : 'gatehouse'),
      arenaSelection: settings.arenaSelection ?? (settings.openingArenaId ? 'fixed' : 'route'),
    };
    if(this.settings.freePlay?.scenarioId){if(this.settings.mode!=='short')throw Error('Invalid skirmish mode');this.settings.openingBossId='constable';this.settings.openingArenaId='triage-yard';this.settings.arenaSelection='fixed';this.skirmish=new WardSkirmish();}
    if(this.settings.mode==='story'){this.settings.openingBossId='constable';this.settings.openingArenaId='gatehouse';this.settings.arenaSelection='route';}
    if(this.settings.storyChapterId)this.chapterState=new StoryChapter();
    if (
      typeof this.settings.runId !== 'string' ||
      !/^[A-Za-z0-9_-]{1,100}$/.test(this.settings.runId) ||
      !implementedBossIds.includes(this.settings.openingBossId) ||
      !implementedModeIds.includes(this.settings.mode) ||
      !data.arenas.some((a) => a.id === this.settings.openingArenaId) ||
      !arenaSelections.includes(this.settings.arenaSelection) ||
      !data.difficulties.some((d) => d.id === this.settings.difficulty) ||
      !Number.isInteger(this.settings.maxPlayers) ||
      this.settings.maxPlayers < 1 ||
      this.settings.maxPlayers > 50
    )
      throw Error('Invalid simulation settings');
    this.selectedContract = {
      ...this.selectedContract,
      ...classifiedContract(this.settings.openingBossId,encounterVariant(this.settings.difficulty,this.settings.freePlay?.variant)),
    };
    this.boss.threat = bossThreat(this.settings.openingBossId).level;
    this.boss.id = this.settings.openingBossId;
    if (this.boss.id === 'uncounted') {
      this.secretStatus = 'active';
      this.selectedContract.threat = 11;
      this.boss.threat = 11;
    }
    this.rng = new Random(this.settings.seed);
    this.currentArenaId = selectedArenaId(this.settings, 0);
  }
  get arena() {
    return runtimeArena(this.currentArenaId, this.settings.difficulty);
  }
  get obstacles() {
    const gates = this.director.solids(this.combatTick);
    return gates.length ? [...this.arena.obstacles, ...gates] : this.arena.obstacles;
  }
  private get bossObstacles() {
    return [...this.obstacles,...bossBorderObstacles(this.boss.id,this.arena.bounds,this.bossDefinition().radius)];
  }
  get difficulty() {
    return data.difficulties.find((d) => d.id === this.settings.difficulty)!;
  }
  skillCost(id: string) {
    return allSkills.find((s) => s.id === id)?.cost ?? 0;
  }
  private id() {
    return this.nextId++;
  }
  addPlayer(id: string, name: string, classId: ClassId): Player {
    if (['secretOffer', 'victory', 'defeat'].includes(this.phase))
      throw Error('Expedition has ended');
    if (this.players.has(id)) throw Error('Duplicate player');
    this.pruneExpired();
    if (this.players.size >= this.settings.maxPlayers) throw Error('Room full');
    if (!implementedClassIds.includes(classId))
      throw Error('Class is not implemented in this milestone');
    const cl = data.classes.find((c) => c.id === classId)!;
    const p: Player = {
      progress: freshProgress(),
      id,
      name:
        name
          .normalize('NFC')
          .replace(/[\p{Cc}\p{Cf}]/gu, '')
          .slice(0, 24) || 'Survivor',
      classId,
      x: this.arena.playerSpawn.x + ((this.players.size % 8) - 3.5) * 30,
      y: this.arena.playerSpawn.y + Math.floor(this.players.size / 8) * 15,
      oldX: 0,
      oldY: 0,
      aim: -Math.PI / 2,
      health: cl.health,
      maxHealth: cl.health,
      shield: 0,
      status: this.phase === 'combat' ? 'waiting' : 'active',
      connected: true,
      lastSeen: this.tick,
      expired: false,
      ack: 0,
      lastInputAt: this.tick,
      input: idleInput(),
      pending: [],
      weapon: cl.weapon,
      ammo: 0,
      reloadAt: 0,
      fireAt: 0,
      wasFiring: false,
      dodgeAt: 0,
      dodgeCharges:1,dodgeMaximum:1,sprintStamina:100,sprintRecoveryAt:0,sprintExhausted:false,sprinting:false,
      dodgeInputDown:false,dodgeSteered:false,dodgeControlUntil:0,
      dashUntil: 0,
      invulnerableUntil: 0,
      dashX: 0,
      dashY: -1,
      qAt: 0,
      eAt: 0,
      ultimateAt: 0,
      channelUntil: 0,
      slowUntil: 0,
      poisonUntil: 0,
      poisonNextAt: 0,
      poisonDamage: 0,
      terrain: freshTerrain(),
      downUntil: 0,
      reviveTarget: '',
      reviveProgress: 0,
      selfRevives: selfReviveCharges(this.settings.difficulty,classId),
      coins: this.incomeBudget(this.encounter),
      incomeGranted: this.incomeBudget(this.encounter),
      totalSp: this.skillBudget(this.encounter),
      skills: [],
      upgrades: {},
      supplies: Array.from({ length: 3 }, () => ({ id: '', count: 0 })),
      supplyAt: 0,
      adrenalineUntil: 0,
      braceUntil: 0,
      overdriveUntil: 0,
      supplyShield: 0,
      supplyShieldUntil: 0,
      damageTaken: 0,
      damageDealt: 0,
      healing: 0,
      eligible: false,
    };
    p.oldX = p.x;
    p.oldY = p.y;
    this.players.set(id, p);
    if(this.chapterState)this.training.set(id,new StoryTraining(id,classId));
    p.ammo = this.stats(p).magazine;
    this.peakPlayers = Math.max(this.peakPlayers, this.players.size);
    return p;
  }
  setConnected(id: string, connected: boolean) {
    if(!connected){this.bastion.remove(id);this.fieldSurgery.drop(id);this.rapidResponse.drop(id);this.preventiveCare.drop(id);this.pivotSigil.drop(id);this.waymarkReturn.drop(id);this.fuseSeal.drop(id);this.calledOpening.drop(id);this.slipRoute.drop(id);this.crossingWrit.drop(id);this.bard.dropConductor(id);this.bard.lament.drop(id);this.bard.misdirection.drop(id);this.sword.measured.drop(id);this.sword.counterstroke.drop(id);this.sword.lowerReplyGuard(id);this.sword.pursuit.drop(id);}
    if(!connected)this.interceptor.forget(id,this.players.get(id),this.combatTick);
    if(!connected)this.classKits.dropTankWall(id);
    if(!connected)this.skirmisher.remove(id);
    if(!connected)for(const shotId of this.sniper.cancelOwner(id)){const shot=this.shots.get(shotId);if(shot)this.removeShot(shot);}
    if(!connected)for(const shotId of this.grenadier.cancelOwner(id)){const shot=this.shots.get(shotId);if(shot)this.removeShot(shot);}
    if(!connected)for(const shotId of this.marksman.cancelOwner(id)){const shot=this.shots.get(shotId);if(shot)this.removeShot(shot);}
    if(!connected)this.traverse.cancelOwner(id,this.traverseAuthority());
    if(!connected)this.linework.dropOwner(id,{shot:id=>this.shots.get(id),remove:s=>this.removeShot(s)});
    if(!connected)for(const shotId of this.flak.cancelOwner(id)){const shot=this.shots.get(shotId);if(shot)this.removeShot(shot);}
    if(!connected){this.clearOwnerRetinue(id);this.clearOwnerRanger(id);this.clearOwnerAlchemy(id);}
    const p = this.players.get(id);
    if (!p) return;
    p.connected = connected;
    p.lastSeen = this.tick;
    p.pending = [];
    p.input = idleInput();
    p.reviveProgress = 0;
    if (connected) {
      p.expired = false;
      p.lastInputAt = this.tick;
    }
  }
  clearInputs() {
    for (const p of this.players.values()) {
      p.ack = p.pending.at(-1)?.sequence ?? p.ack;
      p.pending = []; p.input = {...idleInput(), sequence: p.ack, aim: p.aim}; p.wasFiring = false;
      p.lastInputAt = this.tick; p.reviveProgress = 0; p.reviveTarget = '';
    }
  }
  submitInput(id: string, input: unknown): boolean {
    const p = this.players.get(id);
    if (
      !p?.connected ||
      !validInput(input) ||
      input.sequence <= p.ack ||
      input.sequence - p.ack > 4096
    )
      return false;
    if (p.pending.length && input.sequence <= p.pending.at(-1)!.sequence) return false;
    p.pending.push({ ...input });
    if (p.pending.length > 4) p.pending.shift();
    p.lastInputAt = this.tick;
    return true;
  }
  private get routeLength() {
    if(this.chapterState)return 3;
    return data.modes.find((m) => m.id === this.settings.mode)!.encounters ?? Infinity;
  }
  private skillBudget(j: number) {
    if(this.chapterState)return 0;
    if (this.secretStatus === 'active' && this.boss.id === 'uncounted') return 27;
    if (this.settings.mode === 'raid')
      return data.modes.find((m) => m.id === 'raid')!.skillBudgets![Math.min(j, 2)];
    return this.settings.mode === 'endless'
      ? 3 + Math.floor((24 * Math.min(j, 9)) / 9)
      : 3 + Math.floor((24 * Math.min(j, this.routeLength - 1)) / (this.routeLength - 1));
  }
  private incomeBudget(j: number) {
    if(this.chapterState){const economy=data.storyChapters[0].economy;return Math.floor((economy.startingCoins+economy.coinsPerObjective*Math.min(j,economy.maximumObjectives))*this.difficulty.coins);}
    if (this.settings.mode === 'raid')
      return Math.floor(
        data.modes.find((m) => m.id === 'raid')!.coinIncomeBudgets![Math.min(j, 2)] *
          this.difficulty.coins,
      );
    const denominator = this.settings.mode === 'endless' ? 9 : this.routeLength - 1;
    // Multiply integer encounter counts before division: (11/15)*2280 loses a coin.
    return Math.floor(
      (120 + (2280 * Math.min(j, denominator)) / denominator) * this.difficulty.coins,
    );
  }
  stats(p: Player): Stats {
    const cached = this.statsCache.get(p.id);
    if (cached) return cached;
    const cl = data.classes.find((c) => c.id === p.classId)!,
      w = data.weapons.find((w) => w.id === p.weapon)!;
    const effects: Record<string, number> = {};
    for (const id of p.skills) {
      const sk = skillFor(id,p.classId)!;
      for (const [k, v] of Object.entries(sk.effects)) effects[k] = (effects[k] ?? 0) + v;
    }
    for (const u of data.upgrades)
      effects[u.effect] = (effects[u.effect] ?? 0) + (p.upgrades[u.id] ?? 0) * u.amount;
    const s: Stats = {
      health: cl.health + (effects.maxHealth ?? 0),
      speed: cl.speed * (1 + (effects.moveSpeed ?? 0)),
      armor: clamp(effects.armor ?? 0, 0, 0.65),
      damage: clamp(1 + (effects.weaponDamage ?? 0), 0.35, 4),
      fireRate: clamp(1 + (effects.fireRate ?? 0), 0.35, 2.5),
      magazine: Math.max(1, w.magazine + (effects.magazine ?? 0)),
      reload: clamp(1 - (effects.reloadReduction ?? 0), 0.4, 2),
      cooldown: clamp(1 - (effects.cooldownReduction ?? 0), 0.4, 1.6),
      ultimateCooldown: Math.max(0.6, 1 - (effects.ultimateCooldownReduction ?? 0)),
      ability: 1 + (effects.abilityPotency ?? 0),
      crit: clamp(0.05 + (effects.criticalChance ?? 0), 0, 1),
      critMultiplier: 1.5 + (effects.criticalMultiplier ?? 0),
      pierce: w.pierce + Math.floor(effects.pierce ?? 0),
      regen: (effects.regeneration ?? 0)*passiveRegenerationMultiplier(this.settings.difficulty),
      reviveRate: 1 + (effects.reviveRate ?? 0),
      dodgeCooldown: 1 + (effects.dodgeCooldown ?? 0),
      extraShots: Math.floor(effects.extraShots ?? 0),
      effects,
    };
    for (const active of this.mutations) {
      const m = data.mutations.find((m) => m.id === active.id)!;
      for (const [k, v] of Object.entries(m.modifiers)) {
        if (k === 'damage') s.damage *= v;
        else if (k === 'maxHealth') s.health *= v;
        else if (k === 'fireRate') s.fireRate *= v;
        else if (k === 'moveSpeed') s.speed *= v;
        else if (k === 'reloadTime') s.reload *= v;
        else if (k === 'cooldown') s.cooldown *= v;
        else if (k === 'armor') s.armor += v;
        else if (k === 'abilityPotency') s.ability *= v;
        else if (k === 'extraShots') s.extraShots += v;
        else if (k === 'dodgeCooldown') s.dodgeCooldown *= v;
        else if (k === 'magazine') s.magazine *= v;
      }
    }
    s.damage = clamp(s.damage, 0.35, 4);
    s.fireRate = clamp(s.fireRate, 0.35, 2.5);
    s.reload = clamp(s.reload, 0.4, 2);
    s.cooldown = clamp(s.cooldown, 0.4, 1.6);
    s.armor = clamp(s.armor, 0, 0.65);
    s.health = clamp(s.health, cl.health * 0.3, cl.health * 2.5);
    s.speed = clamp(s.speed, cl.speed * 0.55, cl.speed * 1.65);
    s.extraShots = clamp(s.extraShots, 0, 3);
    s.magazine = Math.max(1, Math.floor(s.magazine));
    s.ability = clamp(s.ability, 0.5, 2);
    s.dodgeCooldown = clamp(s.dodgeCooldown, 0.4, 1.6);
    this.statsCache.set(p.id, s);
    return s;
  }
  maximumShield(p:Player){return maximumPersonalShield(this.settings.difficulty,p.maxHealth,p.classId,this.stats(p).effects.shieldCapacity??0);}
  movementSpeed(p: Player) {
    const base = data.classes.find((c) => c.id === p.classId)!.speed;
    const braced = this.combatTick < p.braceUntil;
    const overdrive = this.combatTick < p.overdriveUntil;
    const penalty = Math.min(braced ? 0.6 : 1, overdrive ? 0.65 : 1);
    return (
      penalty * this.sword.movement(p.id,this.combatTick) * this.ranger.movement(p.id,this.combatTick) * this.alchemy.movement(p.id,this.combatTick) *
      Math.min(
        base * 1.65,
        this.stats(p).speed *
          (this.combatTick < p.adrenalineUntil
            ? 1 + data.supplies.find((s) => s.id === 'adrenaline')!.amount
            : 1),
      )
    );
  }
  transact(id: string, request: unknown): Result {
    const p = this.players.get(id);
    if (!p?.connected || !validCommand(request)) return { ok: false, reason: 'invalidRequest' };
    let history = this.transactions.get(id);
    if (!history) {
      history = new Map();
      this.transactions.set(id, history);
    }
    const serialized = JSON.stringify(request),
      old = history.get(request.id);
    if (old)
      return old.request === serialized ? old.result : { ok: false, reason: 'duplicateRequest' };
    const result = this.purchase(p, request);
    history.set(request.id, { request: serialized, result });
    if (history.size > 256) history.delete(history.keys().next().value!);
    return result;
  }
  private purchase(p: Player, r: Command): Result {
    if (!['lobby', 'shop'].includes(this.phase)) return { ok: false, reason: 'shopClosed' };
    if(r.kind==='study'||r.kind==='prepare'){
      const training=this.training.get(p.id),chapter=this.chapter;
      if(!training||chapter?.stage!=='prepare'||chapter.completedNodes.length<1)return {ok:false,reason:'lessonUnavailable'};
      const allowed=r.kind==='study'?training.study(r.item):training.prepare(r.item);
      if(!allowed)return {ok:false,reason:'proofRequired'};
      p.skills=training.snapshot().prepared;
      this.statsCache.delete(p.id);this.votes.delete(p.id);
      return {ok:true};
    }
    if(this.chapterState&&r.kind==='skill')return {ok:false,reason:'storyLearningRequired'};
    let price = 0;
    if (r.kind === 'weapon') {
      const w = data.weapons.find((w) => w.id === r.item && w.classId === p.classId);
      if (!w || p.weapon === w.id) return { ok: false, reason: 'incompatibleItem' };
      price = w.price;
      if (p.coins < price) return { ok: false, reason: 'insufficientCoins' };
      p.weapon = w.id;
    } else if (r.kind === 'upgrade') {
      const u = data.upgrades.find((u) => u.id === r.item);
      if (!u) return { ok: false, reason: 'incompatibleItem' };
      const level = p.upgrades[u.id] ?? 0;
      if (level >= u.maximum) return { ok: false, reason: 'upgradeMaximum' };
      price = u.basePrice + level * u.priceStep;
      if (p.coins < price) return { ok: false, reason: 'insufficientCoins' };
      p.upgrades[u.id] = level + 1;
    } else if (r.kind === 'supply') {
      const supply = data.supplies.find((s) => s.id === r.item);
      if (!supply) return { ok: false, reason: 'incompatibleItem' };
      if (supply.effect==='revive' && !combatReviveAllowed(this.settings.difficulty,p.classId)) return {ok:false,reason:'revivesDisabled'};
      if (supply.effect==='shield' && !this.maximumShield(p)) return {ok:false,reason:'shieldsDisabled'};
      const slot = p.supplies.find((s) => s.id === supply.id) ?? p.supplies.find((s) => !s.count);
      if (!slot || slot.count >= supply.maximumStack) return { ok: false, reason: 'inventoryFull' };
      price = supply.price;
      if (p.coins < price) return { ok: false, reason: 'insufficientCoins' };
      slot.id = supply.id;
      slot.count++;
    } else {
      const s = skillFor(r.item,p.classId);
      if (conflictingSkill(p.skills,r.item)) return {ok:false,reason:'incompatibleItem'};
      if (this.settings.mode==='story'&&data.specializationSkills.some(s=>s.id===r.item)) return {ok:false,reason:'storyLearningRequired'};
      if (!s || p.skills.includes(s.id) || (s.prerequisite && !p.skills.includes(s.prerequisite)))
        return { ok: false, reason: 'prerequisite' };
      if(p.totalSp<specializationSpRequired(r.item))return {ok:false,reason:'insufficientPoints'};
      if (s.capstone && p.skills.some((id) => allSkills.find((x) => x.id === id)!.capstone))
        return { ok: false, reason: 'capstoneMaximum' };
      const spent = p.skills.reduce((n, id) => n + allSkills.find((s) => s.id === id)!.cost, 0);
      if (spent + s.cost > p.totalSp) return { ok: false, reason: 'insufficientPoints' };
      p.skills.push(s.id);
    }
    p.coins -= price;
    this.statsCache.delete(p.id);
    p.maxHealth = this.stats(p).health;
    p.health = p.maxHealth;
    p.ammo = this.stats(p).magazine;
    p.reloadAt = 0;
    this.limitPersonalShield(p);
    p.dodgeMaximum=dodgeMaximum(p.skills);
    if(this.chapterState)this.votes.delete(p.id);
    return { ok: true };
  }
  vote(id: string, index: number): boolean {
    if(this.chapterState){
      const p=this.players.get(id);
      if(!p?.connected||p.status==='waiting'||!['storyScene','contractVote','shop'].includes(this.phase))return false;
      if(this.phase==='contractVote'?!Number.isInteger(index)||index<0||index>2:index!==1)return false;
      if(this.phase==='shop'&&this.chapterState.nodeIndex===1&&!this.trainingFor(id)?.learned.length)return false;
      this.votes.set(id,index);return true;
    }
    if(this.phase==='storyScene'){const p=this.players.get(id);if(!p?.connected||!p.eligible||p.status==='waiting'||index!==1)return false;this.votes.set(id,1);return true;}
    if (this.phase === 'secretOffer') {
      const p = this.players.get(id);
      if (!p?.connected || !p.eligible || p.status === 'waiting' || (index !== 0 && index !== 1))
        return false;
      this.votes.set(id, index);
      this.resolveSecretOffer(false);
      return true;
    }

    const p = this.players.get(id),
      cards =
        this.phase === 'mutationVote'
          ? this.mutationCards
          : this.phase === 'contractVote'
            ? this.contractCards
            : [];
    if (!p?.connected || !Number.isInteger(index) || index < 0 || index >= cards.length)
      return false;
    this.votes.set(id, index);
    return true;
  }
  private resolveSecretOffer(expired: boolean) {
    const eligible = this.roster().filter((p) => p.connected && p.eligible);
    if (!expired && eligible.some((p) => !this.votes.has(p.id))) return;
    // An early network vote may arrive before the result overlay opens.
    // Keep the fall and its checkpoint attached to the defeated boss.
    // Intermission resolves the stored choices after the last frame.
    if (showingBossDefeat(this.boss, this.tick) &&
        eligible.some((p) => this.votes.get(p.id) === 1)) return;
    this.extensionParticipants = eligible
      .filter((p) => this.votes.get(p.id) === 1)
      .map((p) => p.id);
    if (!this.extensionParticipants.length) {
      this.secretStatus = 'declined';
      this.phase = 'victory';
      this.votes.clear();
      return;
    }
    this.secretStatus = 'active';
    this.selectedContract = {
      id: 'uncounted-extension',
      bossId: 'uncounted',
      subtier: 0,
      threat: 11,
      risk: 0,
      bounty: 1,
      recommendedRating: 1,
      variant: encounterVariant(this.settings.difficulty),
    };
    this.boss.id = 'uncounted';
    this.changePhase('loading', rule.deploymentSeconds);
  }
  private nextEndlessForm(id:BossId):'normal'|'brutal'|'crazed' {
    const done=this.completedBossForms.get(id);
    return done==='brutal'||done==='crazed'?'crazed':done==='normal'||this.completedBossIds.has(id)?'brutal':'normal';
  }
  private winningVote() {
    const counts = [0, 0, 0];
    for (const [id, index] of this.votes) if (this.players.get(id)?.connected) counts[index]++;
    const max = Math.max(...counts);
    return this.rng.shuffle([0, 1, 2].filter((i) => counts[i] === max))[0];
  }
  start(): boolean {
    if (this.phase !== 'lobby' || !this.players.size) return false;
    if(this.chapterState&&!this.chapterState.start([...this.players.values()].filter(p=>p.connected).map(p=>p.id)))return false;
    this.startEncounter();
    return true;
  }
  endEndless(): boolean {
    if (this.settings.mode !== 'endless' || this.encounter < 1
      || !['mutationVote','contractVote','shop','loading'].includes(this.phase)) return false;
    this.phase = 'victory'; this.phaseEnds = 0; this.votes.clear();
    return true;
  }
  endByHost(): boolean {
    if (this.phase === 'victory' || this.phase === 'defeat') return false;
    this.clearInputs(); this.votes.clear();
    if (this.secretStatus === 'active') this.secretStatus = 'failed';
    this.phase = 'defeat'; this.phaseEnds = 0; this.boss.defeatedAt = 0;
    this.chapterState?.fail();this.wardPatients.clear();
    for (const shot of this.shots.values()) if (this.traverse.has(shot.id)||this.flak.has(shot.id)||this.marksman.has(shot.id)||this.grenadier.has(shot.id)||this.sniper.has(shot.id)) this.removeShot(shot);
    this.fieldSurgery.clear();this.rapidResponse.clear();this.preventiveCare.clear();this.pivotSigil.clear();this.waymarkReturn.clear();this.fuseSeal.clear();this.calledOpening.clear();this.slipRoute.clear();this.crossingWrit.clear();this.bastion.clear();this.interceptor.clear(this.roster(),this.combatTick);this.classKits.clear();
    this.bard.clear();this.sword.clear();this.retinue.clear();this.ranger.clear();this.alchemy.clear();this.skirmisher.clear();this.marksman.clear();this.grenadier.clear();this.sniper.clear();this.flak.clear();this.traverse.clear();this.linework.clear({shot:id=>this.shots.get(id),remove:s=>this.removeShot(s)});
    if(this.chapterState){this.skirmish?.fail();this.clearChapterCombat();}
    return true;
  }
  private modifier(key: string) {
    let value = 1;
    for (const a of this.mutations) {
      const m = data.mutations.find((m) => m.id === a.id)!;
      value *= Number((m.modifiers as Record<string, number | undefined>)[key] ?? 1);
    }
    const bounds = (rule.modifierLimits as Record<string, number[]>)[key];
    return bounds ? clamp(value, bounds[0], bounds[1]) : value;
  }
  private roster() {
    return [...this.players.values()].filter((p) => !p.expired && p.status !== 'waiting');
  }
  private bossDefinition(contract = this.selectedContract) {
    return data.bosses.find((boss) => boss.id === (contract.bossId ?? 'constable'))!;
  }
  private healthForRoster(n: number, contract = this.selectedContract) {
    const cycles =
      this.settings.mode === 'endless'
        ? Math.floor(this.encounter / rule.endless.cycleEncounters)
        : 0;
    return (
      rule.bossHealthBase *
      threatHealth(contract.bossId ?? 'constable') *
      (this.bossDefinition(contract).timer / 120) *
      this.bossDefinition(contract).healthFactor *
      (this.settings.mode === 'raid' && this.bossDefinition(contract).route !== 'secret'
        ? 1.25
        : 1) *
      this.difficulty.health *
      (1 + rule.bossHealthAdditionalPlayer * Math.max(0, n - 1)) *
      this.modifier('bossHealth') *
      (1 + cycles * rule.endless.healthGrowthPerCycle) *
      variantRules(contract.variant??'normal').healthMultiplier
    );
  }
  private startEncounter() {
    if(this.chapterState){
      if(this.chapter?.stage==='prepare'&&!this.chapterState.start([...this.players.values()].filter(p=>p.connected&&!p.expired).map(p=>p.id)))return;
      this.skirmish=this.chapterState.nodeIndex===1?new WardSkirmish():undefined;
      this.selectedContract={id:'chapter-'+this.chapterState.nodeIndex,recommendedRating:0,...classifiedContract(this.chapterState.bossId??'constable',encounterVariant(this.settings.difficulty))};
    }
    this.currentArenaId = this.chapterState?.arenaId??selectedArenaId(this.settings, this.encounter, this.secretStatus === 'active' && Boolean(this.campaignBank),this.storyChoices);
    Object.assign(this.selectedContract,classifiedContract(this.selectedContract.bossId??'constable',encounterVariant(this.settings.difficulty,this.selectedContract.variant)));
    this.phaseAttackReadyAt = 0;
    this.variantPressure.reset(this.combatTick);
    this.fieldSurgery.clear();this.rapidResponse.clear();this.preventiveCare.clear();this.pivotSigil.clear();this.waymarkReturn.clear();this.fuseSeal.clear();this.calledOpening.clear();this.slipRoute.clear();this.crossingWrit.clear();this.bastion.clear();this.interceptor.clear(this.roster(),this.combatTick);this.classKits.clear();this.bard.clear();this.sword.clear();this.retinue.clear();this.ranger.clear();this.alchemy.clear();this.skirmisher.clear();this.marksman.clear();this.grenadier.clear();this.sniper.clear();this.flak.clear();this.traverse.clear();this.linework.clear({shot:id=>this.shots.get(id),remove:s=>this.removeShot(s)});this.transforms.clear();this.wardenPatrol.clear();
    this.pruneExpired();
    // A late frame can arrive during a vote or loading. Carry its acknowledgement
    // into the next fight without merging the old buttons with the first live input.
    this.clearInputs();
    this.phase = 'combat';
    this.phaseEnds = 0;
    this.sawGenericFan = false;
    this.warnings.length = 0;
    this.fields.length = 0;
    this.clearShots();
    this.minions.clear();
    this.statsCache.clear();
    this.accord = null;
    for (const [i, p] of [...this.players.values()].entries()) {
      p.coins += Math.max(0, this.incomeBudget(this.encounter) - p.incomeGranted);
      p.incomeGranted = this.incomeBudget(this.encounter);
      if (
        this.secretStatus === 'active' &&
        this.campaignBank &&
        !this.extensionParticipants.includes(p.id)
      ) {
        p.status = 'waiting';
        continue;
      }
      if(this.chapterState&&!p.connected){p.status='waiting';p.eligible=false;continue;}
      p.status = 'active';
      this.clearPoison(p);
      p.slowUntil = 0;
      p.eligible = true;
      if (p.progress.firstEncounter < 0) p.progress.firstEncounter = this.encounter;
      p.totalSp = Math.max(p.totalSp, this.skillBudget(this.encounter));
      p.maxHealth = this.stats(p).health;
      p.health = p.maxHealth;
      p.shield = clamp(
        Math.floor(this.maximumShield(p)*startingShieldFraction(p.classId))+this.mutations.reduce(
          (n, m) =>
            n +
            Number(
              (
                data.mutations.find((x) => x.id === m.id)!.modifiers as Record<
                  string,
                  number | undefined
                >
              ).startShield ?? 0,
            ),
          0,
        ),
        0,
        this.maximumShield(p),
      );
      p.ammo = this.stats(p).magazine;
      p.reloadAt = 0;
      // A fresh encounter refills and readies the primary in live and resumed runs.
      p.fireAt = this.combatTick;
      p.selfRevives = selfReviveCharges(this.settings.difficulty,p.classId,this.stats(p).effects.selfRevives);
      p.reviveProgress = 0;
      p.downUntil = 0;
      p.channelUntil = 0;
      p.adrenalineUntil = 0;
      p.wasFiring = false;
      resetMobility(p,p.skills);
      p.braceUntil = 0;
      p.overdriveUntil = 0;
      p.supplyShield = 0;
      p.supplyShieldUntil = 0;
      this.limitPersonalShield(p);
      p.x = this.arena.playerSpawn.x + ((i % 8) - 3.5) * 30;
      p.y = this.arena.playerSpawn.y + Math.floor(i / 8) * 15;
      p.oldX = p.x;
      p.oldY = p.y;
      p.invulnerableUntil = this.combatTick + ticks(1);
    }
    const health = this.healthForRoster(this.roster().length),
      deadline =
        this.combatTick +
        ticks(
          this.bossDefinition().timer *
            this.bossDeadlineMultiplier *
            this.modifier('timer') *
            variantRules(this.selectedContract.variant??'normal').deadlineMultiplier,
        );
    this.boss = {
      id: this.selectedContract.bossId ?? 'constable',
      hurtAt: -100,
      defeatedAt: 0,
      castAt: 0,
      castReleaseAt: 0,
      castEndsAt: 0,
      variant: this.selectedContract.variant ?? 'normal',
      x: this.arena.bossSpawn.x,
      y: this.arena.bossSpawn.y,
      health,
      maxHealth: health,
      phase: 0,
      threat: this.selectedContract.threat,
      deadline,
      staggerUntil: 0,
      vulnerableUntil: 0,
    };
    Object.assign(this.boss,bossFloorPosition(this.boss.id,this.boss,this.bossDefinition().radius,this.arena.bounds,this.obstacles,this.arena.playerSpawn));
    this.arenaHazardAt=this.combatTick+ticks(rule.arenaDifficulty.lavaWarningSeconds);
    this.lavaHitAt.clear();
    this.attackAt = this.bossPhases()[0].attacks.map((_, i) => this.combatTick + ticks(2 + i * 2));
    this.resetWarden();
    this.director.reset(this.boss.id, this.boss.variant !== 'normal', true);
    this.director.services.prepare(this.signatureContext());
    this.director.district.prepare(this.signatureContext());
    this.director.raids.prepare(this.signatureContext());
    this.director.endless.prepare(this.signatureContext());
    for (const p of this.roster()) p.terrain = freshTerrain();
    this.bossPrevious = { x: this.boss.x, y: this.boss.y };
    if(!this.skirmish)this.events.push({ type: 'sound', id: 'boss-phase' });
    if(this.skirmish){this.boss.health=0;this.boss.maxHealth=1;this.boss.deadline=this.combatTick+ticks(180);this.director.reset('constable');this.signatures=[];this.skirmish.start(this.combatTick,this.roster().length);}
    else this.scoreObserver?.start(this);
    this.wardPatients.clear();
    if(this.chapterState&&this.skirmish){
      this.practiceEncounter=this.settings.runId.slice(0,64)+'-'+this.combatTick+'-street';
      for(const p of this.roster()){
        this.training.get(p.id)?.beginPractice(this.practiceEncounter,p.connected&&p.eligible);
        if(p.classId==='medic')this.wardPatients.set(p.id,{owner:p.id,...this.arena.playerSpawn,health:24,maxHealth:64});
      }
    }
  }
  private pruneExpired() {
    for (const [id, p] of this.players)
      if (p.expired) {
        this.players.delete(id);
        this.statsCache.delete(id);
        this.transactions.delete(id);
        this.votes.delete(id);
        this.training.delete(id);this.wardPatients.delete(id);
      }
  }
  private rescaleDepartures() {
    const fraction = this.boss.health / this.boss.maxHealth;
    this.pruneExpired();
    this.boss.maxHealth = this.healthForRoster(this.roster().length);
    this.boss.health = this.boss.maxHealth * fraction;
    if (this.boss.id === 'choir') this.director.services.choir.rescale(this.boss.maxHealth);
  }
  private changePhase(phase: Phase, seconds: number) {
    this.phase = phase;
    this.phaseEnds = this.tick + bossDefeatRemaining(this.boss, this.tick) + ticks(seconds);
    this.votes.clear();
  }
  private victory() {
    if(this.chapterState){this.clearChapterNode(true);return;}
    this.scoreObserver?.clear(this);
    for (const player of this.players.values()) this.clearPoison(player);
    this.fieldSurgery.clear();this.rapidResponse.clear();this.preventiveCare.clear();this.pivotSigil.clear();this.waymarkReturn.clear();this.fuseSeal.clear();this.calledOpening.clear();this.slipRoute.clear();this.crossingWrit.clear();this.bastion.clear();this.interceptor.clear(this.roster(),this.combatTick);this.classKits.clear();this.bard.clear();this.sword.clear();this.retinue.clear();this.ranger.clear();this.alchemy.clear();this.skirmisher.clear();this.marksman.clear();this.grenadier.clear();this.sniper.clear();this.flak.clear();this.traverse.clear();this.linework.clear({shot:id=>this.shots.get(id),remove:s=>this.removeShot(s)});this.transforms.clear();this.wardenPatrol.clear();
    this.completedBossIds.add(this.boss.id);
    const previous=this.completedBossForms.get(this.boss.id);
    if(!previous||['normal','brutal','crazed'].indexOf(this.boss.variant)>['normal','brutal','crazed'].indexOf(previous))this.completedBossForms.set(this.boss.id,this.boss.variant);
    if (this.settings.mode === 'endless') this.endless.record(this.boss.id);
    this.boss.health = 0;
    this.boss.defeatedAt = this.tick;
    this.events.push({ type: 'sound', id: 'boss-defeated' });
    this.director.reset('constable');
    this.signatures = [];
    this.wardenPatrol.clear();
    for (const p of this.roster())
      if (p.eligible) {
        p.progress.clears++;
        if (!p.progress.clearedBossIds.includes(this.boss.id))
          p.progress.clearedBossIds.push(this.boss.id);
        const reward =
          this.encounter < (this.settings.mode === 'endless' ? 9 : this.routeLength - 1)
            ? this.incomeBudget(this.encounter + 1) - this.incomeBudget(this.encounter)
            : 228;
        p.coins += Math.floor(reward * this.selectedContract.bounty * this.modifier('coins'));
        p.incomeGranted = this.incomeBudget(this.encounter + 1);
        p.totalSp = this.skillBudget(this.encounter + 1);
        p.status = 'active';
        p.braceUntil = p.overdriveUntil = 0;
      }
    this.encounter++;
    this.clearShots();
    this.minions.clear();
    this.warnings.length = 0;
    this.fields.length = 0;
    this.accord = null;
    for (const m of this.mutations) m.remaining--;
    for (let i = this.mutations.length - 1; i >= 0; i--)
      if (this.mutations[i].remaining <= 0) this.mutations.splice(i, 1);
    // Victory already refills the roster. Apply it to the post-expiry stats so
    // the live boundary and an exact safe restore use the same health/magazine.
    this.statsCache.clear();
    for (const p of this.roster()) if (p.eligible) {
      const stats = this.stats(p);
      p.maxHealth = stats.health;
      p.health = p.maxHealth;
      p.ammo = stats.magazine;
    }
    if (this.boss.id === 'uncounted') {
      this.secretStatus = 'cleared';
      this.phase = 'victory';
      return;
    }
    if (this.settings.mode !== 'endless' && this.encounter >= this.routeLength) {
      for (const p of this.roster()) if (p.eligible) p.progress.campaignClears = p.progress.clears;
      this.campaignBank = {
        runId: this.settings.runId,
        mode: this.settings.mode,
        difficulty: this.settings.difficulty,
        encounters: this.routeLength,
        accords: this.accords,
        combatTick: this.combatTick,
        timeouts: this.timeouts,
        bankedAt: this.tick,
      };
      if (
        ['normal', 'hard', 'insane', 'hellish'].includes(this.settings.difficulty) &&
        this.encounter >= rule.secret.minimumClearedEncounters &&
        this.timeouts <= rule.secret.maximumTimeouts
      ) {
        this.secretStatus = 'offered';
        this.changePhase('secretOffer', 30);
        return;
      }

      this.phase = 'victory';
      return;
    }
    if(this.settings.mode==='story'){this.mutationCards=[];this.changePhase('storyScene',0);}
    else {
      const eligible = data.mutations.filter(
        (m) => !this.mutations.some((a) => a.id === m.id || new Set<string>(m.excludes).has(a.id)),
      );
      this.mutationCards = this.rng.shuffle(eligible.map((m) => m.id)).slice(0, 3);
      this.changePhase('mutationVote',rule.mutationVoteSeconds);
    }
  }
  private offerContracts() {
    const threat =
      this.settings.mode === 'endless'
        ? Math.min(10, this.encounter + 1)
        : data.modes.find((m) => m.id === this.settings.mode)!.threats[
            Math.min(this.encounter, this.routeLength - 1)
          ];
    const referenceDps = data.weapons
      .filter((w) => w.price === 0)
      .map((w) => w.baselineSustainedDps)
      .toSorted((a, b) => a - b)[3];
    const routePool =
      this.settings.mode === 'story'? ((this.encounter===this.routeLength-1?data.bossPools.story.finale:data.bossPools.story.regular) as BossId[]):
      this.settings.mode === 'raid'
        ? ((this.encounter === this.routeLength - 1
            ? data.bossPools.raid.finale
            : data.bossPools.raid.regular) as BossId[])
        : routeBossIds.filter(
            (id) =>
              data.bosses.find((b) => b.id === id)!.finale ===
              (this.encounter === this.routeLength - 1),
          );
    const uncleared = routePool.filter((id) => !this.completedBossIds.has(id));
    if (uncleared.length < 3) {
      const substitutes = routeBossIds.filter(
        (id) =>
          !this.completedBossIds.has(id) &&
          !uncleared.includes(id) &&
          data.bosses.find((b) => b.id === id)!.finale ===
            (this.encounter === this.routeLength - 1),
      );
      uncleared.push(...substitutes);
    }
    const pool =
      this.settings.mode === 'endless'
        ? this.endless.offer(this.encounter, this.rng)
        : this.settings.mode==='story'?storyBossOffers(uncleared,threat,this.rng):rankedThreatCandidates(
            uncleared.length >= 3 ? uncleared : routePool.filter((id) => id !== this.boss.id),
            threat,
            this.rng,
            this.settings.mode,
            this.settings.mode === 'long' && this.encounter === this.routeLength - 1
              ? data.bossPools.long.finale
              : undefined,
          );
    this.contractCards = [0, 1, 2].map((i) => {
      const bossId = pool[i % pool.length] as BossId;
      const variant = encounterVariant(this.settings.difficulty,
        this.settings.mode === 'endless' ? this.nextEndlessForm(bossId) : 'normal');
      const card = {
        id: (this.settings.mode==='story'?'story-':'watch-') + this.encounter + '-' + i,
        ...classifiedContract(bossId, variant),
        recommendedRating: 0,
        variant,
      };
      card.recommendedRating =
        this.healthForRoster(this.roster().length, card) /
        (this.bossDefinition(card).timer *
          this.modifier('timer') *
          variantRules(variant).deadlineMultiplier *
          referenceDps *
          0.65);
      return card;
    });
    this.changePhase('contractVote',this.settings.mode==='story'?storyCampaign.choiceSeconds:rule.bossVoteSeconds);
  }
  private intermission() {
    if (showingBossDefeat(this.boss, this.tick)) return;
    if(this.chapterState){this.chapterIntermission();return;}
    if(this.phase==='storyScene'){const party=this.roster().filter(p=>p.connected&&p.eligible);if(party.length&&party.every(p=>this.votes.get(p.id)===1))this.offerContracts();return;}
    if (this.phase === 'secretOffer') {
      this.resolveSecretOffer(this.tick >= this.phaseEnds);
      return;
    }
    if (this.tick < this.phaseEnds) return;
    if (this.phase === 'mutationVote') {
      const id = this.mutationCards[this.winningVote()];
      this.mutations.push({ id, remaining: 3 });
      if (this.mutations.length > 3) this.mutations.shift();
      this.statsCache.clear();
      // Boundary snapshots must reflect a newly selected health tradeoff immediately.
      for (const player of this.roster()) {
        player.maxHealth = this.stats(player).health;
        player.health = Math.min(player.health, player.maxHealth);
        this.limitPersonalShield(player);
      }
      this.offerContracts();
    } else if (this.phase === 'contractVote') {
      const choice=this.winningVote();
      this.selectedContract = this.contractCards[choice];
      if(this.settings.mode==='story')this.storyChoices.push(choice);
      this.changePhase('shop', rule.shopSeconds);
    } else if (this.phase === 'shop') this.changePhase('loading', rule.deploymentSeconds);
    else if (this.phase === 'loading') this.startEncounter();
  }
  step() {
    this.tick++;
    for (const p of this.players.values())
      if (!p.connected && this.tick - p.lastSeen >= ticks(rule.reconnectSeconds)) p.expired = true;
    if (this.phase !== 'combat') {
      if (['storyScene','mutationVote', 'contractVote', 'shop', 'loading', 'secretOffer'].includes(this.phase))
        this.intermission();
      return;
    }
    this.combatTick++;
    if (this.boss.id === 'walking-district') {
      this.director.endless.walking.sync(this.combatTick);
      if (this.retinue.entities.size) {
        const blocks = endlessSolids(this.director.endless.cues(), this.combatTick);
        for (const unit of this.retinue.entities.values()) {
          const q = leaveMovingBlocks(unit, blocks, this.arena.obstacles, unit.radius);
          unit.x = q.x;
          unit.y = q.y;
        }
      }
    }
    for (const p of this.players.values()) {
      p.oldX = p.x;
      p.oldY = p.y;
      if (p.pending.length) {
        const latest = p.pending.at(-1)!;
        const next = { ...latest };
        for (const k of ['reload', 'dodge', 'q', 'e', 'ultimate','technique1','technique2','technique3'] as const)
          next[k] = p.pending.some((i) => i[k]);
        next.supply = p.pending.find((i) => i.supply >= 0)?.supply ?? -1;
        p.ack = latest.sequence;
        p.input = next;
        p.pending = [];
      }
      if (!p.connected || this.tick - p.lastInputAt > ticks(0.25))
        p.input = { ...idleInput(), sequence: p.ack, aim: p.aim };
      const marked = p.classId === 'mage' && this.fuseSeal.prepared(p.id);
      const { qAt, eAt } = p;
      this.stepPlayer(p);
      if (marked) {
        const paidQ = p.qAt > Math.max(qAt, this.combatTick);
        const paidE = p.eAt > Math.max(eAt, this.combatTick);
        if (paidQ || paidE) {
          const world = this.fuseWorld();
          if (paidQ) this.fuseSeal.infuse(p, 'q', world);
          if (paidE) this.fuseSeal.infuse(p, 'e', world);
        }
      }
      // One-shot actions are consumed by the authoritative step, held movement/fire/interact persist briefly.
      p.input.reload = p.input.dodge = p.input.q = p.input.e = p.input.ultimate = p.input.technique1 = p.input.technique2 = p.input.technique3 = false;
      p.input.supply = -1;
    }
    if (this.fieldSurgery.hasTreatments) this.fieldSurgery.advance(this.surgeryWorld());
    if (this.rapidResponse.active) this.rapidResponse.advance(this.responseWorld());
    if (this.preventiveCare.hasStations) this.preventiveCare.resolveWalks(this.precautionWorld());
    if (this.bastion.hasStations) {
      this.bastion.resolve(this.bastionWorld(), this.roster(), (id, guard) => this.admitBastionGuard(id, guard),
        (owner, center) => this.events.push({ type: 'sound', id: 'tank-gate-adjust', owner, ...center }));
    }
    this.grid.clear();
    for (const p of this.players.values()){
      this.limitPersonalShield(p);
      if (p.status === 'active') this.grid.insert(p, 9 + Math.hypot(p.x - p.oldX, p.y - p.oldY));
    }
    if (!this.skirmish && this.boss.health <= 0) {
      this.victory();
      return;
    }
    if (!this.skirmish) {
      this.bossPrevious = { x: this.boss.x, y: this.boss.y };
      this.stepBoss();
      const boss = this.boss;
      this.variantPressure.step({
        now:this.combatTick, bossId:boss.id, variant:boss.variant, phase:boss.phase,
        bounds:this.arena.bounds, targets:this.aimTargets(), damageScale:this.bossDamageScale(),
        blocked:this.bossCastBlocked() || this.director.raids.tripletRelayPending(this.combatTick) ||
          this.director.endless.hourglass.pressuring(this.combatTick) ||
          (boss.id==='chain-colossus' && (this.director.raids.colossus.busy(this.combatTick) ||
            this.director.raids.colossus.recovering(this.combatTick))),
        paused:boss.id==='lamplighter' || boss.id==='stationmaster' || boss.id==='sluice-keeper' ||
          boss.id==='ash-baker' || boss.id==='stitchwright' || boss.id==='bellringer' || boss.id==='alchemist' || boss.id==='anatomist' || boss.id==='plague-gardener' || boss.id==='folded-man' || boss.id==='red-comet' || boss.id==='memory-taxer' || boss.id==='choir-of-moths' || boss.id==='unlit-astronomer' || boss.id==='zero-hour-conductor' || boss.id==='walking-district' || boss.id==='last-knocker' || boss.id==='uncounted' || boss.id==='ossuary-leviathan' || boss.id==='quarantine-heart' || boss.id==='last-breath-saint' || boss.id==='city-eater' || boss.id==='crown-procession' || boss.id==='choir' || boss.id==='red-abbess' || boss.id==='vesper-judge' || boss.id==='pallbearer' || boss.id==='cinder-foreman' || boss.id==='canal-diver' || boss.id==='clockmender' || boss.id==='wire-seamstress' || boss.id==='gravedigger' || boss.id==='ink-notary' || boss.id==='spore-beekeeper' || boss.id==='ice-custodian' || boss.id==='bridge-ferryman' || boss.id==='porcelain-mourner' || boss.id==='boiler-tender' || boss.id==='mirror-undertaker' || boss.id==='chalk-magistrate' || boss.id==='wire-harpist' || boss.id==='crow-shepherd' || boss.id==='ledger-leech' || boss.id==='engine' || boss.id==='regent' || boss.id==='salt-patriarch' ||
          this.combatTick<boss.staggerUntil || (boss.id==='lantern-warden' && !this.wardenPatrol.canCastAuxiliary),
        id:()=>this.id(), damage:(id,amount)=>this.hurtTarget(id,amount),
      });
      this.brutalVolley.release(this.combatTick,(point,angle,speed,damage,radius)=>
        this.emitShot('hostile',point.x,point.y,angle,speed,damage,radius));
    } else this.skirmish.step({now:this.combatTick,bounds:this.arena.bounds,obstacles:this.obstacles,lava:this.arena.lavaPits,targets:this.aimTargets(),actors:this.minions.actors,healthScale:this.difficulty.health,damageScale:this.difficulty.damage,speedScale:this.difficulty.speed,spawn:definition=>this.spawnMinion(definition)});
    const misdirection = this.bard.misdirection;
    const falseEntrance = misdirection.live ? this.bardContext() : undefined;
    if (falseEntrance) misdirection.advance(falseEntrance);
    this.minions.step(
      this.combatTick,
      [...this.roster().filter((player) => player.status === 'active'),...this.classKits.decoyTargets(this.roster(),this.combatTick),...this.retinueTargets()],
      this.obstacles,
      (target, damage) => this.hurtTarget(target.id,damage),
      this.aimTargets(false),
      Boolean(this.skirmish)||this.boss.id==='matron',
      falseEntrance && misdirection.live ? (actor,target) => misdirection.divert(actor,target,falseEntrance) : undefined,
    );
    if (this.pivotSigil.active) this.pivotSigil.advance(this.pivotWorld());
    this.classKits.step(this.kitContext());
    this.skirmisher.step(this.skirmisherContext());
    this.marksman.step(this.combatTick,this.roster());this.grenadier.step(this.combatTick,this.roster());this.sniper.step(this.combatTick,this.roster());
    for(const id of this.flak.step(this.combatTick,this.roster())){const shot=this.shots.get(id);if(shot)this.removeShot(shot);}
    this.bard.step(this.bardContext());
    this.sword.step(this.swordContext());
    this.retinue.step(this.retinueContext());
    this.ranger.tracker.step(this.rangerTrackerWorld());
    this.ranger.step(this.rangerContext());
    this.alchemy.step(this.alchemyContext());
    this.transforms.step(this.transformContext());
    this.stepFields();
    this.stepLava();
    this.stepRetinueHazards();
    this.traverse.reconcile(this.traverseAuthority());
    if (this.linework.hasWork) this.linework.reconcile(this.roster(), this.lineworkContext());
    if (this.crossingWrit.active) this.crossingWrit.advance(this.players, this.crossingWritWorld());
    this.stepShots();
    if (this.sword.measured.active) this.sword.measured.advance(this.players,this.measuredStanceContext());
    if (this.sword.counterstroke.active) this.sword.counterstroke.advance(this.players,this.counterstrokeContext());
    if (this.sword.pursuit.active) this.sword.pursuit.advance(this.players,this.combatTick);
    if (this.preventiveCare.active) this.preventiveCare.advance(this.precautionWorld());
    if (this.fuseSeal.active) this.fuseSeal.advance(this.players, this.fuseWorld());
    if (this.calledOpening.active) this.calledOpening.advance(this.players, this.calledOpeningWorld());
    if (this.slipRoute.active) this.slipRoute.advance(this.players, this.assassinSlipWorld());
    this.flak.flush({tick:this.combatTick,combat:this.phase==='combat',players:this.roster(),obstacles:this.grenadierObstacles(),shots:()=>[...this.shots.values()],remove:s=>{if(!this.shots.has(s.id))return false;this.removeShot(s);return true;},id:()=>this.id(),sound:(p,id,point)=>this.events.push({type:'sound',id,owner:p.id,x:point.x,y:point.y})});
    this.stepRevives();
    for(const p of this.players.values())this.limitPersonalShield(p);
    if (!this.skirmish && this.boss.health <= 0) {
      this.victory();
      return;
    }
    if(this.skirmish?.view().status==='complete'){this.finishSkirmish(true);return;}
    if(this.skirmish?.view().status==='failed'){this.finishSkirmish(false);return;}
    const roster = this.roster(),
      canRecover = roster.some(p=>p.connected&&p.status==='downed'&&p.selfRevives>0&&selfReviveAllowed(this.settings.difficulty,p.classId,roster.length));
    if (
      this.combatTick >= this.boss.deadline ||
      (!roster.some((p) => p.status === 'active') && !canRecover)
    ) {
      if(this.skirmish){this.finishSkirmish(false);return;}
      if (this.combatTick >= this.boss.deadline) this.timeouts++;
      if (this.secretStatus === 'active') {
        this.secretStatus = 'failed';
        this.phase = this.campaignBank ? 'victory' : 'defeat';
      } else this.phase = 'defeat';
      this.chapterState?.fail();this.wardPatients.clear();
      for (const player of this.players.values()) this.clearPoison(player);
      this.fieldSurgery.clear();this.rapidResponse.clear();this.preventiveCare.clear();this.pivotSigil.clear();this.waymarkReturn.clear();this.fuseSeal.clear();this.calledOpening.clear();this.slipRoute.clear();this.crossingWrit.clear();this.bastion.clear();this.interceptor.clear(this.roster(),this.combatTick);this.classKits.clear();this.bard.clear();this.sword.clear();this.retinue.clear();this.ranger.clear();this.alchemy.clear();this.skirmisher.clear();this.marksman.clear();this.grenadier.clear();this.sniper.clear();this.flak.clear();this.traverse.clear();this.linework.clear({shot:id=>this.shots.get(id),remove:s=>this.removeShot(s)});this.transforms.clear();this.wardenPatrol.clear();
      this.director.reset('constable');
      this.minions.clear();
      this.signatures = [];
      this.warnings.length = 0;
      this.fields.length = 0;
      this.clearShots();
    }
  }
  private finishSkirmish(success:boolean){
    if(this.chapterState){if(success)this.clearChapterNode(false);else{this.chapterState.fail();this.skirmish?.fail();this.phase='defeat';this.clearChapterCombat();}return;}
    if(!success)this.skirmish?.fail();
    else this.skirmish?.cancel();
    this.phase=success?'victory':'defeat';
    for(const p of this.players.values())this.clearPoison(p);
    this.fieldSurgery.clear();this.rapidResponse.clear();this.preventiveCare.clear();this.pivotSigil.clear();this.waymarkReturn.clear();this.fuseSeal.clear();this.calledOpening.clear();this.slipRoute.clear();this.crossingWrit.clear();this.bastion.clear();this.interceptor.clear(this.roster(),this.combatTick);this.classKits.clear();this.bard.clear();this.sword.clear();this.retinue.clear();this.ranger.clear();this.alchemy.clear();this.skirmisher.clear();this.marksman.clear();this.grenadier.clear();this.sniper.clear();this.flak.clear();this.traverse.clear();this.linework.clear({shot:id=>this.shots.get(id),remove:s=>this.removeShot(s)});this.transforms.clear();this.minions.clear();this.director.reset('constable');this.signatures=[];this.warnings.length=0;this.fields.length=0;this.clearShots();this.accord=null;
  }
  private clearChapterCombat() {
    for (const p of this.players.values()) this.clearPoison(p);
    this.fieldSurgery.clear();this.rapidResponse.clear();this.preventiveCare.clear();this.pivotSigil.clear();this.waymarkReturn.clear();this.fuseSeal.clear();this.calledOpening.clear();this.slipRoute.clear();this.crossingWrit.clear();this.bastion.clear();this.interceptor.clear(this.roster(),this.combatTick);this.classKits.clear();this.bard.clear();this.sword.clear();this.retinue.clear();this.ranger.clear();this.alchemy.clear();this.skirmisher.clear();this.marksman.clear();this.grenadier.clear();this.sniper.clear();this.flak.clear();this.traverse.clear();this.linework.clear({shot:id=>this.shots.get(id),remove:s=>this.removeShot(s)});
    this.transforms.clear();
    this.wardenPatrol.clear();
    this.minions.clear();
    this.director.reset('constable');
    this.signatures = [];
    this.warnings.length = 0;
    this.fields.length = 0;
    this.clearShots();
    this.accord = null;
    this.wardPatients.clear();
  }
  private clearChapterNode(bossClear: boolean) {
    const chapter = this.chapterState!;
    const present = this.roster().filter((p) => p.connected && p.eligible);
    if (
      !chapter.clear(
        chapter.node!,
        present.map((p) => p.id),
      )
    )
      throw Error('invalidChapterTransition');
    if (bossClear) {
      this.scoreObserver?.clear(this);
      this.completedBossIds.add(this.boss.id);
      this.completedBossForms.set(this.boss.id, this.boss.variant);
      this.boss.health = 0;
      this.boss.defeatedAt = this.tick;
      this.events.push({ type: 'sound', id: 'boss-defeated' });
      for (const p of present) {
        p.progress.clears++;
        if (!p.progress.clearedBossIds.includes(this.boss.id))
          p.progress.clearedBossIds.push(this.boss.id);
      }
    } else {
      this.skirmish?.cancel();
      this.boss.defeatedAt = 0;
      for (const p of present)
        this.training.get(p.id)?.finishPractice(this.practiceEncounter, true);
    }
    this.encounter = chapter.nodeIndex;
    for (const p of present) {
      p.coins += Math.max(0, this.incomeBudget(this.encounter) - p.incomeGranted);
      p.incomeGranted = this.incomeBudget(this.encounter);
      p.totalSp = 0;
      p.status = 'active';
      p.health = p.maxHealth;
    }
    for (const p of this.players.values())
      if (p.connected && p.status === 'waiting') p.status = 'active';
    this.clearChapterCombat();
    this.changePhase('storyScene', 0);
    this.phaseEnds = 0;
  }
  private chapterIntermission() {
    const party = [...this.players.values()].filter(
      (p) => p.connected && !p.expired && p.status !== 'waiting',
    );
    if (this.phase === 'loading') {
      if (this.tick >= this.phaseEnds) this.startEncounter();
      return;
    }
    if (!party.length || !party.every((p) => this.votes.has(p.id))) return;
    const chapter = this.chapterState!;
    if (this.phase === 'storyScene') {
      chapter.ready();
      if (this.chapter?.stage === 'complete') {
        this.phase = 'victory';
        this.phaseEnds = 0;
        this.votes.clear();
        return;
      }
      if (this.chapter?.stage === 'choice') {
        this.contractCards = [0, 1, 2].map((i) => ({
          id: 'chapter-route-' + i,
          recommendedRating: 0,
          ...classifiedContract('constable', encounterVariant(this.settings.difficulty)),
        }));
        this.changePhase('contractVote', 0);
        this.phaseEnds = 0;
      } else this.prepareChapter();
    } else if (this.phase === 'contractVote') {
      const route = this.winningVote();
      chapter.choose(route);
      this.storyChoices = [route];
      this.prepareChapter();
    } else if (this.phase === 'shop') this.changePhase('loading', rule.deploymentSeconds);
  }
  private prepareChapter() {
    this.skirmish = undefined;
    this.selectedContract = {
      id: 'chapter-' + this.chapterState!.nodeIndex,
      recommendedRating: 0,
      ...classifiedContract(
        this.chapterState!.bossId ?? 'constable',
        encounterVariant(this.settings.difficulty),
      ),
    };
    this.contractCards = [];
    this.changePhase('shop', 0);
    this.phaseEnds = 0;
  }
  private observeTraining(source: Player | undefined, event: TrainingEventKind, actual: number) {
    if (source && this.chapterState && this.skirmish && source.connected && source.eligible)
      this.training.get(source.id)?.observe(source.id, this.practiceEncounter, event, actual);
  }
  private careForPatient(
    source: Player,
    point: { x: number; y: number },
    radius: number,
    amount: number,
  ) {
    const patient = this.wardPatients.get(source.id);
    if (
      !patient ||
      source.classId !== 'medic' ||
      !source.connected ||
      source.status !== 'active' ||
      distance(patient, point) > radius
    )
      return;
    const actual = Math.max(
      0,
      Math.min(
        patient.maxHealth - patient.health,
        amount * this.difficulty.healing * this.modifier('healing'),
      ),
    );
    patient.health += actual;
    source.healing += actual;
    this.observeTraining(source, 'patient-care', actual);
  }
  private stepPlayer(p: Player) {
    const now=this.combatTick,stats=this.stats(p),carried=p.classId==='tank'&&this.classKits.tankWallCarried(p.id,now);
    const interceptorWorld={tick:now,playerRadius:rule.playerRadius,bounds:this.arena.bounds,obstacles:this.obstacles,lavaPits:this.arena.lavaPits};
    this.interceptor.command(p,interceptorWorld,carried,ticks(data.classes.find(c=>c.id==='tank')!.abilities[1].cooldown*stats.cooldown),interceptorDuration);
    let i=carried?{...p.input,q:false,e:false,ultimate:false,reload:false,dodge:false,fire:this.classKits.canTankPortFire(p,interceptorWorld)&&p.input.fire}:p.input;
    if(this.interceptor.consumesMovement(p.id))i={...i,moveX:0,moveY:0};
    if(this.interceptor.busy(p.id))i={...i,q:false,e:false,ultimate:false,reload:false,dodge:false,fire:false,technique1:false,technique2:false,aim:this.interceptor.heading(p.id)??i.aim};
    p.aim = i.aim;
    const sniperReloadHandled=p.classId==='soldier'&&this.sniper.react(p,i,this.sniperContext());
    if(p.classId==='soldier')this.grenadier.react(p,i,this.grenadierContext());
    p.sprinting=false;
    const moving = leaveMovingBlocks(
      p,
      endlessSolids(this.director.endless.cues(), now),
      this.arena.obstacles,
      rule.playerRadius,
    );
    const clear = leaveClosingGates(moving, this.director.civic.solids(now), rule.playerRadius, this.arena.obstacles, this.arena.lavaPits);
    p.x = clear.x;
    p.y = clear.y;
    if (p.status === 'downed') {
      if (now >= p.downUntil) p.status = 'eliminated';
      return;
    }
    if (p.status !== 'active') return;
    if (now >= p.supplyShieldUntil) p.supplyShield = 0;
    if (i.supply >= 0) this.useSupply(p, i.supply);
    this.stepPoison(p);
    if (p.status !== 'active') return;
    if (stats.regen) p.health = Math.min(p.maxHealth, p.health + stats.regen * DT);
    if (p.reloadAt && now >= p.reloadAt) {
      p.ammo = stats.magazine;
      p.reloadAt = 0;
    }
    if(p.classId==='soldier')this.skirmisher.advanceLoad(p,this.skirmisherContext());
    if (p.channelUntil) {
      if (now >= p.channelUntil) {
        p.channelUntil = 0;
        this.resurrect(p);
      } else return;
    }
    if (p.classId === 'medic' && (i.technique1 || this.fieldSurgery.state(p.id)))
      this.fieldSurgery.command(p, i, this.surgeryWorld());
    this.traverse.beforeMove(p,this.traverseContext());
    const lineworkContext = p.classId === 'heavy' && p.skills.includes(lineworkIds.entry)
      ? this.lineworkContext()
      : undefined;
    if (lineworkContext) this.linework.beforeMove(p, lineworkContext);
    const traverseRecoil=this.traverse.recoil(p,now);
    let mx = i.moveX,
      my = i.moveY;
    const len = Math.hypot(mx, my);
    if (len > 1) {
      mx /= len;
      my /= len;
    }
    p.dodgeMaximum=dodgeMaximum(p.skills);
    const dodgePeriod=ticks(rule.dodgeCooldown*stats.dodgeCooldown);
    advanceMobility(p,i,now,dodgePeriod,sprintUnlocked(p.skills),now<p.reloadAt||(p.classId==='soldier'&&this.skirmisher.isLoading(p.id)));
    const dodge=dodgeIntent(p,i,now,p.skills);
    if (dodge==='start' && takeDodge(p,now,dodgePeriod)) {
      p.dashX = len ? mx : Math.cos(i.aim);
      p.dashY = len ? my : Math.sin(i.aim);
      p.dashUntil = now + ticks(rule.dodgeDuration);
      p.dodgeControlUntil=p.dashUntil;
      if(p.classId==='heavy')this.linework.interrupt(p.id);
      p.invulnerableUntil = now + ticks(rule.dodgeInvulnerability);

      if(p.classId==='soldier')this.skirmisher.interrupt(p.id);
      this.events.push({ type: 'sound', id: 'dodge', x: p.x, y: p.y });
    }
    const rally = Math.max(
      0,
      ...this.fields
        .filter((f) => f.kind === 'rally' && distance(fieldPosition(f,this.roster()), p) <= f.radius)
        .map((f) => f.movement ?? 0),
    );
    const environment = this.director.services.movement(p, p.id, now);
    const terrain = districtMovement(
      this.director.district.cues(),
      p,
      p.id,
      now,
      p.terrain,
      { x: mx, y: my },
      now < p.dashUntil,
    );
    const raidForce = raidMovement(this.director.raids.cues(), p, now, this.arena.lavaPits);
    const earlyForce = earlyWatchMovement(this.director.earlyWatch.cues(), p, now, now < p.dashUntil);
    if (p.classId === 'medic' && len > 0 && this.fieldSurgery.hasTreatments &&
        (p.x !== p.oldX || p.y !== p.oldY || [environment, terrain, raidForce, earlyForce].some(force => Math.abs(force.x) + Math.abs(force.y) > 1e-6))) {
      this.fieldSurgery.interruptForcedStep(p.id);
    }
    const response = p.classId === 'medic' && (i.technique2 || this.rapidResponse.has(p.id));
    const atGround = response && p.x === p.oldX && p.y === p.oldY;
    const responseSpeed = response ? this.rapidResponse.beforeMove(p, i, this.responseWorld()) : 1;
    const dash = now < p.dashUntil,
      speed = dash
        ? (this.interceptor.speed(p.id,now) ?? this.classKits.chargeSpeed(p.id, now) ?? rule.dodgeSpeed)
        : this.movementSpeed(p) * (p.sprinting?mobilityRules.sprintMultiplier:responseSpeed) *
          Math.min(now < p.slowUntil ? 0.65 : 1, now < p.poisonUntil ? clerkAppealRules.purpleSlowMultiplier : 1) *
          (1 + rally) *
          environment.multiplier *
          terrain.multiplier;
    const haul = lineworkContext
      ? this.linework.force(p, lineworkContext, dash ? 0 : speed / (p.sprinting ? mobilityRules.sprintMultiplier : 1))
      : undefined;
    if (haul?.yoke) {
      const length = Math.hypot(haul.x, haul.y);
      if (length > 1e-9) {
        const axisX = haul.x / length, axisY = haul.y / length;
        const alongAxis = mx * axisX + my * axisY;
        mx = axisX * alongAxis;
        my = axisY * alongAxis;
      }
    }
    const footwork=p.classId==='soldier'&&this.skirmisher.hasMotion(p.id)?this.skirmisher.movement(p,this.skirmisherContext()):null;
    const footworkFactor=Math.min(now<p.slowUntil?.65:1,now<p.poisonUntil?clerkAppealRules.purpleSlowMultiplier:1)*environment.multiplier*terrain.multiplier;
    const next = moveBody(
      p,
      {
        x: footwork ? footwork.x*footworkFactor + (environment.x + terrain.x + raidForce.x + earlyForce.x)*DT : ((dash ? p.dashX : mx) * speed * this.traverse.walkFactor(p.id) + traverseRecoil.x + (haul?.x ?? 0) + environment.x + terrain.x + raidForce.x + earlyForce.x) * DT,
        y: footwork ? footwork.y*footworkFactor + (environment.y + terrain.y + raidForce.y + earlyForce.y)*DT : ((dash ? p.dashY : my) * speed * this.traverse.walkFactor(p.id) + traverseRecoil.y + (haul?.y ?? 0) + environment.y + terrain.y + raidForce.y + earlyForce.y) * DT,
      },
      rule.playerRadius,
      this.obstacles,
    );
    const tankWorld = p.classId === 'tank' ? { tick: now, bounds: this.arena.bounds, obstacles: this.obstacles, lavaPits: this.arena.lavaPits } : undefined;
    const tankHandling = tankWorld && i.technique2 ? this.classKits.commandTankHandling(p,tankWorld,next) : undefined;
    if(tankHandling)this.events.push({type:'sound',id:'tank-wall-'+tankHandling,owner:p.id,x:p.x,y:p.y});
    let final = tankWorld ? this.classKits.moveTankWall(p, next, tankWorld) : next;
    if (p.classId === 'mage' && (i.technique2 || this.waymarkReturn.has(p.id))) {
      const forced = dash || p.sprinting || p.x !== p.oldX || p.y !== p.oldY ||
        [environment,terrain,raidForce,earlyForce].some(force => Math.abs(force.x) + Math.abs(force.y) > 1e-6);
      const returnStep = this.waymarkReturn.move(p,i,{ ordinary:final,voluntary:len>0&&!forced,forced,
        strideScale:Math.min(1,footworkFactor) },this.waymarkWorld());
      if (returnStep) final = returnStep;
    }
    if (this.bastion.hasStations && p.connected && len > 0 && !dash && !footwork && !haul &&
        p.x === p.oldX && p.y === p.oldY && !traverseRecoil.x && !traverseRecoil.y &&
        [environment, terrain, raidForce, earlyForce].every(force => Math.abs(force.x) + Math.abs(force.y) <= 0.000001)) {
      this.bastion.record({ id: p.id, from: { x: p.x, y: p.y }, to: final, input: { x: mx, y: my } });
    }
    if (this.preventiveCare.hasStations && p.connected && len > 0 && !dash && !footwork && !haul &&
        p.x === p.oldX && p.y === p.oldY && !traverseRecoil.x && !traverseRecoil.y &&
        [environment, terrain, raidForce, earlyForce].every(force => Math.abs(force.x) + Math.abs(force.y) <= 1e-6)) {
      this.preventiveCare.recordWalk(p, final, now);
    }
    const pursuitWalk = p.classId === 'swordsman' && p.skills.includes(pursuitIds.entry) ? {
      origin: { x:p.oldX, y:p.oldY }, direction: { x:mx, y:my },
      forced: dash || p.sprinting || !!p.reloadAt || p.x !== p.oldX || p.y !== p.oldY ||
        [environment, terrain, raidForce, earlyForce, traverseRecoil].some(force => Math.abs(force.x) + Math.abs(force.y) > 1e-6),
    } : undefined;
    const walkingRuse = this.bard.misdirection.ownsRuse(p.id) && len > 0 && !dash && !p.sprinting && p.x === p.oldX && p.y === p.oldY &&
      [environment,terrain,raidForce,earlyForce].every(force => Math.abs(force.x) + Math.abs(force.y) <= 1e-6);
    p.x = final.x;
    p.y = final.y;
    if (p.classId === 'bard' && (walkingRuse || i.technique3 && p.skills.includes(misdirectionIds.entry))) {
      const context = this.bardContext();
      if (walkingRuse) this.bard.misdirection.recordWalk(p,{x:p.oldX,y:p.oldY},context);
      this.bard.misdirection.command(p,i,context,amount=>this.bard.spendCadence(p.id,amount));
    }
    if (atGround && responseSpeed !== 1 && !dash && !traverseRecoil.x && !traverseRecoil.y &&
        [environment, terrain, raidForce, earlyForce].every(force => Math.abs(force.x) + Math.abs(force.y) <= 1e-6)) {
      this.rapidResponse.record(p, { x: p.oldX, y: p.oldY }, { x: mx, y: my });
    }
    if (p.classId === 'swordsman' && (this.sword.measured.holding(p.id) || i.technique1 && p.skills.includes(measuredIds.entry))) {
      const suppressPrimary = this.sword.measured.command(p,i,len>0,this.measuredStanceContext());
      if (suppressPrimary) i = { ...i, fire:false };
    }
    if (p.classId === 'swordsman' && (this.sword.counterstroke.engaged(p.id) || i.technique2 && p.skills.includes(counterstrokeIds.entry))) {
      const suppressPrimary = this.sword.counterstroke.command(p,i,this.counterstrokeContext());
      if (suppressPrimary) i = { ...i, fire:false };
    }
    if (pursuitWalk && this.sword.pursuit.command(p, i, pursuitWalk, this.pursuitContext())) i = { ...i, fire:false };
    if (p.classId === 'summoner' && (this.commandCohort(p, i) || this.commandBond(p, i) || this.commandFormation(p, i))) i = { ...i, fire:false };
    if (p.classId === 'medic' && i.technique3) this.preventiveCare.command(p, i, this.precautionWorld());
    if (p.classId === 'mage' && (i.technique1 || this.pivotSigil.active)) this.pivotSigil.command(p, i, this.pivotWorld());
    if (p.classId === 'mage' && (i.technique3 || i.ultimate && this.fuseSeal.prepared(p.id))) {
      const voluntary = len>0 && !dash && !p.sprinting &&
        [environment,terrain,raidForce,earlyForce].every(force => Math.abs(force.x)+Math.abs(force.y)<=1e-6);
      this.fuseSeal.command(p, i, this.fuseWorld(), voluntary);
    }
    const duelling = p.classId === 'assassin' && (i.technique1 || this.calledOpening.has(p.id));
    const slipping = p.classId === 'assassin' && (i.technique2 || this.slipRoute.has(p.id));
    if (duelling || slipping) {
      const voluntary = len > 0 && !dash && !p.sprinting &&
        [environment, terrain, raidForce, earlyForce].every(force => Math.abs(force.x) + Math.abs(force.y) <= 1e-6);
      if (duelling) this.calledOpening.move(p, i, this.calledOpeningWorld(), voluntary);
      if (slipping) this.slipRoute.move(p, i, this.assassinSlipWorld(), voluntary);
    }
    if (p.classId === 'assassin' && (i.technique3 || this.crossingWrit.hasMark(p.id))) {
      this.crossingWrit.command(p, i, this.crossingWritWorld());
    }
    if (p.classId === 'bard' && (i.technique2 && p.skills.includes(lamentIds.entry) || this.bard.lament.active(p.id))) {
      const c = this.bardContext();
      this.bard.lament.command(p,i,c,() => ticks(data.classes.find(cls => cls.id === 'bard')!.abilities[1].cooldown * stats.cooldown),
        () => this.bard.spendCadence(p.id,lamentRules.cadence));
      if (this.bard.lament.active(p.id)) i = { ...i, fire:false };
    }
    if (p.classId === 'bard' && p.skills.includes(callAndResponseId) && i.technique1 && !i.q && !i.e && !i.ultimate && !i.dodge && !i.sprint) {
      const result = this.bard.conduct(p, this.bardContext());
      if (result === 'call') {
        const phrase = data.classes.find(cls => cls.id === 'bard')!.abilities[0];
        p.qAt = now + ticks(phrase.cooldown * stats.cooldown);
      }
    }
    if (p.classId === 'ranger') {
      if (this.commandRangerSight(p, i)) i = { ...i, fire:false };
      this.commandRangerTracker(p, i);
      if (this.commandRangerField(p, i)) i = { ...i, fire:false };
    }
    if (p.classId === 'alchemist' && this.commandAlchemyTechnique(p, i)) i = { ...i, fire:false };
    this.interceptor.afterMove(p,interceptorWorld);
    if (tankWorld && i.technique1) {
      const command = this.classKits.commandTankWall(p, tankWorld);
      if (command) this.events.push({ type: 'sound', id: 'tank-wall-' + command, x: p.x, y: p.y, owner: p.id });
    }
    const handsBusy = this.interceptor.busy(p.id) || (carried || (p.classId === 'tank' && this.classKits.tankWallCarried(p.id, now))) && !(tankWorld && this.classKits.canTankPortFire(p,tankWorld));
    if (lineworkContext) this.linework.afterMove(p, lineworkContext);
    if(p.classId==='soldier')this.sniper.afterMove(p,now);
    if(footwork)this.skirmisher.afterMove(p,this.skirmisherContext());
    if (i.reload && !sniperReloadHandled && now >= p.overdriveUntil && !p.reloadAt && p.ammo < stats.magazine && (p.classId!=='ranger'||this.ranger.canPrimary(p,this.rangerContext())) && (p.classId!=='alchemist'||this.alchemy.canPrimary(p,this.alchemyContext())))
      {this.reload(p);if(p.classId==='soldier')this.marksman.reservePair(p,this.marksmanContext());}
    if(i.q){
      if(!this.classKits.commandEngineer(p,this.kitContext())&&now>=p.qAt)this.ability(p,'q');
    }
    for(const slot of ['technique1','technique2'] as const)if(i[slot])this.classKits.castEngineer(p,slot,this.kitContext());
    if (i.e && (now >= p.eAt || this.classKits.freeStep(p.id, now))) this.ability(p, 'e');
    if(p.classId==='soldier'&&i.technique1){if(p.skills.includes(sniperId))this.sniper.cast(p,this.sniperContext());else if(p.skills.includes(grenadierIds.entry))this.grenadier.cast(p,this.grenadierContext());else if(p.skills.includes(marksmanId))this.marksman.cast(p,this.marksmanContext());else this.skirmisher.cast(p,this.skirmisherContext());}
    if(p.classId==='soldier'&&i.technique2){if(p.skills.includes(sniperId))this.sniper.bore(p,this.sniperContext());else if(p.skills.includes(grenadierIds.entry))this.grenadier.shortCast(p,this.grenadierContext());else if(p.skills.includes(marksmanId))this.marksman.castPair(p,this.marksmanContext());else this.skirmisher.load(p,this.skirmisherContext());}
    if(p.classId==='heavy'&&i.technique1){if(lineworkContext)this.linework.cast(p,lineworkContext);else if(p.skills.includes(traverseIds.entry))this.traverse.cast(p,this.traverseContext());else this.flak.cast(p,this.flakContext());}
    if(p.classId==='heavy'&&i.technique2)this.flak.command(p,this.flakContext());
    if (i.ultimate && now >= p.ultimateAt) this.ability(p, 'ultimate');
    else if (p.classId === 'tank' && p.skills.includes(bastionIds.entry) && i.technique2 &&
        !p.input.ultimate && !i.technique1 && !i.technique3 && !carried && !handsBusy &&
        !i.q && !i.e && !i.dodge && !i.reload && !i.fire && i.supply < 0 &&
        len === 0 && this.bastionStance(p)) {
      const world = this.bastionWorld();
      if (!this.bastion.requestAdjustment(p, world)) {
        const ultimate = data.classes.find(cls => cls.id === 'tank')!.ultimate;
        const potency = 1 + (stats.effects.ultimatePotency ?? 0);
        const { allyShield = 0, allyArmor = 0 } = ultimate.effects ?? {};
        const shield = hasTalent(p, 'procession') ? 90 : allyShield;
        const location = this.bastion.plant(p, {
          shield: shield * potency, armor: allyArmor * potency, until: now + ticks(ultimate.duration),
        }, ticks(ultimate.cooldown * stats.ultimateCooldown), world);
        if (location) this.events.push({ type: 'sound', id: 'tank-gate-plant', owner: p.id, ...location });
      }
    }
    if(p.classId==='soldier')this.skirmisher.advanceLoad(p,this.skirmisherContext());
    this.traverse.advance(p,this.traverseContext());
    const loading=p.classId==='soldier'&&this.skirmisher.isLoading(p.id);
    if (i.fire && !handsBusy && !sniperReloadHandled && !p.reloadAt && !loading && !this.grenadier.blocksPrimary(p.id) && !this.sniper.blocksPrimary(p.id) && !this.flak.blocksPrimary(p.id,now) && !this.traverse.blocksPrimary(p.id,now) && !this.linework.blocksPrimary(p.id,now) && (p.classId!=='ranger'||this.ranger.canPrimary(p,this.rangerContext())) && (p.classId!=='alchemist'||this.alchemy.canPrimary(p,this.alchemyContext()))) {
      // A new trigger press starts now; sustained fire retains fractional debt.
      // This supports rates above 30Hz without catching up missed idle shots.
      if (!p.wasFiring) p.fireAt = Math.max(p.fireAt, now);
      for (let burst = 0; burst < 3 && now >= p.fireAt; burst++) {
        if (p.ammo > 0 || now < p.overdriveUntil) this.fire(p);
        else {
          this.reload(p);
          break;
        }
      }
    }
    p.wasFiring = i.fire && !handsBusy && !sniperReloadHandled && !p.reloadAt && !loading && !this.grenadier.blocksPrimary(p.id) && !this.sniper.blocksPrimary(p.id) && !this.flak.blocksPrimary(p.id,now) && !this.traverse.blocksPrimary(p.id,now) && !this.linework.blocksPrimary(p.id,now);
  }
  private creditBardPrimary(shot: Shot, owner: Player | undefined, actual: number) {
    const note = this.bardPrimaryShots.get(shot.id);
    if (!note) return;
    this.bard.primaryHit(owner, actual, this.combatTick, note, (player, stage) => {
      this.events.push({ type: 'sound', id: 'bard-answer-proof', owner: player.id, x: stage.x, y: stage.y });
    });
  }

  private writPrimaryHit(shot: Shot, p: Player | undefined, target: string, actual: number) {
    const proofId = this.writPrimaryShots.get(shot.id);
    if (p && proofId !== undefined && this.crossingWrit.proofId(p) === proofId) {
      this.crossingWrit.creditPrimary(p, shot.id, target, actual, this.crossingWritWorld());
    }
  }

  private assassinWritStatus(id: string) {
    const p = this.players.get(id);
    if (p?.classId !== 'assassin' || !p.skills.includes(crossingWritId)) return {};
    return { crossingWrit: this.crossingWrit.status(p, this.crossingWritWorld(), this.phase === 'combat') };
  }

  private crossingWritWorld(): CrossingWritWorld {
    const game = this;
    let targets: RangerTarget[] | undefined;
    return {
      tick: this.combatTick, bounds: this.arena.bounds, obstacles: this.obstacles, lava: this.arena.lavaPits,
      get targets() { return targets ??= game.directTargets(); },
      nextId: () => this.id(),
      passage: p => this.classKits.status(p.id, this.combatTick).passageUntil > this.combatTick,
      recovery: p => ticks(data.classes.find(cls => cls.id === 'assassin')!.ultimate.cooldown * this.stats(p).ultimateCooldown),
      strike: (p, target, origin, amount) => this.strikeDirect(p.id, target, amount * this.stats(p).ability, origin),
      note: (p, state, position) => this.events.push({ type: 'sound', id: 'assassin-writ-' + state, owner: p.id, x: position.x, y: position.y }),
    };
  }

  private assassinSlipStatus(id: string) {
    const owner = this.players.get(id);
    if (owner?.classId !== 'assassin' || !owner.skills.includes(slipRouteId)) return {};
    return { slipRoute: this.slipRoute.status(owner, this.assassinSlipWorld(), this.phase === 'combat') };
  }

  private assassinSlipWorld(): SlipRouteWorld {
    const game = this, arena = this.arena, bounds = arena.bounds, obstacles = this.obstacles, now = this.combatTick;
    let threats: RangerTarget[] | undefined;
    function floor(point: Vec, radius: number) {
      return point.x >= bounds.x + radius && point.x <= bounds.x + bounds.width - radius &&
        point.y >= bounds.y + radius && point.y <= bounds.y + bounds.height - radius &&
        obstacles.every(rect => segmentRect(point, point, rect, radius) === null) &&
        arena.lavaPits.every(pit => distance(point, pit) > pit.radius + radius);
    }
    const echo = (owner: Player, origin: Vec, bend: Vec) => hasTalent(owner, 'decoy-veil') ? bend : origin;
    return {
      tick: now, cover: arena.obstacles, obstacles,
      get threats() {
        return threats ??= game.directTargets().filter(target => target.health > 0 && !target.key.startsWith('weak:'));
      },
      floor: point => floor(point, rule.playerRadius),
      passage: owner => this.classKits.status(owner.id, now).passageUntil > now,
      veilUntil: owner => this.classKits.status(owner.id, now).veilUntil,
      startVeil: owner => { this.ability(owner, 'q'); return this.classKits.status(owner.id, now).veilUntil; },
      canExchange: (owner, origin, bend) => floor(echo(owner, origin, bend), 18) && this.classKits.canTradeVeil(owner, now),
      exchange: (owner, origin, bend) => {
        const point = echo(owner, origin, bend);
        return floor(point, 18) ? this.classKits.tradeVeil(owner, this.kitContext(), point) : undefined;
      },
      echo: (owner, id) => this.classKits.slipEcho(owner.id, id, now),
      shiftEcho: (owner, id, point) => {
        const present = this.classKits.slipEcho(owner.id, id, now);
        if (!present || !floor(point, 18) || obstacles.some(rect => segmentRect(present, point, rect, 18)) ||
            arena.lavaPits.some(pit => segmentCircle(present, point, pit, pit.radius + 18) !== null)) return false;
        Object.assign(present, point);
        return true;
      },
      note: (owner, event, point) => this.events.push({ type: 'sound', id: 'assassin-slip-' + event, owner: owner.id, x: point.x, y: point.y }),
    };
  }

  private assassinDuelStatus(id: string) {
    const owner = this.players.get(id);
    if (owner?.classId !== 'assassin' || !owner.skills.includes(calledOpeningId)) return {};
    return { calledOpening: this.calledOpening.status(owner, this.calledOpeningWorld(), this.phase === 'combat') };
  }

  private calledOpeningWorld(): CalledOpeningWorld {
    const game = this;
    let targets: RangerTarget[] | undefined;
    return {
      tick: this.combatTick, bounds: this.arena.bounds, obstacles: this.obstacles,
      get targets() { return targets ??= game.directTargets(); },
      nextId: () => this.id(),
      recovery: owner => ticks(data.classes.find(cls => cls.id === 'assassin')!.abilities[1].cooldown * this.stats(owner).cooldown),
      passage: owner => this.classKits.freeStep(owner.id, this.combatTick),
      strike: (owner, target, amount) => this.strikeDirect(owner.id, target, amount * this.stats(owner).ability, owner),
      note: (owner, state, point) => this.events.push({type:'sound',id:'assassin-duel-'+state,owner:owner.id,x:point.x,y:point.y}),
    };
  }

  private mageFuseStatus(id: string) {
    const owner = this.players.get(id);
    if (owner?.classId !== 'mage' || !owner.skills.includes(fuseSealId)) return {};
    return { fuseSeal: this.fuseSeal.status(owner, this.fuseWorld(), this.phase === 'combat') };
  }

  private fuseWorld(): FuseWorld {
    let kit: ReturnType<Game['kitContext']> | undefined;
    return {
      tick: this.combatTick, bounds: this.arena.bounds, obstacles: this.obstacles, lava: this.arena.lavaPits,
      nextId: () => this.id(),
      recovery: owner => ticks(data.classes.find(cls => cls.id === 'mage')!.ultimate.cooldown * this.stats(owner).ultimateCooldown),
      hit: (owner, { from, to }, damage, touched) => {
        const stats = this.stats(owner);
        const potency = stats.ability * (1 + (stats.effects.ultimatePotency ?? 0));
        (kit ??= this.kitContext()).sweep(owner, from, to, fuseSealRules.width, damage * potency, touched, true);
      },
      note: (owner, event, at) => this.events.push({ type: 'sound', id: 'mage-fuse-' + event, owner: owner.id, x: at.x, y: at.y }),
    };
  }

  private mageSpatialStatus(id: string) {
    const owner = this.players.get(id);
    if (owner?.classId !== 'mage' || !owner.skills.includes(waymarkReturnId)) return {};
    return { waymark: this.waymarkReturn.status(owner,this.waymarkWorld(),this.phase === 'combat') };
  }

  private waymarkWorld(): WaymarkWorld {
    return {
      tick:this.combatTick,bounds:this.arena.bounds,obstacles:this.obstacles,lava:this.arena.lavaPits,radius:rule.playerRadius,
      nextId:() => this.id(),
      recovery:owner => ticks(data.classes.find(cls => cls.id === 'mage')!.abilities[1].cooldown*this.stats(owner).cooldown),
      note:(owner,event,at) => this.events.push({ type:'sound',id:'mage-waymark-'+event,owner:owner.id,x:at.x,y:at.y }),
    };
  }

  private magePivotStatus(id: string) {
    const owner = this.players.get(id);
    if (owner?.classId !== 'mage' || !owner.skills.includes(pivotSigilId)) return {};
    return { pivotSigil: this.pivotSigil.status(owner,this.pivotWorld(),this.phase === 'combat') };
  }

  private pivotWorld(): PivotWorld {
    let kit: ReturnType<Game['kitContext']> | undefined;
    return {
      tick:this.combatTick,players:this.players,bounds:this.arena.bounds,obstacles:this.obstacles,lava:this.arena.lavaPits,
      nextId:() => this.id(),
      recovery:owner => ticks(data.classes.find(cls => cls.id === 'mage')!.abilities[0].cooldown*this.stats(owner).cooldown),
      stroke:(owner,from,to,touched) => {
        const before = owner.damageDealt;
        (kit ??= this.kitContext()).sweep(owner,from,to,pivotSigilRules.halfWidth,
          pivotSigilRules.damage*this.stats(owner).ability,touched,true,
          { ticks:pivotSigilRules.slowTicks,multiplier:pivotSigilRules.ordinarySlow });
        return owner.damageDealt-before;
      },
      note:(owner,event,at) => this.events.push({ type:'sound',id:'mage-pivot-'+event,owner:owner.id,x:at.x,y:at.y }),
    };
  }

  private medicStatus(id: string) {
    const owner = this.players.get(id);
    if (owner?.classId !== 'medic') return {};
    const combat = this.phase === 'combat';
    return {
      ...(owner.skills.includes(fieldSurgeryIds.entry) ? { fieldDressing: this.fieldSurgery.status(owner, this.surgeryWorld(), combat) } : {}),
      ...(owner.skills.includes(precautionWrapId) ? { precautionWrap: this.preventiveCare.status(owner, this.precautionWorld(), combat) } : {}),
      ...(owner.skills.includes(rapidResponseIds.entry) ? { rapidResponse: this.rapidResponse.status(owner, this.responseWorld(), combat) } : {}),
    };
  }

  private precautionWorld(): PrecautionWorld {
    return {
      tick: this.combatTick, players: this.players, obstacles: this.obstacles,
      bounds: this.arena.bounds, lavaPits: this.arena.lavaPits,
      nextId: () => this.id(),
      recovery: owner => ticks(data.classes.find(cls => cls.id === 'medic')!.abilities[0].cooldown * this.stats(owner).cooldown),
      heal: (owner, patient, base, ceiling) => {
        const scale = this.difficulty.healing * this.modifier('healing');
        if (scale <= 0) return 0;
        const before = patient.health;
        this.heal(owner, patient, Math.min(base * this.stats(owner).ability, ceiling / scale));
        return patient.health - before;
      },
      report: (owner, state, point) => this.events.push({ type: 'sound', id: 'medic-precaution-' + state,
        owner: owner.id, x: point.x, y: point.y }),
    };
  }

  private responseWorld(): RapidResponseWorld {
    return {
      tick: this.combatTick, players: this.players, obstacles: this.obstacles, playerRadius: rule.playerRadius,
      nextId: () => this.id(),
      recovery: owner => ticks(data.classes.find(cls => cls.id === 'medic')!.abilities[1].cooldown * this.stats(owner).cooldown),
      heal: (owner, patient, base) => {
        const before = patient.health;
        this.heal(owner, patient, base * this.stats(owner).ability);
        return patient.health - before;
      },
      report: (owner, state, point) => this.events.push({ type: 'sound', id: 'medic-response-' + state,
        owner: owner.id, x: point.x, y: point.y }),
    };
  }

  private surgeryWorld(): FieldSurgeryWorld {
    return {
      tick: this.combatTick,
      players: this.players,
      obstacles: this.obstacles,
      nextId: () => this.id(),
      recovery: owner => ticks(data.classes.find(cls => cls.id === 'medic')!.abilities[0].cooldown * this.stats(owner).cooldown),
      heal: (owner, patient, base) => {
        const before = patient.health;
        this.heal(owner, patient, base * this.stats(owner).ability);
        return patient.health - before;
      },
      report: (owner, state, at) => this.events.push({ type: 'sound', id: 'medic-dressing-' + state,
        owner: owner.id, x: at.x, y: at.y }),
    };
  }

  private bastionWorld() {
    return { tick: this.combatTick, playerRadius: rule.playerRadius, bounds: this.arena.bounds,
      obstacles: this.obstacles, lavaPits: this.arena.lavaPits };
  }

  private bastionStance(p: Player) {
    return p.x === p.oldX && p.y === p.oldY &&
      p.dashUntil <= this.combatTick && p.reloadAt <= this.combatTick &&
      !this.interceptor.stateSnapshot(p.id);
  }

  private bastionStatus(p: Player | undefined) {
    if (p?.classId !== 'tank' || !p.skills.includes(bastionIds.entry)) return {};
    const stationary = this.phase === 'combat' && this.bastionStance(p) &&
      Math.hypot(p.input.moveX, p.input.moveY) === 0 && !p.input.fire && !this.classKits.tankWallCarried(p.id, this.combatTick);
    if (!stationary) return { bastionCanPlant: false };
    const world = this.bastionWorld();
    const bastionAdjustment = this.bastion.readyAdjustment(p, world);
    return { bastionCanPlant: this.bastion.canPlant(p, world), ...(bastionAdjustment ? { bastionAdjustment } : {}) };
  }

  private admitBastionGuard(id: string, guard: { shield: number; armor: number; until: number }) {
    const target = this.players.get(id);
    if (!target?.connected || target.status !== 'active') return false;
    const now = this.combatTick, old = this.classKits.status(id, now);
    const shield = Math.min(guard.shield, Math.max(0, this.maximumShield(target) - target.shield - target.supplyShield));
    const offersShield = shield > old.shield && old.shieldUntil <= guard.until;
    const offersArmor = guard.armor > old.armor && old.armorUntil <= guard.until;
    if (offersShield) this.classKits.grantShield(id, shield, guard.until, now);
    if (offersArmor) this.classKits.protect(id, 0, guard.armor, guard.until, now);
    if (offersShield || offersArmor) {
      this.events.push({ type: 'sound', id: 'tank-gate-claim', owner: id, x: target.x, y: target.y });
      return true;
    }
    return false;
  }

  private reload(p: Player) {
    if(p.classId==='heavy')this.linework.interrupt(p.id);
    if(p.classId==='soldier')this.skirmisher.interrupt(p.id);
    if(p.classId==='alchemist')this.events.push({type:'sound',id:'alchemy-refill',owner:p.id,x:p.x,y:p.y});
    if(p.classId==='ranger')this.events.push({type:'sound',id:'ranger-replenish',owner:p.id,x:p.x,y:p.y});
    const w = data.weapons.find((w) => w.id === p.weapon)!;
    p.reloadAt = this.combatTick + ticks(w.reloadTime * this.stats(p).reload);
    if(p.classId==='swordsman'||p.classId==='summoner')this.events.push({type:'sound',id:p.classId==='swordsman'?'sword-recover':'summoner-rebind',owner:p.id,x:p.x,y:p.y});
  }
  private useSupply(p: Player, index: number) {
    const slot = p.supplies[index],
      now = this.combatTick;
    if (!slot?.count || now < p.supplyAt) return;
    const item = data.supplies.find((s) => s.id === slot.id);
    if (!item) return;
    switch (item.effect) {
      case 'heal':
        if (p.health >= p.maxHealth) return;
        this.heal(p, p, item.amount);
        break;
      case 'moveSpeed':
        p.adrenalineUntil = now + ticks(item.duration);
        break;
      case 'shield':
        this.limitPersonalShield(p);
        p.supplyShield = Math.min(item.amount,Math.max(0,this.maximumShield(p)-p.shield-this.classKits.status(p.id,now).shield));
        if(!p.supplyShield)return;
        p.supplyShieldUntil = now + ticks(item.duration);
        break;
      case 'cleanse':
        if (p.health >= p.maxHealth && p.slowUntil <= now && p.poisonUntil <= now) return;
        p.slowUntil = 0;
        this.clearPoison(p);
        this.heal(p, p, item.amount);
        break;
      case 'revive': {
        if (!combatReviveAllowed(this.settings.difficulty,p.classId)) return;
        const ally = this.roster()
          .filter((a) => a.status === 'downed' && distance(p, a) <= 100)
          .sort((a, b) => distance(p, a) - distance(p, b) || a.id.localeCompare(b.id))[0];
        if (!ally) return;
        this.revive(ally, p);
        break;
      }
      case 'barrier':
        this.fields.push({
          id: this.id(),
          owner: p.id,
          kind: 'barrier',
          x: p.x,
          y: p.y,
          radius: 85,
          until: now + ticks(item.duration),
          potency: item.amount,
        });
        break;
      case 'reload':
        if (p.ammo === this.stats(p).magazine && !p.reloadAt) return;
        p.ammo = this.stats(p).magazine;
        p.reloadAt = 0;
        break;
      case 'abilityCooldown':
        if (p.qAt <= now && p.eAt <= now) return;
        p.qAt = now + Math.ceil(Math.max(0, p.qAt - now) * (1 - item.amount));
        p.eAt = now + Math.ceil(Math.max(0, p.eAt - now) * (1 - item.amount));
        break;
      default:
        return;
    }
    slot.count--;
    if (!slot.count) slot.id = '';
    p.supplyAt = now + ticks(item.cooldown);
    this.events.push({
      type: 'sound',
      id: 'ui-confirm',
      owner: p.id,
      x: p.x,
      y: p.y,
    });
  }
  private emitBossShot(x:number,y:number,angle:number,speed:number,damage:number,radius=5) {
    const shot=this.emitShot('hostile',x,y,angle,speed,damage,radius);
    // These encounters already supply their own warned advanced-form repeats.
    if(shot && this.boss.variant!=='normal' && this.boss.id!=='bell-triplets' &&
      this.boss.id!=='hourglass-widow' && this.boss.id!=='chain-colossus' && this.boss.id!=='anatomist' && this.boss.id!=='plague-gardener' && this.boss.id!=='folded-man' && this.boss.id!=='red-comet' && this.boss.id!=='memory-taxer' && this.boss.id!=='choir-of-moths' && this.boss.id!=='unlit-astronomer' && this.boss.id!=='zero-hour-conductor' && this.boss.id!=='walking-district' && this.boss.id!=='last-knocker' && this.boss.id!=='uncounted' && this.boss.id!=='ossuary-leviathan' && this.boss.id!=='quarantine-heart' && this.boss.id!=='last-breath-saint' && this.boss.id!=='city-eater' && this.boss.id!=='crown-procession' && this.boss.id!=='choir' && this.boss.id!=='red-abbess' && this.boss.id!=='vesper-judge' && this.boss.id!=='pallbearer' && this.boss.id!=='cinder-foreman' && this.boss.id!=='canal-diver' && this.boss.id!=='clockmender' && this.boss.id!=='wire-seamstress' && this.boss.id!=='gravedigger' && this.boss.id!=='ink-notary' && this.boss.id!=='spore-beekeeper' && this.boss.id!=='ice-custodian' && this.boss.id!=='bridge-ferryman' && this.boss.id!=='porcelain-mourner' && this.boss.id!=='boiler-tender' && this.boss.id!=='mirror-undertaker' && this.boss.id!=='chalk-magistrate' && this.boss.id!=='wire-harpist' && this.boss.id!=='crow-shepherd' && this.boss.id!=='ledger-leech')
      this.brutalVolley.capture(this.combatTick,{x,y},angle,speed,damage,radius,bossThreat(this.boss.id).level,()=>this.id(),this.boss.variant);
    return shot;
  }
  private canEmitShots(owner:string,count:number){return this.shots.size+count<=6000&&(owner!=='hostile'||this.hostileShots+count<=rule.maximumHostileProjectiles);}
  private emitShot(
    owner: string,
    x: number,
    y: number,
    angle: number,
    speed: number,
    damage: number,
    radius = 5,
    pierce = 0,
    lifeSeconds = 12,
    visual?:Shot["visual"],
  ) {
    if (!this.canEmitShots(owner,1))
      return;
    const shot = this.freeShots.pop() ?? ({} as Shot);
    Object.assign(shot, {
      id: this.id(),
      owner,
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      radius,
      damage,
      expires: this.combatTick + ticks(lifeSeconds),
      pierce,
    });
    if(visual)shot.visual=visual;else delete shot.visual;
    this.shots.set(shot.id, shot);
    if (owner === 'hostile') this.hostileShots++;
    this.spawns.push({ ...shot });
    return shot;
  }
  private fire(p: Player) {
    if(p.classId==='ranger'){
      if(!this.ranger.canPrimary(p,this.rangerContext()))return;
      // Keep fractional spacing during held fire without banking idle draws.
      p.fireAt=Math.max(p.fireAt,this.combatTick-1);
    }
    if(p.classId==='alchemist'&&!this.alchemy.canPrimary(p,this.alchemyContext()))return;
    if(p.classId==='swordsman'&&!this.sword.canPrimary(p,this.combatTick))return;
    const w = data.weapons.find((w) => w.id === p.weapon)!,
      s = this.stats(p);
    if(p.classId==='heavy'&&this.traverse.openFeed(p.id)&&!this.canEmitShots('friendly',w.pellets+s.extraShots))return;
    const overdrive = this.combatTick < p.overdriveUntil;
    const braced = this.combatTick < p.braceUntil;
    if (!overdrive) p.ammo--;
    const rate = clamp(
      s.fireRate *
        (braced ? 1 + 0.3 * s.ability : 1) *
        (overdrive ? 1 + (hasTalent(p,'furnace-vents')?.4:.7) * (1 + (s.effects.ultimatePotency ?? 0)) : 1),
      0.35,
      2.5,
    );
    const interval = HZ / (w.fireRate * rate);
    p.fireAt += interval;
    const count = w.pellets + s.extraShots,
      field = Math.max(
        0,
        ...this.fields
          .filter((f) => f.kind === 'rally' && distance(fieldPosition(f,this.roster()), p) <= f.radius)
          .map((f) => f.potency),
      );
    const damage =
      w.damage *
      s.damage *
      (1 + field) *
      (this.rng.next() <
      (this.combatTick < this.classKits.status(p.id, this.combatTick).passageUntil ? 1 : s.crit)
        ? s.critMultiplier
        : 1);
    if(p.classId==='swordsman'){
      const reach=('meleeReach' in w?w.meleeReach:undefined)??swordRules.primaryReach;
      const arc=('meleeArcDegrees' in w?w.meleeArcDegrees:undefined)??swordRules.primaryArcDegrees;
      this.sword.primary(p,this.swordContext(),{damage,reach:Math.min(swordRules.maximumReach,reach*(1+(s.effects.bladeReach??0))),arc:arc*Math.PI/180,ordinaryTargets:swordRules.ordinaryTargets+s.pierce+s.extraShots,talents:this.swordTalents(p)});
      return;
    }
    const ordinaryCount = w.pellets + clamp(Math.floor(s.effects.extraShots ?? 0), 0, 3);
    const extraProjectile = count > ordinaryCount;
    const projectileDamage = extraProjectile ? damage * ordinaryCount / count : damage;
    const spreadDegrees = extraProjectile && ordinaryCount === 1 ? Math.max(w.spreadDegrees, 9) : w.spreadDegrees;
    if(p.classId==='ranger'){
      this.ranger.primary(p,this.rangerContext(),{damage:projectileDamage,speed:w.projectileSpeed,range:w.projectileSpeed*w.rangeSeconds,pierce:s.pierce,count,spread:spreadDegrees*Math.PI/180});
      return;
    }
    let admittedPrimaryRound=false;
    for (let n = 0; n < count; n++){
      const shot=this.emitShot(
        p.id,
        p.x,
        p.y,
        p.aim +
          (count > 1
            ? ((n / (count - 1) - 0.5) * spreadDegrees * this.modifier('spread') * Math.PI) / 180
            : ((this.rng.next() - 0.5) * spreadDegrees * this.modifier('spread') * Math.PI) /
              180),
        w.projectileSpeed,
        projectileDamage,
        4,
        s.pierce + (overdrive ? 2 : 0),
        w.rangeSeconds,
      );
      if(shot)admittedPrimaryRound=true;
      if(shot&&p.classId==='soldier')this.sniper.primaryReleased(p,this.combatTick);
      if(shot&&p.classId==='heavy'){this.flak.primaryReleased(p,this.combatTick);this.traverse.primaryReleased(p,this.combatTick);this.linework.primaryReleased(p,this.combatTick);}
      if (shot && p.classId === 'bard') this.bardPrimaryShots.set(shot.id, { x: p.x, y: p.y, at: this.combatTick });
      if (shot && p.classId === 'assassin') {
        const proofId = this.crossingWrit.proofId(p);
        if (proofId !== undefined) this.writPrimaryShots.set(shot.id, proofId);
      }
      if(shot&&p.classId==='summoner')this.summonerPrimaryShots.add(shot.id);
      if(shot&&p.classId==='alchemist')this.alchemyPrimaryShots.add(shot.id);
      if(shot&&this.chapterState){
        if(p.classId==='soldier'&&this.fields.some(f=>f.owner===p.id&&f.kind==='rally'&&f.potency>0&&distance(fieldPosition(f,this.roster()),p)<=f.radius))this.trainingShots.set(shot.id,'rallied-hit');
        if(p.classId==='assassin'&&this.classKits.untargetable(p.id,this.combatTick))this.trainingShots.set(shot.id,'concealed-hit');
      }
    }
    if(admittedPrimaryRound&&p.classId==='heavy')this.traverse.primaryRound(p,this.traverseContext());
    this.events.push({
      type: 'sound',
      id:
        p.classId === 'alchemist' ? 'alchemy-dose' : p.classId === 'summoner' ? 'summoner-beacon' : p.classId === 'bard'
          ? 'weapon-concertina'
          : p.classId === 'medic'
          ? 'weapon-injector'
          : p.classId === 'heavy'
            ? 'weapon-heavy-lmg'
            : p.classId === 'tank'
              ? 'weapon-shotgun'
              : p.classId === 'mage'
                ? 'weapon-grave-wand'
                : p.classId === 'engineer'
                  ? 'weapon-rivet'
                  : p.classId === 'assassin'
                    ? 'weapon-needle'
                    : 'weapon-pistol',
      owner: p.id,
      x: p.x,
      y: p.y,
    });
  }
  private ability(p: Player, slot: 'q' | 'e' | 'ultimate', alchemyPoint?: {x:number;y:number}, technique?: { reaction: ReactiveFitting } | { dressing: RestorativeFitting }) {
    const cl = data.classes.find((c) => c.id === p.classId)!,
      a = slot === 'ultimate' ? cl.ultimate : cl.abilities[slot === 'q' ? 0 : 1],
      s = this.stats(p),
      now = this.combatTick;
    const flaskPenalty = p.classId==='alchemist' && hasTalent(p,'second-extraction') ? alchemyRules.extractionCooldownPenalty : 0;
    if (technique && p.classId === 'alchemist' && slot === 'e') {
      const context = this.alchemyContext(), options = this.alchemyOptions(p);
      const advance = 'reaction' in technique;
      const paid = advance ? this.alchemy.react(p, p.eAt, context, options, technique.reaction)
        : this.alchemy.dress(p, p.eAt, context, options, technique.dressing);
      if (!paid) return;
      p.eAt = (advance ? p.eAt : now) + ticks((a.cooldown + flaskPenalty) * s.cooldown);
      return true;
    }
    if(p.classId==='engineer'&&!this.classKits.canCast(p,slot,this.kitContext()))return;
    if(p.classId==='alchemist'&&!this.alchemy.canCast(p,slot,this.alchemyContext(p.id,alchemyPoint),this.alchemyOptions(p)))return;
    if(p.classId==='swordsman'&&!this.sword.canCast(p,now))return;
    if(p.classId==='summoner'&&!this.retinue.canCast(p,slot,this.retinueContext(),this.summonerOptions(p)))return;
    if(p.classId==='ranger'&&(!this.ranger.canCast(p,slot,this.rangerContext(),this.rangerOptions(p))||(slot==='q'&&(p.reloadAt>now||p.ammo<(hasTalent(p,'crosswind')?3:1)))))return;
    if(p.classId==='ranger'&&slot==='q')p.ammo-=hasTalent(p,'crosswind')?3:1;
    if (slot === 'q') p.qAt = now + ticks(a.cooldown * s.cooldown);
    else if (slot === 'e' && !this.classKits.freeStep(p.id, now))
      p.eAt = now + ticks((a.cooldown + flaskPenalty) * s.cooldown);
    else if (slot === 'ultimate') p.ultimateAt = now + ticks(a.cooldown * s.ultimateCooldown);
    if(p.classId==='heavy'){this.traverse.beforeAbility(p,slot,this.traverseContext());this.linework.beforeAbility(p,slot);}
    const before={x:p.x,y:p.y},empowered=slot==='e'&&this.classKits.freeStep(p.id,now);
    if(!this.transforms.cast(p,slot,this.transformContext())){
    if(p.classId==='alchemist'){
      this.alchemy.cast(p,slot,this.alchemyContext(p.id,alchemyPoint),this.alchemyOptions(p));
    } else if(p.classId==='ranger'){
      this.ranger.cast(p,slot,this.rangerContext(),this.rangerOptions(p));
    } else if(p.classId==='summoner'){
      this.retinue.cast(p,slot,this.retinueContext(),this.summonerOptions(p));
    } else if (p.classId === 'swordsman') {
      this.sword.cast(p,slot,this.swordContext(),{potency:s.ability,reachBonus:s.effects.bladeReach??0,ultimateBonus:s.effects.ultimatePotency??0,ultimateDuration:s.effects.ultimateDuration??0,ultimateCharges:s.effects.ultimateCharges??0,ultimateRadius:s.effects.ultimateRadius??0,talents:this.swordTalents(p)});
    } else if (p.classId === 'bard') {
      this.bard.cast(p, slot, this.bardContext());
    } else if (['tank', 'mage', 'engineer', 'assassin'].includes(p.classId)) {
      this.classKits.cast(p, slot, this.kitContext());
    } else if (p.classId === 'heavy') {
      if (slot === 'q') {
        for (let index = 0; index < 14; index++) {
          const shot = this.emitShot(
            p.id,
            p.x,
            p.y,
            p.aim + ((index / 13 - 0.5) * 70 * Math.PI) / 180,
            700,
            (a.damage * s.ability) / 14,
            4,
            s.pierce,
            a.radius / 700,
          );
          if (shot){
            this.shotEffects.set(shot.id, {
              slowTicks: ticks(a.duration * (1 + (s.effects.suppressionDuration ?? 0))),
              slowMultiplier: 0.6,
              rangeRemaining: a.radius,
            });
            if(this.chapterState)this.trainingShots.set(shot.id,'suppressive-hit');
          }
        }
      } else if (slot === 'e') p.braceUntil = now + ticks(a.duration);
      else {
        p.overdriveUntil = now + ticks(a.duration + (s.effects.ultimateDuration ?? 0));
        p.reloadAt = 0;
      }
    } else if (p.classId === 'soldier') {
      if (slot === 'e') {
        for (let i = 0; i < 3; i++)
          this.emitShot(
            p.id,
            p.x,
            p.y,
            p.aim + (i - 1) * 0.018,
            900,
            (a.damage * s.ability) / 3,
            4,
            1,
          );
      } else {
        const ultimate = slot === 'ultimate',
          radius =
            a.radius * (ultimate ? 1 : 1 + (s.effects.rallyRadius ?? 0)) +
            (ultimate ? (s.effects.ultimateRadius ?? 0) : 0);
        this.fields.push({
          id: this.id(),
          owner: p.id,
          kind: 'rally',
          x: p.x,
          y: p.y,
          radius,
          until: now + ticks(a.duration + (ultimate ? (s.effects.ultimateDuration ?? 0) : 0)),
          potency: Math.min(
            0.8,
            (ultimate ? 0.35 * (1 + (s.effects.ultimatePotency ?? 0)) : 0.2) * s.ability,
          ),
          movement: ultimate ? 0 : 0.1,
        });
        if (ultimate) {
          for (const ally of this.roster())
            if (distance(ally, p) <= radius) {
              ally.ammo = this.stats(ally).magazine;
              ally.reloadAt = 0;
              ally.shield = Math.max(ally.shield, s.effects.ultimateShield ?? 0);
            }
          for (const shot of this.shots.values())
            if (shot.owner === 'hostile' && distance(shot, p) <= radius) this.removeShot(shot);
        }
      }
    } else if (slot === 'q')
      this.fields.push({
        id: this.id(),
        owner: p.id,
        kind: 'heal',
        x: p.x,
        y: p.y,
        radius: a.radius,
        until: now + ticks(a.duration),
        potency: 8 * s.ability,
      });
    else if (slot === 'e') {
      this.careForPatient(p,p,a.radius,20*s.ability);
      for (const ally of this.roster())
        if (ally.status === 'active' && distance(ally, p) <= a.radius) {
          this.heal(p, ally, 20 * s.ability);
          ally.slowUntil = 0;
        this.clearPoison(ally);
        }
    } else p.channelUntil = now + ticks(1);
    }
    this.transforms.afterCast(p,slot,before,empowered,this.transformContext());
    if(p.classId==='soldier'&&slot==='e'){this.skirmisher.burst(p,this.skirmisherContext());this.sniper.noteBurst(p,now,hasTalent(p,'breach-cadence')?ticks(.24):0);}
    if(p.classId==='swordsman'||p.classId==='summoner'||p.classId==='ranger'||p.classId==='alchemist')return;
    this.events.push({
      type: 'sound',
      id:
        slot === 'ultimate'
          ? 'ultimate-' + p.classId
          : slot === 'q' && p.classId === 'medic'
            ? 'revive'
            : 'ui-confirm',
      x: p.x,
      y: p.y,
    });
  }
  private resurrect(p: Player) {
    const s = this.stats(p),
      radius = 240 + (s.effects.ultimateRadius ?? 0),
      potency = 1 + (s.effects.ultimatePotency ?? 0);
    this.careForPatient(p,p,radius,40*potency);
    for (const ally of this.roster())
      if (distance(ally, p) <= radius) {
        if (ally.status === 'downed' || ally.status === 'eliminated') this.revive(ally, p);
        else if (ally.status === 'active') this.heal(p, ally, (hasTalent(p,'second-breath')?24:40) * potency);
        ally.slowUntil = 0;
          this.clearPoison(ally);
      }
    if (this.roster().length === 1) p.shield = Math.max(p.shield, 40 * potency);
    if (
      !this.director.hasIndependentBodies() &&
      !this.director.coreContact(p, p, radius) &&
      distance(p, this.boss) <= radius
    )
      this.hitBoss(p, 35 * potency);
    for (const weak of this.director.weakPoints())
      if (this.director.weakInRadius(p, radius, weak)) this.hitWeak(p, 35 * potency, weak.id);
    this.transforms.afterResurrection(p,this.transformContext());
  }
  private heal(source: Player, target: Player, amount: number) {
    const healed = Math.min(
      target.maxHealth - target.health,
      amount * this.difficulty.healing * this.modifier('healing'),
    );
    target.health += Math.max(0, healed);
    source.healing += Math.max(0, healed);
  }
  damage(p: Player, amount: number, grantInvulnerability = true, healthLossOnly = false) {
    this.limitPersonalShield(p);
    if (
      p.status !== 'active' ||
      this.combatTick < p.invulnerableUntil ||
      this.director.isSafe(p, this.combatTick)
    )
      return;
    const s = this.stats(p),
      armor = clamp(
        1 -
          (1 - Math.min(0.65, s.armor + this.classKits.status(p.id, this.combatTick).armor)) *
            (this.combatTick < p.braceUntil ? 1 - Math.min(0.8, (hasTalent(p,'shoulder-mantlet')?.25:.45) * s.ability) : 1),
        0,
        0.65,
      ),
      reduced = healthLossOnly ? amount : amount * (1 - armor),
      plate = !healthLossOnly && this.combatTick < p.supplyShieldUntil ? Math.min(p.supplyShield, reduced) : 0,
      afterKit = healthLossOnly ? reduced : this.classKits.shieldHit(p.id, reduced - plate, this.combatTick),
      blocked = healthLossOnly ? 0 : Math.min(p.shield, afterKit);
    p.supplyShield -= plate;
    p.shield -= blocked;
    const actual = Math.min(p.health, afterKit - blocked);
    p.health -= actual;
    if(actual>0&&p.classId==='soldier'){this.skirmisher.interrupt(p.id);this.grenadier.interruptHand(p.id);this.sniper.interrupt(p.id);}
    p.damageTaken += actual;
    this.scoreObserver?.damage(p.id, actual);
    if (grantInvulnerability) p.invulnerableUntil = this.combatTick + ticks(0.2);
    if (p.health <= 0) {
      this.clearPoison(p);
      p.status = 'downed';
      this.fieldSurgery.drop(p.id);
      this.rapidResponse.drop(p.id);
      this.preventiveCare.drop(p.id);
      this.pivotSigil.drop(p.id);
      this.waymarkReturn.drop(p.id);
      this.fuseSeal.drop(p.id);
      this.calledOpening.drop(p.id);
      this.slipRoute.drop(p.id);
      this.crossingWrit.drop(p.id);
      if(p.classId==='summoner')this.clearOwnerRetinue(p.id);
      if(p.classId==='ranger')this.clearOwnerRanger(p.id);
      if(p.classId==='alchemist')this.clearOwnerAlchemy(p.id);
      if(p.classId==='tank'){this.bastion.remove(p.id);this.interceptor.forget(p.id,p,this.combatTick);}
      if(p.classId==='tank')this.classKits.dropTankWall(p.id);
      if(p.classId==='heavy')this.traverse.cancelOwner(p.id,this.traverseAuthority());
      if(p.classId==='heavy')this.linework.dropOwner(p.id,{shot:id=>this.shots.get(id),remove:s=>this.removeShot(s)});
      if(p.classId==='heavy')for(const id of this.flak.cancelOwner(p.id)){const shot=this.shots.get(id);if(shot)this.removeShot(shot);}
      if(p.classId==='soldier'){this.skirmisher.remove(p.id);for(const id of this.sniper.cancelOwner(p.id)){const shot=this.shots.get(id);if(shot)this.removeShot(shot);}for(const id of this.grenadier.cancelOwner(p.id)){const shot=this.shots.get(id);if(shot)this.removeShot(shot);}}
      p.health = 0;
      p.downUntil = this.combatTick + ticks(rule.downedSeconds);
      p.reviveProgress = 0;
      p.channelUntil = 0;
      this.events.push({ type: 'sound', id: 'downed', x: p.x, y: p.y });
    }
  }
  private clearPoison(p:Player) {
    p.poisonUntil = p.poisonNextAt = p.poisonDamage = 0;
  }
  private stepPoison(p:Player) {
    if (!p.poisonUntil) return;
    if (this.combatTick <= p.poisonUntil && this.combatTick >= p.poisonNextAt) {
      p.poisonNextAt += ticks(clerkAppealRules.purplePoisonIntervalSeconds);
      this.damage(p,p.poisonDamage,false);
    }
    if (this.combatTick >= p.poisonUntil) this.clearPoison(p);
  }
  private purpleStamp(p:Player,amount:number,first:boolean) {
    if (p.status !== 'active' || this.combatTick < p.invulnerableUntil || this.director.isSafe(p,this.combatTick)) return false;
    // The percentage and ordinary impact belong to one accepted contact.
    if (first) {
      const loss = p.health * clerkAppealRules.purpleCurrentHealthFraction;
      p.health -= loss;
      if(loss>0&&p.classId==='soldier'){this.skirmisher.interrupt(p.id);this.grenadier.interruptHand(p.id);this.sniper.interrupt(p.id);}
      p.damageTaken += loss;
      this.scoreObserver?.damage(p.id, loss);
    }
    this.damage(p,amount);
    if (first && p.status === 'active') {
      const next = this.combatTick + ticks(clerkAppealRules.purplePoisonIntervalSeconds);
      p.poisonNextAt = p.poisonUntil > this.combatTick ? Math.min(p.poisonNextAt,next) : next;
      p.poisonUntil = Math.max(p.poisonUntil,this.combatTick + ticks(clerkAppealRules.purplePoisonSeconds));
      p.poisonDamage = Math.max(p.poisonDamage,clerkAppealRules.purplePoisonDamage * this.bossDamageScale());
    }
    return true;
  }
  private damageCurrentHealth(p: Player, fraction: number, minimumHealth: number) {
    if (p.status !== 'active' || this.combatTick < p.invulnerableUntil || this.director.isSafe(p,this.combatTick))
      return false;
    // This warned curse removes current health, not shield capacity or an armored hit.
    // Its once-per-seal budget lives in the Clerk controller; it never downs by itself.
    const actual = Math.min(p.health * fraction, Math.max(0,p.health-minimumHealth));
    p.health -= actual;
    if(actual>0&&p.classId==='soldier'){this.skirmisher.interrupt(p.id);this.grenadier.interruptHand(p.id);this.sniper.interrupt(p.id);}
    p.damageTaken += actual;
    this.scoreObserver?.damage(p.id, actual);
    p.invulnerableUntil = this.combatTick + ticks(0.2);
    return true;
  }
  private hitBoss(p: Player | undefined, amount: number, bypassArmor = false, attackOrigin?: {x:number;y:number}) {
    const source=p&&attackOrigin?{...p,x:attackOrigin.x,y:attackOrigin.y}:p;
    if(this.skirmish)return;
    const actual = Math.min(
      this.boss.health,
      amount *
        (p && this.boss.id==='quarantine-clerk' ? this.director.clerk.shelterMultiplier(source!,this.combatTick,this.boss.phase,this.boss.variant) : 1) *
        (this.boss.id !== 'choir' && this.combatTick < this.boss.vulnerableUntil ? 1.25 : 1) *
        (this.boss.id === 'black-ambulance' && this.director.civic.recovering ? 1.25 : 1) *
        (this.boss.id === 'hourglass-widow' ? this.director.endless.hourglass.bodyMultiplier(this.combatTick) : 1) *
        (this.boss.id === 'anatomist' ? this.director.services.anatomist.multiplier(this.combatTick) : 1) *
        (this.boss.id === 'plague-gardener' ? this.director.services.gardener.multiplier(this.combatTick) : 1) *
        (this.boss.id === 'folded-man' ? this.director.endless.folded.multiplier(this.combatTick) : 1) *
        (this.boss.id === 'red-comet' ? this.director.endless.comet.multiplier(this.combatTick) : 1) *
        (this.boss.id === 'memory-taxer' ? this.director.endless.taxer.multiplier(this.combatTick) : 1) *
        (this.boss.id === 'choir-of-moths' ? this.director.endless.moths.multiplier(this.combatTick) : 1) *
        (this.boss.id === 'unlit-astronomer' ? this.director.endless.astronomer.multiplier(this.combatTick) : 1) *
        (this.boss.id === 'zero-hour-conductor' ? this.director.endless.conductor.multiplier(this.combatTick) : 1) *
        (this.boss.id === 'red-abbess' ? this.director.services.abbess.multiplier(this.combatTick) : 1) *
        (this.boss.id === 'vesper-judge' ? this.director.services.judge.multiplier(this.combatTick) : 1) *
        (bypassArmor
          ? 1
          : this.director.district.bodyMultiplier(source, this.boss, this.combatTick) *
            this.director.raids.bodyMultiplier(this.combatTick) *
            this.director.endless.bodyMultiplier(this.combatTick)),
    );
    this.boss.health -= actual;
    if (actual > 0 && this.combatTick - this.boss.hurtAt >= ticks(0.3))
      this.boss.hurtAt = this.combatTick;
    this.creditHit(p, actual);
  }
  private creditHit(p: Player | undefined, actual: number) {
    if (p) {
      p.damageDealt += actual;
      const healing = this.stats(p).effects.healOnHit ?? 0;
      if (actual > 0 && healing > 0 && this.combatTick >= (this.healOnHitAt.get(p.id) ?? 0)) {
        const ally = this.roster()
          .filter((a) => a.status === 'active' && distance(a, p) <= 160 && a.health < a.maxHealth)
          .sort(
            (a, b) => a.health / a.maxHealth - b.health / b.maxHealth || a.id.localeCompare(b.id),
          )[0];
        if (ally) {
          this.heal(p, ally, healing);
          this.healOnHitAt.set(p.id, this.combatTick + ticks(0.25));
        }
      }
    }
  }
  private bossPhases() {
    return encounterPhases(this.boss.id,this.boss.variant);
  }
  private bossCastBlocked() {
    return !!this.accord || this.combatTick < this.phaseAttackReadyAt;
  }
  private wardenContext(){return {blocked:this.bossCastBlocked(),now:this.combatTick,boss:this.boss,phase:this.boss.phase,brutal:this.boss.variant!=='normal',target:this.aimTargets()[0]??{x:800,y:700},radius:this.bossDefinition().radius,obstacles:this.bossObstacles,id:()=>this.id()};}
  private resetWarden() {
    this.signatures=[];this.wardenPatrol.clear();this.wardenHitAt.clear();
    if(this.boss.id!=='lantern-warden')return;
    this.wardenPatrol.reset(this.wardenContext());
    this.signatures=this.wardenPatrol.step(this.wardenContext());
  }
  private bossDamageScale() {
    const cycle =
      this.settings.mode === 'endless'
        ? Math.floor(this.encounter / rule.endless.cycleEncounters)
        : 0;
    return (
      this.difficulty.damage *
      threatPressure(this.boss.id).damage *
      this.modifier('bossDamage') *
      (1 + cycle * rule.endless.damageGrowthPerCycle) *
      variantRules(this.boss.variant).damageMultiplier
    );
  }
  private stepWarden() {
    this.signatures=this.wardenPatrol.step(this.wardenContext());
    if(this.signatures.some(s=>s.phase==='warning'&&s.phaseTick===0))this.events.push({type:'sound',id:'warning',x:this.boss.x,y:this.boss.y});
    // The lantern extinguishes earlier auxiliary hazards at release so its
    // outlined trailing space is clear throughout every active sweep.
    if (this.signatures.some((sample) => sample.phase === 'active' && sample.phaseTick === 0)) {
      this.brutalVolley.clear();
      for (const shot of this.shots.values()) if (shot.owner === 'hostile') this.removeShot(shot);
      this.warnings.length = 0;
      for (let index = this.fields.length - 1; index >= 0; index--)
        if (this.fields[index].owner === 'hostile') this.fields.splice(index, 1);
    }
    for (const player of [...this.roster(),...this.retinueTargets()]) {
      if (player.status !== 'active' || this.combatTick < (this.wardenHitAt.get(player.id) ?? 0))
        continue;
      if (this.signatures.some((sample) => wardenCanHit(sample, player, rule.playerRadius))) {
        this.hurtTarget(player.id, WARDEN_SIGNATURE.contactDamage * this.bossDamageScale());
        this.wardenHitAt.set(player.id, this.combatTick + WARDEN_SIGNATURE.contactIntervalTicks);
      }
    }
  }
  private transformContext():TransformContext{return {
    tick:this.combatTick,players:this.roster(),fields:this.fields,kits:this.classKits,kit:this.kitContext(),id:()=>this.id(),stats:p=>this.stats(p),heal:(source,target,amount)=>this.heal(source,target,amount),
    shot:(p,point,angle,speed,damage,pierce,life=12,slow=0)=>{const shot=this.emitShot(p.id,point.x,point.y,angle,speed,damage,4,pierce,life);if(shot&&slow>0)this.shotEffects.set(shot.id,{slowTicks:ticks(slow),slowMultiplier:.6,rangeRemaining:speed*life});},
  };}
  private commandAlchemyTechnique(p: Player, i: InputFrame) {
    if (Number(i.technique1) + Number(i.technique2) + Number(i.technique3) !== 1 ||
        i.q || i.e || i.ultimate || i.dodge || i.sprint || i.reload || i.supply >= 0) return false;
    if (i.technique1) return p.skills.includes(reactiveIds.entry) && this.ability(p, 'e', undefined, { reaction:reactiveFitting(p.skills) });
    if (i.technique2) return p.skills.includes(preparedIds.entry) && this.alchemy.reserve(p, this.alchemyContext(), compoundFitting(p.skills));
    return p.skills.includes(restorativeIds.entry) && this.ability(p, 'e', undefined, { dressing:restorativeFitting(p.skills) });
  }
  private alchemyTechniqueStatus(p: Player) {
    const reactive = p.skills.includes(reactiveIds.entry), prepared = p.skills.includes(preparedIds.entry);
    const restorative = p.skills.includes(restorativeIds.entry);
    if (!reactive && !prepared && !restorative) return {};
    const c = this.alchemyContext();
    return {
      ...(reactive ? { alchemyReaction: this.alchemy.reactionStatus(p, p.eAt, c, this.alchemyOptions(p), reactiveFitting(p.skills)) } : {}),
      ...(prepared ? { alchemyReserve: this.alchemy.reserveStatus(p, c, compoundFitting(p.skills)) } : {}),
      ...(restorative ? { alchemyDressing: this.alchemy.dressingStatus(p, p.eAt, c, this.alchemyOptions(p), restorativeFitting(p.skills)) } : {}),
    };
  }
  private alchemyOptions(p:Player):AlchemyOptions {
    const s=this.stats(p),e=s.effects;
    return {potency:s.ability,radiusBonus:e.alchemyRadius??0,ultimateDurationBonus:ticks(e.ultimateDuration??0),ultimateCharges:e.ultimateCharges??0,ultimatePotency:e.ultimatePotency??0,talents:{splitPour:hasTalent(p,'split-pour'),settledBatch:hasTalent(p,'settled-batch'),secondExtraction:hasTalent(p,'second-extraction')}};
  }
  selectAlchemy(id:string,recipe:unknown){
    const p=this.players.get(id);
    return !!p&&this.alchemy.select(p,recipe,this.alchemyContext());
  }
  throwAlchemy(id:string,point:unknown){
    const p=this.players.get(id);
    if(!p||p.classId!=='alchemist'||!p.connected||p.status!=='active'||this.phase!=='combat'||this.combatTick<p.eAt||!point||typeof point!=='object'||Array.isArray(point))return false;
    const target=point as {x?:unknown;y?:unknown};
    if(typeof target.x!=='number'||typeof target.y!=='number'||!Number.isFinite(target.x)||!Number.isFinite(target.y)||Math.abs(target.x)>1e6||Math.abs(target.y)>1e6)return false;
    const before=p.eAt;
    this.ability(p,'e',{x:target.x,y:target.y});
    return p.eAt!==before;
  }
  private clearOwnerAlchemy(owner:string){
    this.alchemy.removeOwner(owner);
    for(const id of this.alchemyPrimaryShots){const shot=this.shots.get(id);if(shot?.owner===owner)this.removeShot(shot);}
  }
  private alchemyPrimaryHit(shot:Shot,p:Player|undefined,actual:number){
    if(p&&this.alchemyPrimaryShots.has(shot.id))this.alchemy.primaryHit(p,actual,this.alchemyContext());
  }
  // The intended building is a damage target at its near face. Every
  // other building and all fixed masonry still intercept this attack.
  private attackCover(target: Vec) {
    if (this.boss.id === 'walking-district') {
      const weak = 'kind' in target && target.kind === 'endless-prop' && 'role' in target &&
        target.role === 'block' && 'id' in target ? target.id :
        'key' in target && typeof target.key === 'string' && target.key.startsWith('weak:') ?
          Number(target.key.slice(5)) : undefined;
      if (typeof weak === 'number') {
        const cues = this.director.endless.cues().filter(q => q.id !== weak);
        return [...this.arena.obstacles, ...endlessSolids(cues, this.combatTick)];
      }
    }
    return this.obstacles;
  }
  private alchemyArea(a:AlchemyArea){
    const p=this.players.get(a.owner);
    if(!p?.connected||p.status!=='active'||p.classId!=='alchemist')return {damage:0,healing:0};
    const before=p.damageDealt, healed=p.healing;
    const visible=(target:{x:number;y:number})=>!this.attackCover(target).some(w=>segmentRect(a,target,w));
    for(const actor of this.minions.actors.values())if(distance(a,actor)<=a.radius+actor.radius&&visible(actor)){
      const actual=this.minions.hit(actor.id,a.damage,this.combatTick,a.slowTicks,a.slowMultiplier);
      this.creditHit(p,actual);
      if(a.training)this.observeTraining(p,'mixture-hit',actual);
    }
    if(a.damage>0){
      const weakHits=this.director.weakPoints().filter(w=>w.health>0&&this.director.weakInRadius(a,a.radius,w)&&visible(w));
      for(const weak of weakHits)this.hitWeak(p,a.damage,weak.id,a.origin);
      if(!this.skirmish&&!this.director.hasIndependentBodies()&&!weakHits.some(w=>this.director.damageTransfer(w.id))&&!this.director.coreContact(a,a,a.radius)&&distance(a,this.boss)<=a.radius+this.bossDefinition().radius&&visible(this.boss))this.hitBoss(p,a.damage,false,a.origin);
    }
    if(a.healing>0)for(const ally of this.roster())if((a.recipient===undefined||ally.id===a.recipient)&&ally.connected&&ally.status==='active'&&distance(a,ally)<=a.radius&&visible(ally))this.heal(p,ally,a.healing);
    return {damage:Math.max(0,p.damageDealt-before),healing:Math.max(0,p.healing-healed)};
  }
  private alchemyContext(aimOwner?:string,point?:{x:number;y:number}):AlchemyContext {
    return {tick:this.combatTick,combat:this.phase==='combat',paused:false,owners:this.roster(),bounds:this.arena.bounds,obstacles:this.obstacles,aimPoint:id=>id===aimOwner?point:undefined,needsHealing:id=>{const patient=this.players.get(id);return !!patient&&patient.health<patient.maxHealth;},dressingGround:point=>this.arena.lavaPits.every(pit=>distance(point,pit)>pit.radius),id:()=>this.id(),area:a=>this.alchemyArea(a),sound:(id,p)=>this.events.push({type:'sound',id,owner:p.id,x:p.x,y:p.y})};
  }
  private rangerOptions(p:Player):RangerOptions {
    const s=this.stats(p),e=s.effects;
    return {potency:s.ability,trapCapacityBonus:e.rangerTrapCapacity??0,trapDurationBonus:ticks(e.rangerTrapDuration??0),ultimateDurationBonus:ticks(e.ultimateDuration??0),ultimateCharges:e.ultimateCharges??0,ultimatePotency:e.ultimatePotency??0,ultimateRadius:e.ultimateRadius??0,talents:{crosswind:hasTalent(p,'crosswind'),linkedStakes:hasTalent(p,'linked-stakes'),longSurvey:hasTalent(p,'long-survey')}};
  }
  private clearOwnerRanger(owner:string){
    this.ranger.removeOwner(owner);
    for(const [id]of this.rangerShots){const shot=this.shots.get(id);if(shot?.owner===owner)this.removeShot(shot);}
  }
  private directTargets():RangerTarget[] {
    const targets:RangerTarget[]=[...this.minions.actors.values()].map(a=>({key:'ordinary:'+a.id,kind:'ordinary',x:a.x,y:a.y,oldX:a.oldX,oldY:a.oldY,radius:a.radius,health:a.health}));
    if(!this.skirmish&&!this.director.hasIndependentBodies()&&this.boss.health>0)targets.push({key:'boss',kind:'boss',x:this.boss.x,y:this.boss.y,oldX:this.bossPrevious.x,oldY:this.bossPrevious.y,radius:this.bossDefinition().radius,health:this.boss.health});
    for(const w of this.director.weakPoints())if(w.health>0)targets.push({key:'weak:'+w.id,kind:'boss',x:w.x,y:w.y,oldX:w.x,oldY:w.y,radius:w.radius,health:w.health});
    return targets;
  }
  private rangerSightStatus(p: Player) {
    if (!p.skills.includes(rangerSightIds.entry)) return {};
    return { rangerSight: this.ranger.sightStatus(p, this.rangerContext(), rangerSightFitting(p.skills), p.reloadAt > this.combatTick, p.ammo > 0) };
  }
  private commandRangerSight(p: Player, input: InputFrame) {
    if (!input.technique1 || !p.skills.includes(rangerSightIds.entry) || input.q || input.e || input.ultimate ||
      input.reload || input.sprint || input.dodge || input.supply >= 0) return false;
    const command = this.ranger.commandSight(p, this.rangerContext(), rangerSightFitting(p.skills),
      p.reloadAt > this.combatTick, p.ammo > 0, this.canEmitShots('friendly', 1), this.stats(p).ability);
    if (command === 'reserve') p.ammo--;
    return !!command;
  }
  private rangerFieldStatus(p:Player) {
    if (!p.skills.includes(rangerFieldIds.entry)) return {};
    return { rangerField:this.ranger.fieldStatus(p,this.rangerContext(),rangerFieldFitting(p.skills),p.reloadAt>this.combatTick,p.ammo>0) };
  }
  private commandRangerField(p:Player,input:InputFrame) {
    if (!input.technique3 || !p.skills.includes(rangerFieldIds.entry) || input.technique1 || input.technique2 ||
      input.q || input.e || input.ultimate || input.reload || input.sprint || input.dodge || input.supply>=0) return;
    return this.ranger.commandField(p,this.rangerContext(),rangerFieldFitting(p.skills),p.reloadAt>this.combatTick,()=>{
      if (p.ammo<=0) return false;
      p.ammo--;
      return true;
    });
  }
  private rangerTrackerWorld(): TrackerWorld {
    const game = this;
    return { tick:this.combatTick, combat:this.phase==='combat', paused:false, get owners() { return game.roster(); },
      target:key=>this.retinueEnemy(key), visible:(owner,target)=>!this.obstacles.some(wall=>segmentRect(owner,target,wall,2)!==null),
      recoverArrow:owner=>{
        const p=this.players.get(owner.id);
        if (!p || p.ammo >= this.stats(p).magazine) return false;
        p.ammo++;
        return true;
      }, sound:(id,p)=>this.events.push({type:'sound',id,owner:p.id,x:p.x,y:p.y}) };
  }
  private rangerTrackerStatus(p: Player) {
    if (!p.skills.includes(rangerTrackerIds.entry)) return {};
    return { rangerTracker:this.ranger.tracker.status(p,this.rangerTrackerWorld(),rangerTrackerFitting(p.skills)) };
  }
  private commandRangerTracker(p: Player, input: InputFrame) {
    if (!input.technique2 || !p.skills.includes(rangerTrackerIds.entry) || input.technique1 || input.q || input.e || input.ultimate ||
      input.reload || input.sprint || input.dodge || input.supply >= 0) return;
    this.ranger.tracker.command(p,this.rangerTrackerWorld(),rangerTrackerFitting(p.skills));
  }
  private rangerTrackHit(shot: Shot, p: Player | undefined, key: string, actual: number) {
    const track=this.rangerShots.get(shot.id)?.track;
    if (track && p && actual > 0) this.ranger.tracker.primaryHit(p,key,track,actual,this.rangerTrackerWorld());
  }
  private rangerContext():RangerContext {
    const game=this;
    return {tick:this.combatTick,combat:this.phase==='combat',paused:false,owners:this.roster(),bounds:this.arena.bounds,obstacles:this.obstacles,lava:this.arena.lavaPits,get targets(){return game.directTargets();},id:()=>this.id(),
      sound:(id,p)=>this.events.push({type:'sound',id,owner:p.id,x:p.x,y:p.y}),
      arrow:(a,primary)=>{
        const p=this.players.get(a.owner);if(!p?.connected||p.status!=='active')return;
        const shot=this.emitShot(a.owner,a.x,a.y,a.aim,a.speed,a.damage,3,a.pierce,a.range/a.speed);
        if(!shot)return;
        const track = primary && p.skills.includes(rangerTrackerIds.entry) ? { launchedAt:this.combatTick, origin:{x:a.x,y:a.y}, aim:a.aim } : undefined;
        this.rangerShots.set(shot.id,{x:a.x,y:a.y,track});
        this.shotEffects.set(shot.id,{slowTicks:0,slowMultiplier:1,rangeRemaining:a.range});
        if(a.training&&this.chapterState)this.trainingShots.set(shot.id,'drawn-hit');
      },
      strike: (owner, target, amount, slowTicks, slowMultiplier, origin, placedAt) => {
        const actual=this.strikeDirect(owner.id,target,amount,origin,slowTicks,slowMultiplier);
        if (actual > 0 && this.players.get(owner.id)?.skills.includes(rangerTrackerIds.stakes)) {
          this.ranger.tracker.triplineHit(owner,target.key,placedAt,actual,this.rangerTrackerWorld());
        }
        return actual;
      },
    };
  }
  private strikeDirect(ownerId: string, target: RangerTarget, amount: number, origin: Vec, slowTicks = 0, slowMultiplier = 1) {
    const p = this.players.get(ownerId);
    if (!p?.connected || p.status !== 'active' || this.attackCover(target).some(wall => segmentRect(origin, target, wall))) return 0;
    const before = p.damageDealt;
    if (target.kind === 'ordinary') {
      const actual = this.minions.hit(Number(target.key.slice(9)), amount, this.combatTick, slowTicks, slowMultiplier);
      this.creditHit(p, actual);
    } else if (target.key.startsWith('weak:')) {
      const weak = this.director.weakPoints().find(point => point.id === Number(target.key.slice(5)));
      if (weak && this.director.weakContact(origin, target, weak, 0) !== null) this.hitWeak(p, amount, weak.id, origin);
    } else if (!this.director.coreContact(origin, target, 0)) this.hitBoss(p, amount, false, origin);
    return p.damageDealt - before;
  }
  private summonerStatus(id: string) {
    const player = this.players.get(id);
    if (player?.classId !== 'summoner') return {};
    const options = this.summonerOptions(player);
    const context = this.retinueContext(false);
    const status = {
      ...this.retinue.status(player, this.combatTick, options),
      retinueCommands: this.retinue.commands(player, context, options),
    };
    const ownsCohort = player.skills.includes(cohortIds.entry);
    const ownsBond = player.skills.includes(bondIds.entry);
    const ownsFormation = player.skills.includes(formationIds.entry);
    if (!ownsCohort && !ownsBond && !ownsFormation) return status;
    const busy = this.retinueBusy(player);
    return {
      ...status,
      ...(ownsCohort ? { cohort: this.retinue.cohortStatus(player, context, cohortFitting(player.skills), busy, player.ammo > 0) } : {}),
      ...(ownsBond ? { bond: this.retinue.bondStatus(player, context, bondFitting(player.skills), busy, player.ammo >= bondRules.focus) } : {}),
      ...(ownsFormation ? { formation: this.retinue.formationStatus(player, context, formationFitting(player.skills), busy, player.ammo >= formationRules.focus) } : {}),
    };
  }
  private retinueBusy(player: Player) {
    return Boolean(player.reloadAt || player.channelUntil || player.sprinting || this.combatTick < player.dashUntil);
  }
  private commandCohort(player: Player, input: InputFrame) {
    if (!input.technique1 || !player.skills.includes(cohortIds.entry) || this.retinueBusy(player) ||
      input.technique2 || input.technique3 || input.q || input.e || input.ultimate || input.reload || input.dodge || input.sprint || input.supply >= 0) return false;
    const order = this.retinue.commandCohort(player, this.retinueContext(), cohortFitting(player.skills), player.ammo > 0);
    if (order?.spentFocus) player.ammo--;
    return order !== undefined;
  }
  private commandBond(player: Player, input: InputFrame) {
    if (!input.technique2 || !player.skills.includes(bondIds.entry) || player.ammo < bondRules.focus || this.retinueBusy(player) ||
      input.technique1 || input.technique3 || input.q || input.e || input.ultimate || input.reload || input.dodge || input.sprint || input.supply >= 0) return false;
    if (!this.retinue.commandBond(player, this.retinueContext(), bondFitting(player.skills))) return false;
    player.ammo -= bondRules.focus;
    return true;
  }
  private commandFormation(player: Player, input: InputFrame) {
    if (!input.technique3 || !player.skills.includes(formationIds.entry) || this.retinueBusy(player) ||
      input.technique1 || input.technique2 || input.q || input.e || input.ultimate || input.reload || input.dodge || input.sprint || input.supply >= 0) return false;
    const order = this.retinue.commandFormation(player, this.retinueContext(), formationFitting(player.skills), player.ammo >= formationRules.focus);
    if (order?.spentFocus) player.ammo -= formationRules.focus;
    return order !== undefined;
  }
  private summonerOptions(p:Player):SummonerOptions {
    const s=this.stats(p),e=s.effects,w=data.weapons.find(w=>w.id===p.weapon)!;
    return {potency:s.ability*(1+('summonBond' in w?(w.summonBond??0):0)),healthBonus:e.summonHealth??0,damageBonus:(e.summonDamage??0)+Math.min(5,p.upgrades.damage??0)*data.rules.summoner.equipmentDamagePerLevel,speedBonus:e.summonSpeed??0,attackRateBonus:(e.summonAttackRate??0)+Math.min(5,p.upgrades['fire-rate']??0)*data.rules.summoner.equipmentAttackRatePerLevel,reachBonus:e.summonReach??0,capacityBonus:e.retinueCapacity??0,bonded:p.skills.includes(bondIds.entry),ultimateDurationBonus:ticks(e.ultimateDuration??0),ultimateExtraWarders:e.ultimateCharges??0,ultimatePotencyBonus:e.ultimatePotency??0,talents:{runningPack:hasTalent(p,'running-pack'),closedRanks:hasTalent(p,'closed-ranks'),patientCompany:hasTalent(p,'patient-company')}};
  }
  orderRetinue(id:string,order:unknown){const p=this.players.get(id);return !!p&&p.classId==='summoner'&&this.phase==='combat'&&this.retinue.order(p,order,this.retinueContext());}
  private clearOwnerRetinue(owner:string){
    this.retinue.removeOwner(owner);
    for(const [id]of this.retinueShots){const shot=this.shots.get(id);if(shot?.owner===owner)this.removeShot(shot);}
  }
  private retinueTargets(wardsOnly=false):Player[]{
    return [...this.retinue.entities.values()].flatMap(e=>{
      const owner=this.players.get(e.owner);
      if(!owner?.connected||owner.status!=='active'||e.health<=0||(e.temporary&&this.combatTick>=e.expires)||(wardsOnly&&e.kind!=='ward'))return [];
      return [{...owner,...(this.boss.id==='city-eater'?{radius:e.radius}:{}),id:'retinue:'+e.id,x:e.x,y:e.y,oldX:e.oldX,oldY:e.oldY,health:e.health,maxHealth:e.maxHealth,invulnerableUntil:0}];
    });
  }
  private retinueEnemy(key:string):SummonTarget|undefined{
    if(key==='boss')return !this.skirmish&&!this.director.hasIndependentBodies()&&this.boss.health>0?{key,kind:'boss',x:this.boss.x,y:this.boss.y,radius:this.bossDefinition().radius,health:this.boss.health}:undefined;
    if(/^ordinary:\d+$/.test(key)){const a=this.minions.actors.get(Number(key.slice(9)));return a&&a.health>0?{key,kind:'ordinary',x:a.x,y:a.y,radius:a.radius,health:a.health}:undefined;}
    if (/^weak:\d+$/.test(key)) {
      const a = this.director.weakPoints().find(w => w.id === Number(key.slice(5)));
      if (!a || a.health <= 0) return;
      const building = a.kind === 'endless-prop' && a.role === 'block'
        ? { x:a.x-a.width/2, y:a.y-a.height/2, width:a.width, height:a.height } : undefined;
      return {key,kind:'weak',x:a.x,y:a.y,radius:a.radius,health:a.health,...(building ? {building} : {})};
    }
  }
  private retinueContext(listEnemies = true):SummonerContext{
    // HUD checks only look up the current mark. Reserve the full target scan for combat.
    const keys=!listEnemies ? [] : ['boss',...this.director.weakPoints().map(w=>'weak:'+w.id),...this.minions.actors.keys()].map(k=>typeof k==='number'?'ordinary:'+k:k);
    return {tick:this.combatTick,combat:this.phase==='combat',paused:false,owners:this.roster(),bounds:this.arena.bounds,obstacles:this.obstacles,lava:this.arena.lavaPits,enemies:keys.flatMap(key=>{const target=this.retinueEnemy(key);return target?[target]:[];}),target:key=>this.retinueEnemy(key),id:()=>this.id(),sound:(id,p)=>this.events.push({type:'sound',id,owner:p.id,x:p.x,y:p.y}),
      strike:(owner,unit,target,amount,marked)=>{
        const p=this.players.get(owner.id);if(!p?.connected||p.status!=='active')return 0;
        if(this.attackCover(target).some(w=>segmentRect(unit,target,w)))return 0;
        const before=p.damageDealt;
        if(target.kind==='ordinary'){const actual=this.minions.hit(Number(target.key.slice(9)),amount,this.combatTick);this.creditHit(p,actual);if(marked)this.observeTraining(p,'retinue-hit',actual);}
        else if(target.kind==='weak'){const weak=this.director.weakPoints().find(w=>w.id===Number(target.key.slice(5)));if(weak&&this.director.weakContact(unit,target,weak,0)!==null)this.hitWeak(p,amount,weak.id,unit);}
        else if(!this.director.coreContact(unit,target,0))this.hitBoss(p,amount,false,unit);
        return p.damageDealt-before;
      },
      shoot:(owner,unit,target,amount,speed)=>{
        const shot=this.emitShot(owner.id,unit.x,unit.y,Math.atan2(target.y-unit.y,target.x-unit.x),speed,amount,3,0,Math.min(3,(unit.range+target.radius+80)/speed));
        if(shot)this.retinueShots.set(shot.id,{unit:unit.id,x:unit.x,y:unit.y});
        return shot?.id;
      }
    };
  }
  private retinueShotHit(shot:Shot,p:Player|undefined,key:string,actual:number){
    if(!p||p.classId!=='summoner'||!p.connected||p.status!=='active'||actual<=0)return;
    if (this.summonerPrimaryShots.has(shot.id)) {
      const context = this.retinueContext();
      this.retinue.bondHit(p, undefined, key, context);
      this.retinue.mark(p, key, actual, context);
    }
    const retinueShot = this.retinueShots.get(shot.id);
    if (retinueShot) {
      if (p.skills.includes(bondIds.entry)) this.retinue.bondHit(p, retinueShot.unit, key, this.retinueContext());
      if (p.skills.includes(cohortIds.relay)) this.retinue.cohortProjectileHit(p.id, shot.id, key, this.retinueContext());
      if (key.startsWith('ordinary:') && this.retinue.marked(p.id, key, this.combatTick)) this.observeTraining(p, 'retinue-hit', actual);
    }
  }
  private stepRetinueHazards(){
    if(!this.retinue.entities.size)return;
    for(const e of this.retinue.entities.values()){
      for(const f of this.fields)if(f.kind==='zone'&&distance(e,fieldPosition(f,this.roster()))<=f.radius+e.radius){this.retinue.slow(e.id,this.combatTick+ticks(.1));if(this.combatTick%HZ===0)this.retinue.hit(e.id,f.potency,this.combatTick);}
      if(this.combatTick>=this.arenaHazardAt&&this.combatTick%ticks(rule.arenaDifficulty.lavaHitIntervalSeconds)===0&&this.arena.lavaPits.some(pit=>segmentCircle({x:e.oldX,y:e.oldY},e,pit,pit.radius+e.radius)!==null))this.retinue.hit(e.id,rule.arenaDifficulty.lavaDamagePerSecond*rule.arenaDifficulty.lavaHitIntervalSeconds,this.combatTick);
    }
  }
  private swordsmanStatus(id: string) {
    const player = this.players.get(id);
    if (player?.classId !== 'swordsman') return {};
    const base = this.sword.status(id,this.combatTick);
    return { ...base,
      ...(player.skills.includes(measuredIds.entry)?{measuredStance:this.sword.measured.status(player,this.measuredStanceContext())}:{}),
      ...(player.skills.includes(counterstrokeIds.entry)?{counterstroke:this.sword.counterstroke.status(player,this.counterstrokeContext())}:{}),
      ...(player.skills.includes(pursuitIds.entry)?{pursuit:this.sword.pursuit.status(player,this.pursuitContext())}:{}),
    };
  }
  private swordSpecializationStrike(player: Player, aim: number, cut: { reach:number; arc:number; damage:number; ordinaryTargets:number }) {
    const before = player.damageDealt;
    this.swordContext().slash(player, aim, cut.reach, cut.arc, cut.damage * this.stats(player).ability, cut.ordinaryTargets, false);
    return player.damageDealt - before;
  }
  private pursuitContext(): PursuitContext {
    const tick = this.combatTick;
    return {
      tick, active:this.phase==='combat', id:()=>this.id(),
      canStrike: fighter => {
        const player = this.players.get(fighter.id);
        return !!player && player.ammo > 0 && !player.reloadAt && !player.channelUntil && !player.sprinting &&
          tick >= player.fireAt && this.sword.canPrimary(player,tick) && this.sword.status(player.id,tick).guardUntil === 0 &&
          !this.sword.measured.holding(player.id) && !this.sword.counterstroke.engaged(player.id);
      },
      strike: (fighter, shape) => {
        const player = this.players.get(fighter.id)!;
        player.ammo--;
        player.fireAt = tick + 1;
        return this.swordSpecializationStrike(player, fighter.aim, shape);
      },
      sound:(id,player)=>this.events.push({ type:'sound', id, owner:player.id, x:player.x, y:player.y }),
    };
  }
  private counterstrokeContext(): CounterstrokeContext {
    const tick = this.combatTick;
    return {
      tick, active:this.phase==='combat', nextId:()=>this.id(),
      canGuard: fighter=>{
        const player=this.players.get(fighter.id);
        return !!player&&tick>=player.eAt&&this.sword.canPrimary(player,tick)&&this.sword.status(player.id,tick).guardUntil===0;
      },
      payRecovery: fighter=>{
        const player=this.players.get(fighter.id)!;
        player.eAt=tick+ticks(swordRules.guardCooldown*this.stats(player).cooldown);
      },
      raiseGuard: (fighter,id,aim,until)=>this.sword.raiseReplyGuard(this.players.get(fighter.id)!,id,aim,tick,until),
      lowerGuard: id=>this.sword.lowerReplyGuard(id),
      cut: (fighter,aim,cut)=>{
        const player=this.players.get(fighter.id)!;
        this.swordSpecializationStrike(player, aim, cut);
      },
      needle: (fighter,aim,damage)=>{
        const player=this.players.get(fighter.id)!;
        const {needleSpeed,needleRadius,needleReach}=counterstrokeRules;
        return Boolean(this.emitShot(player.id,player.x,player.y,aim,needleSpeed,damage*this.stats(player).ability,
          needleRadius,0,needleReach/needleSpeed));
      },
      sound: (id,player)=>this.events.push({type:'sound',id,owner:player.id,x:player.x,y:player.y}),
    };
  }
  private measuredStanceContext(): MeasuredStanceContext {
    const tick = this.combatTick;
    return {
      tick, active: this.phase === 'combat', nextId: () => this.id(),
      canPlant: fighter => {
        const player = this.players.get(fighter.id);
        return !!player && tick >= player.qAt && this.sword.canPrimary(player,tick) &&
          this.sword.status(player.id,tick).guardUntil === 0;
      },
      payRecovery: fighter => {
        const player = this.players.get(fighter.id)!;
        const cooldown = data.classes.find(item => item.id === 'swordsman')!.abilities[0].cooldown;
        player.qAt = tick + ticks(cooldown * this.stats(player).cooldown);
      },
      strike: (fighter,aim,cut) => {
        const player = this.players.get(fighter.id)!;
        return this.swordSpecializationStrike(player, aim, cut);
      },
      sound: (id,player) => this.events.push({ type:'sound', id, owner:player.id,x:player.x,y:player.y }),
    };
  }
  private swordTalents(p:Player):SwordTalents{return {returnStep:hasTalent(p,'return-step'),openCircle:hasTalent(p,'open-circle'),secondWatch:hasTalent(p,'second-watch')};}
  private swordContext():SwordContext{return {
    captureReply:(owner,id,velocity,damage)=>{
      const p=this.players.get(owner);
      return !!p&&this.sword.counterstroke.capture(p,id,velocity,damage,this.counterstrokeContext());
    },
    tick:this.combatTick,players:this.roster(),id:()=>this.id(),
    sound:(id,source)=>this.events.push({type:'sound',id,owner:source.id,x:source.x,y:source.y}),
    move:(source,delta)=>{const p=this.players.get(source.id);if(!p)return;const next=moveBody(p,delta,rule.playerRadius,this.obstacles);p.x=next.x;p.y=next.y;},
    slash:(source,aim,reach,arc,amount,ordinaryTargets,training)=>{
      const p=this.players.get(source.id);if(!p||p.classId!=='swordsman')return;
      // A cut can damage one boss body/weak part, never multiply its boss budget across limbs.
      const weakHits=this.director.weakPoints().flatMap(weak=>{
        if(weak.health<=0)return [];
        const tip=swordTrace(p,aim,reach,arc,weak),time=this.director.weakContact(p,tip,weak,0);
        if(time===null)return [];
        for(const wall of this.attackCover(weak)){const block=segmentRect(p,tip,wall);if(block&&block.t<=time)return [];}
        return [{id:weak.id,time,distance:distance(p,weak)}];
      }).sort((a,b)=>a.distance-b.distance||a.id-b.id);
      if(weakHits.length)this.hitWeak(p,amount,weakHits[0].id);
      else if(!this.skirmish&&!this.director.hasIndependentBodies()){
        const hit=swordCircleContact(p,aim,reach,arc,this.boss,this.bossDefinition().radius,this.obstacles);
        if(hit&&!this.director.coreContact(p,hit.tip,0))this.hitBoss(p,amount);
      }
      const actors=[...this.minions.actors.values()].filter(a=>a.health>0&&swordCircleContact(p,aim,reach,arc,a,a.radius,this.obstacles)).sort((a,b)=>distance(p,a)-distance(p,b)||a.id-b.id).slice(0,ordinaryTargets);
      for(const actor of actors){const actual=this.minions.hit(actor.id,amount,this.combatTick);this.creditHit(p,actual);if(training)this.observeTraining(p,'measured-hit',actual);}
    },
  };}
  private bardStatus(id: string) {
    const p = this.players.get(id);
    if (p?.classId !== 'bard') return {};
    const meter = this.bard.status(id);
    const combat = this.phase === 'combat';
    const conduct = p.skills.includes(callAndResponseId), lament = p.skills.includes(lamentIds.entry);
    const deception = p.skills.includes(misdirectionIds.entry);
    if (!conduct && !lament && !deception) return meter;
    const context = this.bardContext();
    return { ...meter,
      ...(conduct ? { conducting:this.bard.conductorStatus(p,context,combat) } : {}),
      ...(lament ? { lamenting:this.bard.lament.status(p,context,combat,meter.cadence) } : {}),
      ...(deception ? { misdirecting:this.bard.misdirection.status(p,context,combat,meter.cadence) } : {}),
    };
  }

  private bardContext(): BardContext {
    return {
      ...this.kitContext(),
      kits: this.classKits,
      knownFanOrigin: this.sawGenericFan && this.settings.mode !== 'story' && !this.skirmish ? this.boss : undefined,
      terrain: { bounds: this.arena.bounds, lava: this.arena.lavaPits },
      shield: (ally, amount, until) => {
        this.classKits.grantShield(ally.id, amount, until, this.combatTick);
        this.limitPersonalShield(ally);
      },
      sound: (id, source) => this.events.push({ type: 'sound', id, owner: source.id, x: source.x, y: source.y }),
      eraseLine: (from, to, radius, maximum) => {
        let count = 0;
        for (const shot of this.shots.values()) {
          if (count >= maximum) break;
          if (shot.owner === 'hostile' && segmentCircle(from, to, shot, radius + shot.radius) !== null) {
            this.removeShot(shot);
            count++;
          }
        }
        return count;
      },
    };
  }
  private grenadierObstacles(){const gates=this.director.civic.solids(this.combatTick);return gates.length?[...this.arena.obstacles,...gates]:this.arena.obstacles;}
  private grenadierBody(from:Vec,to:Vec,radius:number,window:MotionWindow){
    let first:number|null=null;const take=(t:number|null)=>{if(t!==null&&(first===null||t<first))first=t;};
    if(!this.skirmish&&!this.director.hasIndependentBodies()&&this.boss.health>0){const a=motionAt(this.bossPrevious,this.boss,window.from),b=motionAt(this.bossPrevious,this.boss,window.to);take(segmentCircleXY(from.x-a.x,from.y-a.y,to.x-b.x,to.y-b.y,0,0,radius+this.bossDefinition().radius));}
    for(const weak of this.director.weakPoints())if(weak.health>0)take(this.director.weakContact(from,to,weak,radius,window));
    for(const actor of this.minions.actors.values())if(actor.health>0){const a=motionAt({x:actor.oldX,y:actor.oldY},actor,window.from),b=motionAt({x:actor.oldX,y:actor.oldY},actor,window.to);take(segmentCircleXY(from.x-a.x,from.y-a.y,to.x-b.x,to.y-b.y,0,0,radius+actor.radius));}return first;
  }
  private grenadierBlast(p:Player,point:Vec,damage:number,fraction=1){
    const walls=this.grenadierObstacles(),visible=(target:Vec)=>!walls.some(w=>segmentRect(point,target,w,0)!==null),sample=(target:Vec&{oldX?:number;oldY?:number})=>motionAt({x:target.oldX??target.x,y:target.oldY??target.y},target,fraction),radius=grenadierRules.blastRadius;
    for(const actor of this.minions.actors.values())if(actor.health>0){const at=sample(actor);if(distance(point,at)<=radius+actor.radius&&visible(at))this.creditHit(p,this.minions.hit(actor.id,damage,this.combatTick));}
    const weakHits=this.director.weakPoints().filter(w=>w.health>0&&visible(sample(w))&&this.director.weakContact(point,point,w,radius,{from:fraction,to:fraction})!==null);for(const weak of weakHits)this.hitWeak(p,damage,weak.id,point);
    const bossAt=motionAt(this.bossPrevious,this.boss,fraction);if(!this.skirmish&&!this.director.hasIndependentBodies()&&!weakHits.some(w=>this.director.damageTransfer(w.id))&&!this.director.coreContact(point,point,radius)&&distance(point,bossAt)<=radius+this.bossDefinition().radius&&visible(bossAt))this.hitBoss(p,damage,false,point);
  }
  private grenadierContext():GrenadierContext{return{tick:this.combatTick,bounds:this.arena.bounds,obstacles:this.grenadierObstacles(),stats:p=>this.stats(p),id:()=>this.id(),canEmit:()=>this.canEmitShots('friendly',1),shot:id=>this.shots.get(id),shoot:(p,speed,until)=>this.emitShot(p.id,p.x,p.y,p.aim,speed,0,grenadierRules.radius,0,(until-this.combatTick)/HZ,'canister'),remove:s=>this.removeShot(s),blast:(p,point,damage,fraction)=>this.grenadierBlast(p,point,damage,fraction),sound:(p,id,point=p)=>this.events.push({type:'sound',id,owner:p.id,x:point.x,y:point.y})};}
  private lineworkStatus(p:Player){const s=this.stats(p),penalty=Math.min(this.combatTick<p.braceUntil?.6:1,this.combatTick<p.overdriveUntil?.65:1),cl=data.classes.find(c=>c.id==='heavy')!;return this.linework.status(p,this.combatTick,{guideContext:p.skills.includes(lineworkIds.guide)?this.lineworkContext():undefined,canEmit:this.canEmitShots('friendly',1),magazineCapacity:s.magazine,cooldownScale:s.cooldown,ultimateCooldownScale:s.ultimateCooldown,uncommittedSpeed:this.movementSpeed(p)/penalty,overdriveTicks:ticks(cl.ultimate.duration+(s.effects.ultimateDuration??0))});}
  private lineworkBody(from:Vec,to:Vec,radius:number,window:MotionWindow,owner:string){
    let first:number|null=this.grenadierBody(from,to,radius,window);const take=(t:number|null)=>{if(t!==null&&(first===null||t<first))first=t;};
    for(const p of this.roster())if(p.id!==owner&&p.connected&&p.status==='active'&&p.health>0){const a=motionAt({x:p.oldX,y:p.oldY},p,window.from),b=motionAt({x:p.oldX,y:p.oldY},p,window.to);take(segmentCircleXY(from.x-a.x,from.y-a.y,to.x-b.x,to.y-b.y,0,0,radius+rule.playerRadius));}
    for(const p of this.retinue.entities.values())if(p.health>0){const a=motionAt({x:p.oldX,y:p.oldY},p,window.from),b=motionAt({x:p.oldX,y:p.oldY},p,window.to);take(segmentCircleXY(from.x-a.x,from.y-a.y,to.x-b.x,to.y-b.y,0,0,radius+p.radius));}
    for(const body of lineworkTemporaryConstructs(this.classKits.cues(),this.combatTick))take(constructHit(from,to,body,radius));return first;
  }
  private lineworkContext():LineworkContext{return{tick:this.combatTick,scope:this.settings.runId+':'+this.encounter+':'+this.currentArenaId,stats:p=>this.stats(p),canEmit:()=>this.canEmitShots('friendly',1),shoot:(p,speed,radius,seconds)=>this.emitShot(p.id,p.x,p.y,p.aim,speed,0,radius,0,seconds,'heavy-anchor'),shot:id=>this.shots.get(id),remove:s=>this.removeShot(s),bounds:this.arena.bounds,obstacles:this.obstacles,masonry:this.arena.obstacles,constructs:()=>lineworkTemporaryConstructs(this.classKits.cues(),this.combatTick),sound:(p,id,point=p)=>this.events.push({type:'sound',id,owner:p.id,x:point.x,y:point.y})};}
  private traverseContext():TraverseContext{return{postPathClear:(origin,body)=>!this.obstacles.some(w=>segmentRect(origin,body,w,1)!==null),tick:this.combatTick,stats:p=>this.stats(p),canEmit:()=>this.canEmitShots('friendly',1),shoot:(p,aim,damage,speed,radius,life)=>this.emitShot(p.id,p.x,p.y,aim,speed,damage,radius,0,life),sound:(p,id)=>this.events.push({type:'sound',id,owner:p.id,x:p.x,y:p.y})};}
  private traverseAuthority(){return{postPathClear:(origin:Vec,body:Vec)=>!this.obstacles.some(w=>segmentRect(origin,body,w,1)!==null),players:this.roster(),tick:this.combatTick,shot:(id:number)=>this.shots.get(id),remove:(s:Shot)=>this.removeShot(s)};}
  private flakContext():FlakContext{return{tick:this.combatTick,obstacles:()=>this.grenadierObstacles(),stats:p=>this.stats(p),canEmit:()=>this.canEmitShots('friendly',1),shoot:(p,speed,radius,seconds)=>this.emitShot(p.id,p.x,p.y,p.aim,speed,0,radius,0,seconds,'flak'),shot:id=>this.shots.get(id),remove:s=>this.removeShot(s),update:s=>this.events.push({type:'shots',shots:[{...s}]}),sound:(p,id,point=p)=>this.events.push({type:'sound',id,owner:p.id,x:point.x,y:point.y})};}
  private sniperContext():SniperContext{return{tick:this.combatTick,stats:p=>this.stats(p),id:()=>this.id(),canEmit:()=>this.canEmitShots('friendly',1),shoot:(p,damage)=>this.emitShot(p.id,p.x,p.y,p.aim,sniperRules.speed,damage,sniperRules.radius,0,sniperRules.lifeSeconds),sound:(p,id)=>this.events.push({type:'sound',id,owner:p.id,x:p.x,y:p.y})};}
  private marksmanContext(){return {
    tick:this.combatTick,stats:(p:Player)=>this.stats(p),
    shoot:(p:Player,damage:number)=>this.emitShot(p.id,p.x,p.y,p.aim,marksmanRules.speed,damage,marksmanRules.radius,0,marksmanRules.lifeSeconds),
    shootMany:(p:Player,damage:number,aims:readonly number[])=>{if(aims.length!==2||!this.canEmitShots(p.id,aims.length))return;return aims.map(aim=>this.emitShot(p.id,p.x,p.y,aim,marksmanRules.speed,damage,marksmanRules.radius,0,marksmanRules.lifeSeconds)!);},
    sound:(p:Player,id:string,point={x:p.x,y:p.y})=>this.events.push({type:'sound' as const,id,owner:p.id,x:point.x,y:point.y})
  };}
  private skirmisherContext():SkirmisherContext{
    return {tick:this.combatTick,players:this.roster(),obstacles:this.obstacles,terrain:{bounds:this.arena.bounds,lava:this.arena.lavaPits},stats:p=>this.stats(p),id:()=>this.id(),
      shoot:(p,point,aim,damage)=>{this.emitShot(p.id,point.x,point.y,aim,900,damage,4,1,1);this.events.push({type:'sound',id:'weapon-pistol',owner:p.id,x:point.x,y:point.y});},
      intercept:(p,from,to,radius)=>{const shot=[...this.shots.values()].filter(s=>s.owner==='hostile'&&segmentCircle(from,to,s,s.radius+radius)!==null&&!this.obstacles.some(w=>segmentRect(p,s,w,0)!==null)).sort((a,b)=>distance(p,a)-distance(p,b)||a.id-b.id)[0];if(!shot)return false;this.removeShot(shot);return true;},
      sound:(p,id)=>{this.events.push({type:'sound',id,owner:p.id,x:p.x,y:p.y});}
    };
  }
  private kitContext(): KitContext {
    const game=this;let targets:RangerTarget[]|undefined;
    return {
      tick: this.combatTick,
      players: this.roster(),
      obstacles: this.obstacles,
      terrain: {bounds:this.arena.bounds,lava:this.arena.lavaPits},
      get targets(){return targets??=game.directTargets();},
      sound:(id,owner)=>this.events.push({type:'sound',id,owner:owner.id,x:owner.x,y:owner.y}),
      boss: this.boss,
      minions: this.minions,
      stats: (p) => this.stats(p),
      id: () => this.id(),
      area: (source, point, radius, damage, slow = 1, slowTicks = 0, training, cover = false) => {
        const visible=(target:{x:number;y:number})=>!cover||!this.attackCover(target).some(w=>segmentRect(point,target,w,0)!==null);
        if (
          !this.director.hasIndependentBodies() &&
          !this.director.coreContact(point, point, radius) &&
          damage > 0 &&
          distance(point, this.boss) <= radius + this.bossDefinition().radius && visible(this.boss)
        )
          this.hitBoss(source, damage);
        for (const weak of this.director.weakPoints())
          if (damage > 0 && visible(weak) && this.director.weakInRadius(point, radius, weak))
            this.hitWeak(source, damage, weak.id);
        for (const actor of this.minions.actors.values())
          if (visible(actor) && distance(point, actor) <= radius + actor.radius){
            const actual=this.minions.hit(actor.id, damage, this.combatTick, slowTicks, slow);
            this.creditHit(source,actual);
            if(training)this.observeTraining(source,training,actual);
            if(source.classId==='mage'&&slow<1&&slowTicks>0)this.observeTraining(source,'sigil-control',actual);
          }
      },
      sweep: (source, from, to, radius, damage, touched, cover = false, slow) => {
        const visible=(target:{x:number;y:number})=>{
          if(!cover)return true;
          const dx=to.x-from.x,dy=to.y-from.y,t=Math.max(0,Math.min(1,((target.x-from.x)*dx+(target.y-from.y)*dy)/(dx*dx+dy*dy||1)));
          return !this.attackCover(target).some(w=>segmentRect({x:from.x+t*dx,y:from.y+t*dy},target,w,0)!==null);
        };
        if (
          !this.director.hasIndependentBodies() &&
          !this.director.coreContact(from, to, radius) &&
          !touched.has('boss') &&
          visible(this.boss) &&
          segmentCircle(from, to, this.boss, radius + this.bossDefinition().radius) !== null
        ) {
          this.hitBoss(source, damage);
          touched.add('boss');
        }
        for (const weak of this.director.weakPoints())
          if (
            !touched.has('weak-' + weak.id) &&
            visible(weak) &&
            this.director.weakContact(from, to, weak, radius) !== null
          ) {
            this.hitWeak(source, damage, weak.id);
            touched.add('weak-' + weak.id);
          }
        for (const actor of this.minions.actors.values())
          if (
            !touched.has('actor-' + actor.id) &&
            visible(actor) &&
            segmentCircle(
              { x: from.x - actor.oldX, y: from.y - actor.oldY },
              { x: to.x - actor.x, y: to.y - actor.y },
              { x: 0, y: 0 },
              radius + actor.radius,
            ) !== null
          ) {
            const movement = actor.kind === 'ordinary' ? slow : undefined;
            const actual=this.minions.hit(actor.id, damage, this.combatTick, movement?.ticks, movement?.multiplier);
            this.creditHit(source,actual);
            if(source.classId==='tank')this.observeTraining(source,'charge-hit',actual);
            if(source.classId==='assassin'&&this.classKits.untargetable(source.id,this.combatTick))this.observeTraining(source,'concealed-hit',actual);
            touched.add('actor-' + actor.id);
          }
      },
      shoot: (owner, from, aim, damage) => {
        const shot=this.emitShot(owner.id, from.x, from.y, aim, 650, damage, 3, 0, 1);
        if(shot&&owner.classId==='engineer'&&this.chapterState)this.trainingShots.set(shot.id,'construct-hit');
      },
      erase: (point, radius) => {
        for (const shot of this.shots.values())
          if (shot.owner === 'hostile' && distance(point, shot) <= radius) this.removeShot(shot);
      },
    };
  }
  private signatureContext(): SignatureContext {
    return {
      // Phase assistance blocks fresh casts; it does not interrupt committed work.
      paused: false,
      warn: () => { this.events.push({type:'sound',id:'warning'}); },
      cueSound: (id) => { this.events.push({type:'sound',id}); },
      damageMaximumHealth: (id,fraction) => {
        const p=this.players.get(id);
        if(!p&&/^retinue:\d+$/.test(id)){const e=this.retinue.entities.get(Number(id.slice(8)));return !!e&&this.retinue.hit(e.id,e.maxHealth*fraction,this.combatTick,true)>0;}
        if(!p||p.status!=='active'||this.combatTick<p.invulnerableUntil||this.director.isSafe(p,this.combatTick))return false;
        this.damage(p,p.maxHealth*fraction,true,true);return true;
      },
      random: () => this.rng.next(),
      purpleStamp: (id,amount,first) => { const p=this.players.get(id);if(!p&&/^retinue:\d+$/.test(id)){
        const entityId=Number(id.slice(8)), e=this.retinue.entities.get(entityId);if(!e)return false;
        if(first)this.retinue.hit(entityId,e.health*clerkAppealRules.purpleCurrentHealthFraction,this.combatTick,true);
        const actual=this.retinue.hit(entityId,amount,this.combatTick);
        if(first)this.retinue.poison(entityId,clerkAppealRules.purplePoisonDamage*this.bossDamageScale(),ticks(clerkAppealRules.purplePoisonSeconds),ticks(clerkAppealRules.purplePoisonIntervalSeconds),clerkAppealRules.purpleSlowMultiplier,this.combatTick);
        return actual>0;
      } return !!p && this.purpleStamp(p,amount,first); },
      variant: this.boss.variant,
      damageCurrentHealth: (id,fraction,minimumHealth) => {
        const player=this.players.get(id);
        if(!player&&/^retinue:\d+$/.test(id)){const e=this.retinue.entities.get(Number(id.slice(8)));return !!e&&this.retinue.hit(e.id,Math.max(0,Math.min(e.health*fraction,e.health-minimumHealth)),this.combatTick,true)>0;}
        return !!player && this.damageCurrentHealth(player,fraction,minimumHealth);
      },
      auxiliaryBusy: this.bossCastBlocked() || this.warnings.length > 0 || this.combatTick < this.boss.castEndsAt,
      hazardCircles:this.arena.lavaPits,
      tick: this.combatTick,
      bossId: this.boss.id,
      bossMaximumHealth: this.boss.maxHealth,
      arenaId: this.currentArenaId,
      hurtBoss: (amount, sourceId) =>
        this.hitBoss(sourceId ? this.players.get(sourceId) : undefined, amount, true),
      emitControlled: (point, angle, speed, damage, radius) =>
        this.emitShot('hostile', point.x, point.y, angle, speed, damage, radius)?.id,
      controlShot: (id, vx, vy) => {
        const shot = this.shots.get(id);
        if (!shot || shot.owner !== 'hostile' || !Number.isFinite(vx) || !Number.isFinite(vy))
          return false;
        if (shot.vx !== vx || shot.vy !== vy) {
          shot.vx = vx;
          shot.vy = vy;
          this.spawns.push({ ...shot });
        }
        return true;
      },
      removeHostile: (id) => {
        const shot = this.shots.get(id);
        if (shot?.owner === 'hostile') this.removeShot(shot);
      },
      relocateBoss: (point) => {
        const landing=bossFloorPosition(this.boss.id,point,this.bossDefinition().radius,this.arena.bounds,this.obstacles);
        this.boss.x = landing.x;
        this.boss.y = landing.y;
        this.bossPrevious = { ...landing };
      },
      interactors: this.roster()
        .filter((p) => p.status === 'active' && p.input.interact)
        .map((p) => p.id),
      restore: (id, amount) => {
        const p = this.players.get(id);
        if (p) this.heal(p, p, amount);
      },
      emitHostile: (point, angle, speed, damage, radius, range) => {
        const shot=this.emitBossShot(point.x,point.y,angle,speed,damage,radius);
        if (shot && range!==undefined) this.shotEffects.set(shot.id,{slowTicks:0,slowMultiplier:1,rangeRemaining:range});
        return shot?.id;
      },
      spawnOrdinary: (point, speed, health, damage, maximum) => {
        if (
          [...this.minions.actors.values()].filter((a) => a.kind === 'ordinary').length >= maximum
        )
          return;
        this.spawnMinion({
          kind: 'ordinary',
          ...point,
          speed,
          health: health * (this.boss.variant !== 'normal' ? 2 : 1),
          damage,
          radius: 12,
          lifeSeconds: 45,
        });
      },
      boss: this.boss,
      livingParticipants: this.boss.id==='chain-colossus' || this.boss.id==='ossuary-leviathan' ? this.roster().filter(p=>p.status==='active').length : undefined,
      radius: this.bossDefinition().radius,
      bounds: this.arena.bounds,
      obstacles: this.obstacles,
      bodyObstacles: this.bossObstacles,
      targets: [...this.roster().filter((p) => p.status === 'active'),...this.retinueTargets()],
      aimTargets: this.aimTargets(),
      damageScale: this.bossDamageScale(),
      brutal: this.boss.variant !== 'normal',
      projectileMultiplier:variantRules(this.boss.variant).projectileMultiplier,
      movementSpeedScale:this.difficulty.speed*this.modifier('bossSpeed')*threatPressure(this.boss.id).speed*(1+Math.min(rule.endless.maximumSpeedGrowth,(this.settings.mode==='endless'?Math.floor(this.encounter/rule.endless.cycleEncounters):0)*rule.endless.speedGrowthPerCycle)),
      phase: bossPatternPhase(this.boss.id,this.boss.variant,this.boss.phase),
      id: () => this.id(),
      damage: (id, amount, contact) => this.hurtTarget(id, amount, contact),
      spawnRat: (position, goal, speed, health, damage, maximum) => {
        if ([...this.minions.actors.values()].filter((a) => a.kind === 'rat').length >= maximum)
          return;
        this.spawnMinion({
          kind: 'rat',
          ...position,
          goalX: goal.x,
          goalY: goal.y,
          speed,
          health: health * (this.boss.variant !== 'normal' ? 2 : 1),
          damage,
          radius: 12,
          lifeSeconds: 30,
        });
      },
    };
  }
  private stepBoss() {
    const now = this.combatTick;
    if(this.boss.id==='quarantine-clerk')this.director.clerk.stepDomains(this.signatureContext());
    const fraction = this.boss.health / this.boss.maxHealth,
      phase = this.bossPhases().reduce(
        (last, p, i) => (fraction <= p.healthThreshold ? i : last),
        0,
      );
    if (phase > this.boss.phase && !this.accord) {
      this.boss.phase++;
      this.attackAt = this.bossPhases()[this.boss.phase].attacks.map(
        (attack, i) =>
          now +
          ticks(
            rule.phaseTransitionCastDelaySeconds +
              (this.boss.variant !== 'normal' &&
              bossPatternPhase(this.boss.id,this.boss.variant,this.boss.phase) === 3 &&
              'comboOffsetSeconds' in attack
                ? Number(attack.comboOffsetSeconds)
                : i * 1.25),
          ),
      );
      this.rescaleDepartures();
      // Keep each owner, target lock, weak point and release clock alive. Only
      // future casts use the new phase; phase entry is not an interruption.
      this.phaseAttackReadyAt = now + ticks(rule.phaseTransitionCastDelaySeconds);
      const assist = phaseShieldBreak(this.settings.difficulty,this.boss.variant);
      const count = this.roster().length;
      this.accord = assist ? {
        until: now + ticks(8),
        progress: 0,
        required: count === 1 ? 1 : count <= 8 ? 2 : 3,
        channelTicks:ticks(encounterAssists(this.settings.difficulty).shieldChannelSeconds),
        points:phaseBreakPoints(this.arena,encounterAssists('baby').shieldCircles).filter((_,i)=>this.settings.difficulty!=='easy'||i%2===0),
      } : null;
      this.events.push({ type: 'sound', id: 'boss-phase' });
    }
    if (this.accord) {
      const a = this.accord,
        occupiers = new Set<string>();
      for (const point of a.points) {
        const p = this.roster().find(
          (p) => p.status === 'active' && distance(p, point) <= 65 && !occupiers.has(p.id),
        );
        if (p) occupiers.add(p.id);
      }
      a.progress = occupiers.size >= a.required ? a.progress + 1 : 0;
      if (a.progress >= a.channelTicks) {
        this.accords++;
        this.clearShots();
        this.warnings.length = 0;
        for (let i = this.fields.length - 1; i >= 0; i--)
          if (this.fields[i].owner === 'hostile') this.fields.splice(i, 1);
        if (this.boss.id !== 'walking-district') this.director.reset(this.boss.id, this.boss.variant !== 'normal',false,this.boss.id==='quarantine-clerk');
        this.minions.clear();
        this.boss.castAt = this.boss.castReleaseAt = this.boss.castEndsAt = 0;
        this.boss.staggerUntil = now + ticks(4);
        this.boss.vulnerableUntil = now + ticks(4);
        for (const p of this.roster())
          if (p.status === 'active') this.heal(p, p, p.maxHealth * 0.15);
        this.accord = null;
        this.events.push({ type: 'sound', id: 'accord-success' });
      } else if (now >= a.until) this.accord = null;
    }
    if (now < this.boss.staggerUntil) {
      if (this.boss.id==='bell-triplets') this.director.raids.cancelTripletCast();
      if (this.boss.id==='hourglass-widow') this.director.endless.hourglass.reset();
      if (this.boss.id==='folded-man') this.director.endless.folded.interrupt(now);
      if (this.boss.id==='red-comet') this.director.endless.comet.reset(false);
      if (this.boss.id==='memory-taxer') this.director.endless.taxer.reset(false);
      if (this.boss.id==='choir-of-moths') this.director.endless.moths.reset(false);
      if (this.boss.id==='unlit-astronomer') this.director.endless.astronomer.reset(false);
      if (this.boss.id==='zero-hour-conductor') this.director.endless.conductor.interrupt(now);
      if (this.boss.id==='walking-district') this.director.endless.walking.interrupt(now);
      if (this.boss.id==='last-knocker') this.director.endless.knocker.interrupt(now);
      if (this.boss.id==='uncounted') this.director.endless.uncounted.interrupt(now);
      if (this.boss.id==='chain-colossus') this.director.raids.colossus.reset();
      if (this.boss.id==='ossuary-leviathan') this.director.raids.leviathan.reset(false);
      if (this.boss.id==='quarantine-heart') this.director.raids.heart.reset(false);
      if (this.boss.id==='crown-procession') this.director.raids.procession.reset(false);
      if (this.boss.id==='city-eater') this.director.raids.city.reset(false);
      if (this.boss.id==='last-breath-saint' && this.director.raids.saint.busy) this.director.raids.saint.interrupt(this.signatureContext());
      if (this.boss.id==='anatomist') this.director.services.anatomist.reset(false);
      if (this.boss.id==='plague-gardener') this.director.services.gardener.reset(false);
      if (this.boss.id==='choir') this.director.services.choir.reset(false);
      if (this.boss.id==='red-abbess') this.director.services.abbess.reset(false);
      if (this.boss.id==='vesper-judge') this.director.services.judge.reset(false);
      if (this.boss.id==='pallbearer') this.director.district.pallbearer.reset(false);
      if (this.boss.id==='cinder-foreman') this.director.district.foreman.reset(false);
      if (this.boss.id==='canal-diver') this.director.district.diver.reset(false);
      if (this.boss.id==='wire-seamstress') this.director.district.seamstress.reset(false);
      if (this.boss.id==='gravedigger') this.director.district.digger.reset(false);
      if (this.boss.id==='ink-notary') this.director.district.notary.reset(false);
      if (this.boss.id==='ice-custodian') this.director.district.custodian.reset(false);
      if (this.boss.id==='bridge-ferryman') this.director.district.ferryman.reset(false);
      if (this.boss.id==='porcelain-mourner') this.director.district.mourner.reset(false);
      if (this.boss.id==='boiler-tender') this.director.district.boiler.reset(false);
      if (this.boss.id==='mirror-undertaker') this.director.district.mirror.reset(false);
      if (this.boss.id==='chalk-magistrate') this.director.district.chalk.reset(false);
      if (this.boss.id==='wire-harpist') this.director.district.harp.reset(false);
      if (this.boss.id==='crow-shepherd') this.director.district.crow.reset(false);
      if (this.boss.id==='engine') this.director.district.engine.interrupt(now);
      if (this.boss.id==='regent') this.director.district.regent.interrupt(now);
      if (this.boss.id==='salt-patriarch') this.director.district.salt.interrupt(now);
      if (this.boss.id==='ledger-leech') this.director.district.ledger.reset(false);
      if (this.boss.id==='spore-beekeeper') {
        this.director.district.beekeeper.reset(false);
        this.director.district.beekeeper.cleanup(this.signatureContext());
      }
      if (this.boss.id==='clockmender') {
        this.director.district.clock.reset(false);
        this.director.district.clock.cleanup(this.signatureContext());
      }
      if(this.director.smallWakes.handles(this.boss.id)){this.director.smallWakes.reset(this.boss.id);this.brutalVolley.clear();}
      if(this.boss.id==='courier'){this.director.courier.reset();this.brutalVolley.clear();}
      if(this.boss.id==='ratcatcher'){this.director.ratcatcher.clearCast();this.brutalVolley.clear();}
      if(this.boss.id==='quarantine-clerk'){this.director.clerk.cancelCast();this.brutalVolley.clear();}
      if(this.boss.id==='tollkeeper'){this.director.civic.tollkeeper.reset();this.brutalVolley.clear();}
      if(this.boss.id==='chain-marshal'){this.director.civic.marshal.reset();this.brutalVolley.clear();}
      if(this.boss.id==='gate-widow'){this.director.civic.widow.reset();this.brutalVolley.clear();}
      if(this.boss.id==='black-ambulance'){this.director.civic.ambulance.reset();this.brutalVolley.clear();}
      if(this.boss.id==='lamplighter'){this.director.services.lamplighter.reset(now+ticks(1.5));this.brutalVolley.clear();}
      if(this.boss.id==='stationmaster'){this.director.services.stationmaster.reset(now+ticks(1.5));this.brutalVolley.clear();}
      if(this.boss.id==='sluice-keeper'){this.director.services.sluice.reset(now+ticks(1.5));this.brutalVolley.clear();}
      if(this.boss.id==='ash-baker'){this.director.services.baker.reset(now+ticks(1.5));this.brutalVolley.clear();}
      if(this.boss.id==='matron'){this.director.services.matron.reset(now+ticks(1.5));this.brutalVolley.clear();}
      if(this.boss.id==='alchemist'){this.director.services.alchemist.reset(now+ticks(1.5));this.brutalVolley.clear();}
      if(this.boss.id==='bellringer'){this.director.services.bellringer.reset(now+ticks(1.5));this.brutalVolley.clear();}
      if(this.boss.id==='glass-surgeon'){this.director.services.reset('glass-surgeon');this.brutalVolley.clear();}
      if(this.boss.id==='stitchwright'){this.director.services.reset('stitchwright');this.director.services.stitchwright.reset(now);this.brutalVolley.clear();}
      this.signatures = [];
      this.wardenPatrol.clear();
      return;
    }
    if (this.boss.id === 'lantern-warden') this.stepWarden();
    if (this.director.district.handles(this.boss.id))
      this.attackAt[0] = Math.max(this.attackAt[0] ?? now, this.director.district.nextSignatureAt);
    if (this.boss.id === 'glass-surgeon' || this.boss.id === 'anatomist' || this.boss.id === 'plague-gardener' || this.boss.id === 'choir' || this.boss.id === 'red-abbess' || this.boss.id === 'vesper-judge')
      this.attackAt[0] = Math.max(this.attackAt[0] ?? now, this.director.services.nextSignatureAt);
    if (this.director.raids.handles(this.boss.id))
      this.attackAt[0] = Math.max(this.attackAt[0] ?? now, this.director.raids.nextSignatureAt);
    if (this.director.endless.handles(this.boss.id))
      this.attackAt[0] = Math.max(this.attackAt[0] ?? now, this.director.endless.nextSignatureAt);
    if (this.director.earlyWatch.handles(this.boss.id))
      this.attackAt[0] = Math.max(this.attackAt[0] ?? now, this.director.earlyWatch.nextSignatureAt);
    if (this.director.smallWakes.handles(this.boss.id))
      this.attackAt[0] = Math.max(this.attackAt[0] ?? now, this.director.smallWakes.nextSignatureAt);
    if (this.boss.id === 'lamplighter' || this.boss.id === 'stationmaster' || this.boss.id === 'sluice-keeper' || this.boss.id === 'ash-baker' || this.boss.id === 'stitchwright' || this.boss.id === 'bellringer' || this.boss.id === 'alchemist' || this.boss.id === 'matron' || this.boss.id === 'black-ambulance' || this.boss.id === 'tollkeeper' || this.boss.id === 'chain-marshal' || this.boss.id === 'gate-widow') this.director.step(this.signatureContext());
    const attacks = this.bossPhases()[this.boss.phase].attacks;
    for (let index = 0; index < attacks.length; index++)
      if (
        !this.bossCastBlocked() &&
        now >= this.attackAt[index] &&
        (attacks[index].kind !== 'charge' || !this.director.charging) &&
        (this.boss.id !== 'tollkeeper' || !this.director.civic.tollkeeper.busy) &&
        (this.boss.id !== 'chain-marshal' || !this.director.civic.marshal.busy) &&
        (this.boss.id !== 'gate-widow' || !this.director.civic.widow.busy) &&
        (this.boss.id !== 'black-ambulance' || (index !== 0 && !this.director.civic.ambulance.busy)) &&
        (this.boss.id !== 'matron' || (index !== 0 && !this.director.services.matron.busy)) &&
        this.boss.id !== 'lamplighter' && this.boss.id !== 'stationmaster' && this.boss.id !== 'sluice-keeper' && this.boss.id !== 'ash-baker' && this.boss.id !== 'stitchwright' && this.boss.id !== 'alchemist' && this.boss.id !== 'bellringer' &&
        (this.boss.id!=='quarantine-clerk' || (!this.director.clerk.busy && (index!==0 || (now>=this.director.clerk.nextSignatureAt&&!this.warnings.length)))) &&
        (this.boss.id!=='ratcatcher' || (!this.director.ratcatcher.busy && (index!==0 || (now>=this.director.ratcatcher.nextSignatureAt && !this.warnings.length)))) &&
        (this.boss.id!=='courier' || (!this.director.courier.busy && (index!==0 || now>=this.director.courier.nextRouteAt))) &&
        (this.boss.id !== 'constable' || now >= this.boss.castEndsAt) &&
        (this.boss.id !== 'bell-triplets' || index !== 0 || !this.variantPressure.hasPendingRelease(now)) &&
        (this.boss.id !== 'anatomist' || !this.director.services.anatomist.occupied(now)) &&
        (this.boss.id !== 'plague-gardener' || index === 0 && !this.director.services.gardener.occupied(now)) &&
        (this.boss.id !== 'folded-man' || index === 0 && !this.director.endless.folded.occupied(now)) &&
        (this.boss.id !== 'red-comet' || index === 0 && !this.director.endless.comet.busy()) &&
        (this.boss.id !== 'memory-taxer' || index === 0 && !this.director.endless.taxer.busy) &&
        (this.boss.id !== 'choir-of-moths' || index === 0 && !this.director.endless.moths.busy) &&
        (this.boss.id !== 'unlit-astronomer' || index === 0 && !this.director.endless.astronomer.busy) &&
        (this.boss.id !== 'zero-hour-conductor' || index === 0 && !this.director.endless.conductor.busy) &&
        (this.boss.id !== 'uncounted' || index === 0 && !this.director.endless.uncounted.busy) &&
        (this.boss.id !== 'last-knocker' || index === 0 && !this.director.endless.knocker.busy) &&
        (this.boss.id !== 'walking-district' || index === 0 && !this.director.endless.walking.busy) &&
        (this.boss.id !== 'ossuary-leviathan' || index === 0 && !this.director.raids.leviathan.busy(now)) &&
        (this.boss.id !== 'quarantine-heart' || index === 0 && !this.director.raids.heart.busy) &&
        (this.boss.id !== 'last-breath-saint' || index === 0 && !this.director.raids.saint.busy) &&
        (this.boss.id !== 'city-eater' || index === 0 && !this.director.raids.city.busy) &&
        (this.boss.id !== 'crown-procession' || index === 0 && !this.director.raids.procession.busy) &&
        (this.boss.id !== 'choir' || index === 0 && !this.director.services.choir.busy(now)) &&
        (this.boss.id !== 'red-abbess' || index === 0 && !this.director.services.abbess.busy(now)) &&
        (this.boss.id !== 'vesper-judge' || index === 0 && !this.director.services.judge.busy(now)) &&
        (this.boss.id !== 'pallbearer' || index === 0 && !this.director.district.pallbearer.busy(now)) &&
        (this.boss.id !== 'cinder-foreman' || index === 0 && !this.director.district.foreman.busy()) &&
        (this.boss.id !== 'canal-diver' || index === 0 && !this.director.district.diver.busy()) &&
        (this.boss.id !== 'clockmender' || index === 0 && !this.director.district.clock.busy()) &&
        (this.boss.id !== 'wire-seamstress' || index === 0 && !this.director.district.seamstress.busy()) &&
        (this.boss.id !== 'gravedigger' || index === 0 && !this.director.district.digger.busy()) &&
        (this.boss.id !== 'ink-notary' || index === 0 && !this.director.district.notary.busy()) &&
        (this.boss.id !== 'spore-beekeeper' || index === 0 && !this.director.district.beekeeper.busy()) &&
        (this.boss.id !== 'ice-custodian' || index === 0 && !this.director.district.custodian.busy()) &&
        (this.boss.id !== 'bridge-ferryman' || index === 0 && !this.director.district.ferryman.busy()) &&
        (this.boss.id !== 'porcelain-mourner' || index === 0 && !this.director.district.mourner.busy()) &&
        (this.boss.id !== 'boiler-tender' || index === 0 && !this.director.district.boiler.busy()) &&
        (this.boss.id !== 'mirror-undertaker' || index === 0 && !this.director.district.mirror.busy()) &&
        (this.boss.id !== 'chalk-magistrate' || index === 0 && !this.director.district.chalk.busy()) &&
        (this.boss.id !== 'wire-harpist' || index === 0 && !this.director.district.harp.busy()) &&
        (this.boss.id !== 'crow-shepherd' || index === 0 && !this.director.district.crow.busy()) &&
        (this.boss.id !== 'ledger-leech' || index === 0 && !this.director.district.ledger.busy()) &&
        (this.boss.id !== 'engine' || index === 0 && !this.director.district.engine.busy()) &&
        (this.boss.id !== 'regent' || index === 0 && !this.director.district.regent.busy()) &&
        (this.boss.id !== 'salt-patriarch' || index === 0 && !this.director.district.salt.busy()) &&
        (this.boss.id !== 'hourglass-widow' ||
          (index===0 ? !this.variantPressure.hasPendingRelease(now) : !this.director.endless.hourglass.pressuring(now))) &&
        (this.boss.id !== 'chain-colossus' ||
          (!this.director.raids.colossus.busy(now) && !this.director.raids.colossus.recovering(now) &&
            (index!==0 || !this.variantPressure.hasPendingRelease(now) && !this.warnings.length))) &&
        (this.boss.id !== 'lantern-warden' ||
          this.wardenPatrol.canCastAuxiliary)
      ) {
        const attack = attacks[index],
          targets = this.aimTargets();
        const target = targets.length
          ? targets[Math.floor(this.rng.next() * targets.length)]
          : {
              x: this.arena.bounds.x + this.arena.width / 2,
              y: this.arena.bounds.y + this.arena.height / 2,
            };
        this.attackAt[index] = now + ticks(attack.interval);
        this.boss.castAt = now;
        this.boss.castReleaseAt = now + ticks(attack.telegraph);
        this.boss.castEndsAt = this.boss.castReleaseAt + ticks(0.66);
        const cycle =
            this.settings.mode === 'endless'
              ? Math.floor(this.encounter / rule.endless.cycleEncounters)
              : 0,
          count = Math.min(
            80,
            Math.ceil(
              attack.count * this.modifier('bossBulletCount') * threatPressure(this.boss.id).count,
            ) +
              this.difficulty.extraPatterns * 2 +
              Math.min(8, cycle),
          ),
          speed =
            attack.speed *
            this.difficulty.speed *
            this.modifier('bossSpeed') *
            threatPressure(this.boss.id).speed *
            (1 +
              Math.min(rule.endless.maximumSpeedGrowth, cycle * rule.endless.speedGrowthPerCycle)),
          damage = attack.damage * this.bossDamageScale();
        if (this.director.smallWakes.cast(this.signatureContext(), target, { ...attack, speed, count })) {
          this.attackAt[index] = this.director.smallWakes.nextSignatureAt;
          this.boss.castEndsAt = this.director.smallWakes.lastReleaseAt + ticks(.35);
        } else if (this.director.earlyWatch.cast(this.signatureContext(), target, { ...attack, speed, count })) {
          this.attackAt[index] = this.director.earlyWatch.nextSignatureAt;
          this.boss.castEndsAt = this.director.earlyWatch.lastReleaseAt + ticks(.35);
        } else if (this.boss.id === 'constable') {
          const pattern = constablePattern({
            boss: this.boss,
            now,
            target,
            bounds: this.arena.bounds,
            obstacles: this.obstacles,
            attack: { ...attack, count, speed, damage },
          });
          this.warnings.push(...pattern.warnings.map((w) => ({ ...w, id: this.id() })));
          this.boss.castEndsAt = pattern.lastReleaseAt + ticks(0.66);
        } else if (
          index === 0 &&
          this.director.endless.cast(this.signatureContext(), target, { ...attack, speed, count })
        ) {
          this.attackAt[index] = this.director.endless.nextSignatureAt;
          if (this.boss.id === 'folded-man' || this.boss.id === 'red-comet' || this.boss.id === 'memory-taxer' || this.boss.id === 'choir-of-moths' || this.boss.id === 'unlit-astronomer' || this.boss.id === 'zero-hour-conductor' || this.boss.id === 'walking-district' || this.boss.id === 'last-knocker' || this.boss.id === 'uncounted') this.boss.castReleaseAt = this.boss.castEndsAt = 0;
        } else if (
          index === 0 &&
          this.director.raids.cast(this.signatureContext(), target, { ...attack, speed, count })
        ) {
          this.attackAt[index] = this.director.raids.nextSignatureAt;
          if (this.boss.id === 'ossuary-leviathan' || this.boss.id === 'quarantine-heart' || this.boss.id === 'crown-procession' || this.boss.id === 'city-eater' || this.boss.id === 'last-breath-saint') this.boss.castReleaseAt = this.boss.castEndsAt = 0;
        } else if (
          index === 0 &&
          this.director.district.cast(this.signatureContext(), target, { ...attack, speed, count })
        ) {
          this.attackAt[index] = this.director.district.nextSignatureAt;
          if (this.boss.id === 'pallbearer' || this.boss.id === 'cinder-foreman' || this.boss.id === 'canal-diver' || this.boss.id === 'clockmender' || this.boss.id === 'wire-seamstress' || this.boss.id === 'gravedigger' || this.boss.id === 'ink-notary' || this.boss.id === 'spore-beekeeper' || this.boss.id === 'ice-custodian' || this.boss.id === 'bridge-ferryman' || this.boss.id === 'porcelain-mourner' || this.boss.id === 'boiler-tender' || this.boss.id === 'mirror-undertaker' || this.boss.id === 'chalk-magistrate' || this.boss.id === 'wire-harpist' || this.boss.id === 'crow-shepherd' || this.boss.id === 'ledger-leech' || this.boss.id === 'engine' || this.boss.id === 'regent' || this.boss.id === 'salt-patriarch') this.boss.castReleaseAt = this.boss.castEndsAt = 0;
        } else if (
          index === 0 &&
          this.director.services.cast(this.signatureContext(), target, { ...attack, speed, count })
        ) {
          this.attackAt[index] = this.director.services.nextSignatureAt;
          if (this.boss.id === 'anatomist' || this.boss.id === 'plague-gardener') {
            const owner = this.boss.id === 'anatomist' ? this.director.services.anatomist : this.director.services.gardener;
            this.boss.castReleaseAt = owner.releaseAt;
            this.boss.castEndsAt = owner.releaseAt + ticks(.35);
          }
          if (this.boss.id === 'choir' || this.boss.id === 'red-abbess' || this.boss.id === 'vesper-judge') this.boss.castReleaseAt = this.boss.castEndsAt = 0;
        } else if (this.boss.id === 'anatomist') {
          const calipers = this.director.services.anatomist;
          if (calipers.castFan(this.signatureContext(), target, speed)) {
            this.boss.castReleaseAt = calipers.releaseAt;
            this.boss.castEndsAt = calipers.releaseAt + ticks(.35);
          } else this.boss.castAt = this.boss.castReleaseAt = this.boss.castEndsAt = 0;
        } else if (
          this.director.services.supplement(this.signatureContext(), target, {
            ...attack,
            speed,
            count,
          })
        ) {
          // Locked beams and timed spiral emitters remain real geometry/projectiles.
        } else if (attack.kind === 'charge') {
          this.director.startCharge(this.signatureContext(), target, {
            ...attack,
            speed,
          });
        } else if (attack.kind === 'summon') {
          this.director.startPacks(this.signatureContext(), target, {
            ...attack,
            speed,
          });
        } else if (attack.kind === 'zone' && this.boss.id === 'quarantine-clerk') {
          this.director.startStamps(this.signatureContext(), target, {
            ...attack,
            speed,
          });
        } else if (
          attack.kind === 'fan' ||
          attack.kind === 'ring' ||
          attack.kind === 'pulse' ||
          attack.kind === 'hook' ||
          attack.kind === 'lanes' ||
          attack.kind === 'cross'
        ) {
          const feint = attack.kind === 'fan' && this.sawGenericFan && this.bard.misdirection.live
            ? this.bard.misdirection.feintFan(target, this.bardContext()) : undefined;
          if (attack.kind === 'fan') this.sawGenericFan = true;
          const destination = feint ?? target;
          const origin = attack.kind==='pulse' ? this.director.raids.pulseKeeper() ?? this.boss : this.boss;
          const origins = attack.kind === 'lanes' || attack.kind === 'cross' ? [-130, 130] : [0];
          for (const offset of origins)
            this.warnings.push({
              id: this.id(),
              kind: attack.kind === 'ring' || attack.kind === 'pulse' ? 'ring' : 'fan',
              x: origin.x + offset,
              y: origin.y,
              aim: Math.atan2(destination.y - origin.y, destination.x - (origin.x + offset)),
              count: attack.kind === 'cross' ? Math.ceil(count / 2) : count,
              arc:
                ((attack.kind === 'ring' || attack.kind === 'pulse'
                  ? 'gap' in attack
                    ? Number(attack.gap)
                    : 70
                  : 'arc' in attack
                    ? Number(attack.arc)
                    : attack.kind === 'hook'
                      ? 35
                      : 90) *
                  Math.PI) /
                180,
              speed,
              damage,
              radius: 5,
              at: now + ticks(attack.telegraph),
              until: 0,
            });
        } else
          for (let n = 0; n < count; n++) {
            const t = targets[n % targets.length] ?? target;
            this.warnings.push({
              id: this.id(),
              kind: 'zone',
              x: clamp(t.x + (n ? this.rng.next() * 180 - 90 : 0), 100, 1500),
              y: clamp(t.y + (n ? this.rng.next() * 160 - 80 : 0), 100, 900),
              aim: 0,
              count: 1,
              arc: 0,
              speed: 0,
              damage,
              radius: 'radius' in attack ? Number(attack.radius) : 75,
              at: now + ticks(attack.telegraph),
              until:
                now +
                ticks(attack.telegraph + ('duration' in attack ? Number(attack.duration) : 3)),
            });
          }
        this.events.push({
          type: 'sound',
          id: 'warning',
          x: this.boss.x,
          y: this.boss.y,
        });
      }
    if (this.boss.id !== 'lamplighter' && this.boss.id !== 'stationmaster' && this.boss.id !== 'sluice-keeper' && this.boss.id !== 'ash-baker' && this.boss.id !== 'stitchwright' && this.boss.id !== 'bellringer' && this.boss.id !== 'alchemist' && this.boss.id !== 'matron' && this.boss.id !== 'black-ambulance' && this.boss.id !== 'tollkeeper' && this.boss.id !== 'chain-marshal' && this.boss.id !== 'gate-widow') this.director.step(this.signatureContext());
    if (this.boss.id === 'constable')
      moveConstable(
        this.boss,
        now,
        this.arena.bounds,
        this.bossObstacles,
        this.aimTargets(),
        !!this.accord,
      );
    if (this.boss.id === 'anatomist' || this.boss.id === 'plague-gardener') {
      const owner = this.boss.id === 'anatomist' ? this.director.services.anatomist : this.director.services.gardener;
      const release = owner.releaseAt;
      if (release > this.boss.castReleaseAt) {
        this.boss.castAt = now;
        this.boss.castReleaseAt = release;
        this.boss.castEndsAt = release + ticks(.35);
      }
    }
    if (this.boss.id === 'folded-man') {
      const release = this.director.endless.folded.releaseAt;
      if (release > this.boss.castReleaseAt) {
        this.boss.castAt = now;
        this.boss.castReleaseAt = release;
        this.boss.castEndsAt = release + ticks(.35);
      }
    }
    if (this.boss.id === 'choir') {
      const release = this.director.services.choir.releaseAt;
      if (release > this.boss.castReleaseAt) {
        this.boss.castAt = now;
        this.boss.castReleaseAt = release;
        this.boss.castEndsAt = release + ticks(.35);
      }
    }
    if (this.boss.id === 'red-abbess') {
      const release = this.director.services.abbess.releaseAt;
      if (release > this.boss.castReleaseAt) {
        this.boss.castAt = now;
        this.boss.castReleaseAt = release;
        this.boss.castEndsAt = release + ticks(.35);
      }
    }
    if (this.boss.id === 'vesper-judge') {
      const release = this.director.services.judge.releaseAt;
      if (release > this.boss.castReleaseAt) {
        this.boss.castAt = now;
        this.boss.castReleaseAt = release;
        this.boss.castEndsAt = release + ticks(.35);
      }
    }
    if (this.boss.id === 'pallbearer') {
      const release = this.director.district.pallbearer.releaseAt;
      if (release > this.boss.castReleaseAt) {
        this.boss.castAt = now;
        this.boss.castReleaseAt = release;
        this.boss.castEndsAt = release + ticks(.35);
      }
    }
    if (this.boss.id === 'cinder-foreman') {
      const release = this.director.district.foreman.releaseAt;
      if (release > this.boss.castReleaseAt) {
        this.boss.castAt = now;
        this.boss.castReleaseAt = release;
        this.boss.castEndsAt = release + ticks(.35);
      }
    }
    if (this.boss.id === 'canal-diver') {
      const release = this.director.district.diver.releaseAt;
      if (release > this.boss.castReleaseAt) {
        this.boss.castAt = now;
        this.boss.castReleaseAt = release;
        this.boss.castEndsAt = release + ticks(.35);
      }
    }
    if (this.boss.id === 'clockmender') {
      const release = this.director.district.clock.releaseAt;
      if (release > this.boss.castReleaseAt) {
        this.boss.castAt = now;
        this.boss.castReleaseAt = release;
        this.boss.castEndsAt = release + ticks(.35);
      }
    }
    if (this.boss.id === 'wire-seamstress') {
      const release = this.director.district.seamstress.releaseAt;
      if (release > this.boss.castReleaseAt) {
        this.boss.castAt = now;
        this.boss.castReleaseAt = release;
        this.boss.castEndsAt = release + ticks(.35);
      }
    }
    if (this.boss.id === 'gravedigger') {
      const release = this.director.district.digger.releaseAt;
      if (release > this.boss.castReleaseAt) {
        this.boss.castAt = now;
        this.boss.castReleaseAt = release;
        this.boss.castEndsAt = release + ticks(.35);
      }
    }
    if (this.boss.id === 'ink-notary') {
      const release = this.director.district.notary.releaseAt;
      if (release > this.boss.castReleaseAt) {
        this.boss.castAt = now;
        this.boss.castReleaseAt = release;
        this.boss.castEndsAt = release + ticks(.35);
      }
    }
    if (this.boss.id === 'spore-beekeeper') {
      const release = this.director.district.beekeeper.releaseAt;
      if (release > this.boss.castReleaseAt) {
        this.boss.castAt = now;
        this.boss.castReleaseAt = release;
        this.boss.castEndsAt = release + ticks(.35);
      }
    }
    if (this.boss.id === 'ice-custodian') {
      const release = this.director.district.custodian.releaseAt;
      if (release > this.boss.castReleaseAt) {
        this.boss.castAt = now;
        this.boss.castReleaseAt = release;
        this.boss.castEndsAt = release + ticks(.35);
      }
    }
    if (this.boss.id === 'bridge-ferryman') {
      const release = this.director.district.ferryman.releaseAt;
      if (release > this.boss.castReleaseAt) {
        this.boss.castAt = now;
        this.boss.castReleaseAt = release;
        this.boss.castEndsAt = release + ticks(.35);
      }
    }
    if (this.boss.id === 'porcelain-mourner') {
      const release = this.director.district.mourner.releaseAt;
      if (release > this.boss.castReleaseAt) {
        this.boss.castAt = now;
        this.boss.castReleaseAt = release;
        this.boss.castEndsAt = release + ticks(.35);
      }
    }
    if (this.boss.id === 'boiler-tender') {
      const release = this.director.district.boiler.releaseAt;
      if (release > this.boss.castReleaseAt) {
        this.boss.castAt = now;
        this.boss.castReleaseAt = release;
        this.boss.castEndsAt = release + ticks(.35);
      }
    }
    if (this.boss.id === 'mirror-undertaker') {
      const release = this.director.district.mirror.releaseAt;
      if (release > this.boss.castReleaseAt) {
        this.boss.castAt = now;
        this.boss.castReleaseAt = release;
        this.boss.castEndsAt = release + ticks(.35);
      }
    }
    if (this.boss.id === 'chalk-magistrate') {
      const release = this.director.district.chalk.releaseAt;
      if (release > this.boss.castReleaseAt) {
        this.boss.castAt = now;
        this.boss.castReleaseAt = release;
        this.boss.castEndsAt = release + ticks(.35);
      }
    }
    if (this.boss.id === 'wire-harpist') {
      const release = this.director.district.harp.releaseAt;
      if (release > this.boss.castReleaseAt) {
        this.boss.castAt = now;
        this.boss.castReleaseAt = release;
        this.boss.castEndsAt = release + ticks(.35);
      }
    }
    if (this.boss.id === 'crow-shepherd') {
      const release = this.director.district.crow.releaseAt;
      if (release > this.boss.castReleaseAt) {
        this.boss.castAt = now;
        this.boss.castReleaseAt = release;
        this.boss.castEndsAt = release + ticks(.35);
      }
    }
    if (this.boss.id === 'ledger-leech') {
      const release = this.director.district.ledger.releaseAt;
      if (release > this.boss.castReleaseAt) {
        this.boss.castAt = now;
        this.boss.castReleaseAt = release;
        this.boss.castEndsAt = release + ticks(.35);
      }
    }
    if (this.boss.id === 'engine') {
      const release = this.director.district.engine.releaseAt;
      if (release > this.boss.castReleaseAt) {
        this.boss.castAt = now;
        this.boss.castReleaseAt = release;
        this.boss.castEndsAt = release + ticks(.35);
      }
    }
    if (this.boss.id === 'regent') {
      const release = this.director.district.regent.releaseAt;
      if (release > this.boss.castReleaseAt) {
        this.boss.castAt = now;
        this.boss.castReleaseAt = release;
        this.boss.castEndsAt = release + ticks(.35);
      }
    }
    if (this.boss.id === 'salt-patriarch') {
      const release = this.director.district.salt.releaseAt;
      if (release > this.boss.castReleaseAt) {
        this.boss.castAt = now;
        this.boss.castReleaseAt = release;
        this.boss.castEndsAt = release + ticks(.35);
      }
    }
    if (this.boss.id === 'last-knocker' || this.boss.id === 'uncounted') {
      const release = this.boss.id === 'uncounted' ? this.director.endless.uncounted.releaseAt : this.director.endless.knocker.releaseAt;
      if (release > this.boss.castReleaseAt) {
        this.boss.castAt = now;
        this.boss.castReleaseAt = release;
        this.boss.castEndsAt = release + ticks(.35);
      }
    }
    if (this.boss.id === 'crown-procession' || this.boss.id === 'city-eater' || this.boss.id === 'last-breath-saint') {
      const release = this.boss.id === 'last-breath-saint' ? this.director.raids.saint.releaseAt : this.boss.id === 'city-eater'
        ? this.director.raids.city.releaseAt : this.director.raids.procession.releaseAt;
      if (release > this.boss.castReleaseAt) {
        this.boss.castAt = now;
        this.boss.castReleaseAt = release;
        this.boss.castEndsAt = release + ticks(.35);
      }
    }
    // Also cover direct scripted placements, independent of movement style.
    const body=bossMovementBounds(this.boss.id,this.arena.bounds,this.bossDefinition().radius);
    if(this.boss.x<body.x||this.boss.x>body.x+body.width||this.boss.y<body.y||this.boss.y>body.y+body.height)
      Object.assign(this.boss,bossFloorPosition(this.boss.id,this.boss,this.bossDefinition().radius,this.arena.bounds,this.obstacles));
    for (let i = this.warnings.length - 1; i >= 0; i--) {
      const w = this.warnings[i];
      if (now < w.at) continue;
      if (w.kind === 'fan' || w.kind === 'ring') {
        for (let n = 0; n < w.count; n++)
          this.emitBossShot(
            w.x,
            w.y,
            w.kind === 'ring'
              ? w.aim + w.arc / 2 + (n / Math.max(1, w.count - 1)) * (Math.PI * 2 - w.arc)
              : w.aim + (n / Math.max(1, w.count - 1) - 0.5) * w.arc,
            w.speed,
            w.damage,
            w.radius,
          );
      } else
        this.fields.push({
          id: w.id,
          owner: 'hostile',
          kind: 'zone',
          x: w.x,
          y: w.y,
          radius: w.radius,
          until: w.until,
          potency: w.damage,
        });
      this.warnings.splice(i, 1);
    }
  }
  private stepLava() {
    const now=this.combatTick;
    if(now<this.arenaHazardAt || !this.arena.lavaPits.length)return;
    for(const p of this.roster()) {
      if(p.status!=='active'||now<(this.lavaHitAt.get(p.id)??0))continue;
      if(this.arena.lavaPits.some(pit=>segmentCircle({x:p.oldX,y:p.oldY},p,pit,pit.radius+rule.playerRadius)!==null)) {
        this.damage(p,rule.arenaDifficulty.lavaDamagePerSecond*rule.arenaDifficulty.lavaHitIntervalSeconds);
        this.lavaHitAt.set(p.id,now+ticks(rule.arenaDifficulty.lavaHitIntervalSeconds));
      }
    }
  }
  private stepFields() {
    for (let i = this.fields.length - 1; i >= 0; i--) {
      const f = this.fields[i];
      if(f.anchor){const owner=this.players.get(f.owner);if(owner?.status!=='active'){this.fields.splice(i,1);continue;}const point=fieldPosition(f,this.roster());f.x=point.x;f.y=point.y;}
      if (this.combatTick >= f.until || (f.kind === 'barrier' && f.potency <= 0)) {
        this.fields.splice(i, 1);
        continue;
      }
      if (f.kind === 'heal') {
        const source = this.players.get(f.owner);
        if(source)this.careForPatient(source,fieldPosition(f,this.roster()),f.radius,f.potency*DT);
        if (source)
          for (const p of this.roster())
            if (p.status === 'active' && distance(fieldPosition(f,this.roster()), p) <= f.radius)
              this.heal(source, p, f.potency * DT);
      }
      if (f.kind === 'zone')
        for (const p of this.roster())
          if (p.status === 'active' && distance(fieldPosition(f,this.roster()), p) <= f.radius + rule.playerRadius) {
            p.slowUntil = this.combatTick + ticks(0.1);
            if (this.combatTick % HZ === 0) this.damage(p, f.potency);
          }
    }
  }
  spawnMinion(definition: MinionSpawn) {
    if (this.phase !== 'combat' || this.minions.actors.size >= rule.maximumMinions) return null;
    return this.minions.spawn(this.id(), definition, this.combatTick);
  }
  private hitWeak(source: Player | undefined, amount: number, id: number, attackOrigin?: {x:number;y:number}) {
    const transfer = this.director.damageTransfer(id);
    const street = this.boss.id === 'walking-district' ? this.director.endless.walking : undefined;
    const beforeStreet = street?.multiplier();
    const engine = this.boss.id==='engine' ? this.director.district.engine : undefined;
    const jammed = engine?.jammed();
    const recovering = this.boss.id==='chain-colossus' && this.director.raids.colossus.recovering(this.combatTick);
    const actual = this.director.hitWeakPoint(this.boss.id === 'choir' && this.combatTick < this.boss.vulnerableUntil ? amount * 1.25 : amount, this.combatTick, id, this.boss,
      source?.connected && source.status==='active' ? source.id : undefined);
    if (street && street.multiplier() !== beforeStreet) this.events.push({ type:'sound', id:'district-crack' });
    if (this.boss.id==='chain-colossus' && !recovering && this.director.raids.colossus.recovering(this.combatTick))
      this.events.push({type:'sound',id:'colossus-break',x:this.boss.x,y:this.boss.y});
    if (this.boss.id==='spore-beekeeper' && this.director.district.beekeeper.hasLostShots())
      this.director.district.beekeeper.cleanup(this.signatureContext());
    if (engine && !jammed && engine.jammed()) {
      this.events.push({type:'sound',id:'engine-jam',x:this.boss.x,y:this.boss.y});
      if (!engine.releaseAt) this.boss.castAt = this.boss.castReleaseAt = this.boss.castEndsAt = 0;
    }
    if (transfer) this.hitBoss(source, actual * transfer.multiplier, transfer.bypassArmor,attackOrigin);
    else this.creditHit(source, actual);
  }

  private friendlyCollision(
    shot: Shot,
    old: { x: number; y: number },
    next: { x: number; y: number },
    wall: number,
    weakPoints: ReturnType<BossDirector['weakPoints']>,
    motion?:MotionWindow & {origin:{x:number;y:number}},
  ) {
    const bossStart=motion?motionAt(this.bossPrevious,this.boss,motion.from):this.bossPrevious,
      bossEnd=motion?motionAt(this.bossPrevious,this.boss,motion.to):this.boss;
    const bossTime = this.skirmish || this.director.hasIndependentBodies()
      ? null
      : segmentCircleXY(
          old.x - bossStart.x,
          old.y - bossStart.y,
          next.x - bossEnd.x,
          next.y - bossEnd.y,
          0,
          0,
          this.bossDefinition().radius + shot.radius,
        );
    const hits = this.collisionHits;
    hits.length = 0;
    for (const weak of weakPoints)
      if (weak.health > 0) {
        const time = this.director.weakContact(old, next, weak, shot.radius,motion);
        if (time !== null && time < wall) hits.push({ time, weakId: weak.id });
      }
    if (
      bossTime !== null &&
      bossTime < wall &&
      !hits.some((h) => h.weakId !== undefined && this.director.damageTransfer(h.weakId))
    )
      hits.push({ time: bossTime });
    for (const actor of this.minions.actors.values()) {
      if (this.shotHits.get(shot.id)?.has(actor.id)) continue;
      const actorStart=motion?motionAt({x:actor.oldX,y:actor.oldY},actor,motion.from):{x:actor.oldX,y:actor.oldY},
        actorEnd=motion?motionAt({x:actor.oldX,y:actor.oldY},actor,motion.to):actor;
      const time = segmentCircleXY(
        old.x - actorStart.x,
        old.y - actorStart.y,
        next.x - actorEnd.x,
        next.y - actorEnd.y,
        0,
        0,
        actor.radius + shot.radius,
      );
      if (time !== null && time < wall) hits.push({ time, minionId: actor.id });
    }
    if (hits.length > 1)
      hits.sort((a, b) => a.time - b.time || (a.minionId ?? 0) - (b.minionId ?? 0));
    for (const hit of hits) {
      if (hit.weakId !== undefined) {
        const source=this.players.get(shot.owner), before=source?.damageDealt??0;
        this.hitWeak(source, shot.damage, hit.weakId,motion?.origin??this.retinueShots.get(shot.id)??this.rangerShots.get(shot.id));
        this.rangerTrackHit(shot,source,"weak:"+hit.weakId,(source?.damageDealt??0)-before);
        this.retinueShotHit(shot,source,"weak:"+hit.weakId,(source?.damageDealt??0)-before);
        this.writPrimaryHit(shot, source, "weak:"+hit.weakId, (source?.damageDealt??0)-before);
        this.creditBardPrimary(shot, source, (source?.damageDealt ?? 0) - before);
        this.alchemyPrimaryHit(shot,source,(source?.damageDealt??0)-before);
        return true;
      }
      if (hit.minionId === undefined) {
        const source=this.players.get(shot.owner), before=source?.damageDealt??0;
        this.hitBoss(source, shot.damage,false,motion?.origin??this.retinueShots.get(shot.id)??this.rangerShots.get(shot.id));
        this.rangerTrackHit(shot,source,"boss",(source?.damageDealt??0)-before);
        this.retinueShotHit(shot,source,"boss",(source?.damageDealt??0)-before);
        this.writPrimaryHit(shot, source, "boss", (source?.damageDealt??0)-before);
        this.creditBardPrimary(shot, source, (source?.damageDealt ?? 0) - before);
        this.alchemyPrimaryHit(shot,source,(source?.damageDealt??0)-before);
        return true;
      }
      let touched = this.shotHits.get(shot.id);
      if (!touched) {
        touched = new Set();
        this.shotHits.set(shot.id, touched);
      }
      touched.add(hit.minionId);
      const effect = this.shotEffects.get(shot.id);
      const actual = this.minions.hit(
        hit.minionId,
        shot.damage,
        this.combatTick,
        effect?.slowTicks,
        effect?.slowMultiplier,
      );
      this.creditHit(this.players.get(shot.owner), actual);
      this.rangerTrackHit(shot,this.players.get(shot.owner),"ordinary:"+hit.minionId,actual);
      this.retinueShotHit(shot,this.players.get(shot.owner),"ordinary:"+hit.minionId,actual);
      this.writPrimaryHit(shot, this.players.get(shot.owner), "ordinary:" + hit.minionId, actual);
      this.creditBardPrimary(shot, this.players.get(shot.owner), actual);
      this.alchemyPrimaryHit(shot,this.players.get(shot.owner),actual);
      const trainingEvent=this.trainingShots.get(shot.id);
      if(trainingEvent)this.observeTraining(this.players.get(shot.owner),trainingEvent,actual);
      if (shot.pierce <= 0) return true;
      shot.pierce--;
    }
    return false;
  }
  private removeShot(s: Shot) {
    if (!this.shots.delete(s.id)) return;
    this.traverse.forget(s.id);
    this.linework.forget(s.id);
    this.marksman.forget(s.id);this.grenadier.forget(s.id);this.sniper.forget(s.id);this.flak.forget(s.id);
    this.shotEffects.delete(s.id);
    this.trainingShots.delete(s.id);
    this.bardPrimaryShots.delete(s.id);
    this.writPrimaryShots.delete(s.id);
    this.summonerPrimaryShots.delete(s.id);
    this.retinueShots.delete(s.id);
    this.rangerShots.delete(s.id);
    this.alchemyPrimaryShots.delete(s.id);
    this.shotHits.delete(s.id);
    if (s.owner === 'hostile') {
      this.hostileShots--;
      if (this.boss.id === 'last-breath-saint') this.director.raids.saint.forgetShot(s.id);
      if (this.boss.id === 'folded-man') this.director.endless.folded.forgetShot(s.id);
    }
    this.removals.push(s.id);
    this.freeShots.push(s);
  }
  private clearShots() {
    this.brutalVolley.clear();
    this.variantPressure.clear();
    for (const s of this.shots.values()) this.removeShot(s);
  }
  private stepShots() {
    for(const id of this.alchemyPrimaryShots){const shot=this.shots.get(id),owner=shot&&this.players.get(shot.owner);if(shot&&(!owner?.connected||owner.status!=='active'))this.removeShot(shot);}
    for(const [id]of this.rangerShots){const shot=this.shots.get(id),owner=shot&&this.players.get(shot.owner);if(shot&&(!owner?.connected||owner.status!=='active'))this.removeShot(shot);}
    for(const [id]of this.retinueShots){const shot=this.shots.get(id),owner=shot&&this.players.get(shot.owner);if(shot&&(!owner?.connected||owner.status!=='active'))this.removeShot(shot);}
    const safeZones = this.director.safeZones(this.combatTick);
    const districtCover = this.director.district.projectileCover();
    const pallbearer = this.boss.id === 'pallbearer' ? this.director.district.pallbearer : undefined;
    const digger = this.boss.id === 'gravedigger' ? this.director.district.digger : undefined;
    const mourner = this.boss.id === 'porcelain-mourner' ? this.director.district.mourner : undefined;
    const constructs = this.classKits.constructs();
    const useConstructGrid = constructs.length >= 8;
    const companions=[...this.retinue.entities.values()];
    if(companions.length){this.retinueGrid.clear();for(const e of companions)this.retinueGrid.insert(e,e.radius);}
    if (useConstructGrid) {
      this.constructGrid.clear();
      for (const body of constructs)
        this.constructGrid.insert(body, body.kind === 'wall' ? (body.halfSpan??110)+12 : body.radius);
    }
    let weakPoints = this.director.weakPoints();

    // Moving buildings are weak targets for friendly shots and solids for
    // hostile ones. Treating them as friendly masonry discarded weapon hits.
    const gates = this.director.civic.solids(this.combatTick);
    const fixedObstacles = gates.length
      ? [...this.arena.obstacles, ...gates]
      : this.arena.obstacles;
    let hostileObstacles = this.obstacles;

    const old = { x: 0, y: 0 },
      next = { x: 0, y: 0 };
    for (const s of this.shots.values()) {
      if (this.linework.has(s.id)) {
        const context = this.lineworkContext();
        const alive = this.linework.advance(s, {
          tick: this.combatTick,
          scope: context.scope,
          owner: this.players.get(s.owner),
          bounds: this.arena.bounds,
          obstacles: hostileObstacles,
          masonry: context.masonry,
          constructs: context.constructs,
          body: (from, to, window) => this.lineworkBody(from, to, s.radius, window, s.owner),
          contact: (owner, point) => context.sound(owner, 'linework-anchor', point),
        });
        if (!alive) this.removeShot(s);
        continue;
      }
      if(this.flak.has(s.id)){const alive=this.flak.advance(s,{tick:this.combatTick,owner:this.players.get(s.owner),bounds:this.arena.bounds,obstacles:fixedObstacles,body:(from,to,window)=>this.grenadierBody(from,to,s.radius,window)});if(!alive)this.removeShot(s);continue;}
      if(this.sniper.has(s.id)){const alive=this.sniper.advance(s,{tick:this.combatTick,owner:this.players.get(s.owner),bounds:this.arena.bounds,obstacles:fixedObstacles,hit:(from,to,wall,window,origin)=>this.friendlyCollision(s,from,to,wall,this.director.weakPoints(),{...window,origin})});if(!alive)this.removeShot(s);continue;}
      if(this.grenadier.has(s.id)){
        const result=this.grenadier.advance(s,{tick:this.combatTick,owner:this.players.get(s.owner),bounds:this.arena.bounds,obstacles:fixedObstacles,body:(from,to,window)=>this.grenadierBody(from,to,s.radius,window),blast:(p,point,damage,fraction)=>this.grenadierBlast(p,point,damage,fraction),id:()=>this.id(),sound:(p,id,point)=>this.events.push({type:'sound',id,owner:p.id,x:point.x,y:point.y})});
        if(!result.alive)this.removeShot(s);else if(result.updated)this.spawns.push({...s});hostileObstacles=this.obstacles;weakPoints=this.director.weakPoints();continue;
      }
      if(this.marksman.has(s.id)){
        const result=this.marksman.advance(s,{tick:this.combatTick,owner:this.players.get(s.owner),obstacles:fixedObstacles,
          hit:(from,to,wall,window,origin)=>this.friendlyCollision(s,from,to,wall,this.director.weakPoints(),{...window,origin}),
          sound:(p,id,point)=>this.events.push({type:'sound',id,owner:p.id,x:point.x,y:point.y})});
        if(!result.alive)this.removeShot(s);else if(result.updated)this.spawns.push({...s});
        hostileObstacles=this.obstacles;weakPoints=this.director.weakPoints();
        continue;
      }
      old.x = s.x;
      old.y = s.y;
      next.x = s.x + s.vx * DT;
      next.y = s.y + s.vy * DT;
      const fold = this.boss.id === 'folded-man' ? this.director.endless.folded.limitShot(s, old, next) : undefined;
      const effect = this.shotEffects.get(s.id);
      if (effect) {
        const distance = Math.hypot(next.x - old.x, next.y - old.y);
        const fraction = Math.min(1, effect.rangeRemaining / distance);
        next.x = old.x + (next.x - old.x) * fraction;
        next.y = old.y + (next.y - old.y) * fraction;
        effect.rangeRemaining = Math.max(0, effect.rangeRemaining - distance);
      }
      let wall = 1;
      for (const rect of s.owner === 'hostile' ? hostileObstacles : fixedObstacles) {
        const hit = segmentRect(old, next, rect, s.radius);
        if (hit) wall = Math.min(wall, hit.t);
      }
      if (s.owner === 'hostile')
        for (const cover of districtCover) {
          const hit = segmentRect(old, next, cover, s.radius);
          if (hit) wall = Math.min(wall, hit.t);
        }
      const coffinHit = s.owner === 'hostile' ? pallbearer?.coverContact(old, next, s.radius) : null;
      const coffinBlocked = coffinHit != null && coffinHit < wall;
      if (coffinBlocked) wall = coffinHit;
      const ridgeHit = s.owner === 'hostile' ? digger?.coverContact(old, next, s.radius) : null;
      const ridgeBlocked = ridgeHit != null && ridgeHit < wall;
      if (ridgeBlocked) wall = ridgeHit;
      const mask = s.owner === 'hostile' ? mourner?.coverContact(old,next,s.radius,this.combatTick) : undefined;
      const maskBlocked = mask && mask.time<wall;
      if (maskBlocked) wall=mask.time;
      if(s.owner!=='hostile')for(const cover of this.classKits.tankPortCovers(s.owner,this.combatTick)){const contact=constructHit(old,next,cover,s.radius);if(contact!==null)wall=Math.min(wall,contact); }
      let player: Player | undefined,
        barrier: Field | undefined,
        structure: Construct | undefined,
        companion:SummonEntity|undefined,
        hitTime = wall,
        friendlyHit = false,
        safeHit = false;
      let safeZone: (typeof safeZones)[number] | undefined;
      if (s.owner === 'hostile') {
        // The reopened stamp absorbs hostile shots at its visible boundary.
        for (const zone of safeZones) {
          const time = segmentCircle(old, next, zone, zone.radius + s.radius);
          if (time !== null && time < hitTime) {
            hitTime = time;
            safeHit = true;
            safeZone = zone;
          }
        }
        for (const field of this.fields) {
          if (field.kind !== 'barrier' || field.potency <= 0) continue;
          const t = segmentCircle(old, next, field, field.radius + s.radius);
          if (t !== null && t < hitTime) {
            hitTime = t;
            barrier = field;
            safeHit = false;
          }
        }
        let candidates: Construct[] = constructs;
        if (useConstructGrid) {
          this.constructGrid.queryInto(old, next, s.radius * 2, this.projectileConstructs);
          if (this.projectileConstructs.length > 1) this.projectileConstructs.sort(constructOrder);
          candidates = this.projectileConstructs;
        }
        for (const body of candidates)
          if (body.health > 0) {
            const time = constructHit(old, next, body, s.radius);
            if (time !== null && time < hitTime) {
              hitTime = time;
              structure = body;
              barrier = undefined;
              safeHit = false;
            }
          }
        this.grid.queryInto(old, next, s.radius + rule.playerRadius, this.projectilePlayers);
        for (const p of this.projectilePlayers) {
          if (p.status !== 'active') continue;
          const t = segmentCircleXY(
            old.x - p.oldX,
            old.y - p.oldY,
            next.x - p.x,
            next.y - p.y,
            0,
            0,
            s.radius + rule.playerRadius,
          );
          if (t !== null && t < hitTime) {
            player = p;
            structure = undefined;
            safeHit = false;
            barrier = undefined;
            hitTime = t;
          }
        }
        if(companions.length){
          this.retinueGrid.queryInto(old,next,s.radius+12,this.projectileRetinue);
          this.projectileRetinue.sort((a,b)=>a.id-b.id);
          for(const body of this.projectileRetinue){
            if(body.health<=0||!this.retinue.entities.has(body.id))continue;
            const time=segmentCircleXY(old.x-body.oldX,old.y-body.oldY,next.x-body.x,next.y-body.y,0,0,s.radius+body.radius);
            if(time!==null&&time<hitTime){hitTime=time;companion=body;player=undefined;structure=undefined;barrier=undefined;safeHit=false;}
          }
        }
      } else {
        const traverseOrigin=this.traverse.origin(s.id);
        friendlyHit = this.friendlyCollision(s, old, next, wall, weakPoints,traverseOrigin?{from:0,to:1,origin:traverseOrigin}:undefined);
        // A weapon may destroy a building. Rebuild its solid list before a
        // later projectile in this same tick; never keep a dead shield alive.
        if (friendlyHit) {
          hostileObstacles = this.obstacles;
          weakPoints = this.director.weakPoints();
        }
      }
      const sail = this.boss.id === 'last-breath-saint' && s.owner === 'hostile'
        ? this.director.raids.saint.contact(s.id, old, next, s.radius, hitTime) : undefined;
      if (sail) hitTime = sail.time;
      const interceptorHit=s.owner==='hostile'?this.interceptor.hit(old,next,s.radius,this.roster(),this.combatTick,hitTime):undefined;
      const formationHit = s.owner === 'hostile' && s.damage > 0 ?
        this.retinue.formationContact(old, next, interceptorHit?.t ?? hitTime, this.combatTick) : undefined;
      if(s.owner==='hostile'&&this.sword.guarding){
        const guard=this.sword.guardContact(old,next,s.radius,this.roster(),this.combatTick,Math.min(hitTime,interceptorHit?.t??hitTime,formationHit?.t??hitTime));
        if(guard&&this.sword.parry(guard.owner,this.swordContext(),{velocity:{x:s.vx,y:s.vy},damage:s.damage})){this.removeShot(s);continue;}
      }
      if (formationHit && this.retinue.absorbFormation(formationHit, s.damage, this.combatTick)) {
        const t = formationHit.t;
        this.events.push({ type:'sound', id:'summoner-formation-catch', owner:formationHit.owner,
          x:old.x+(next.x-old.x)*t, y:old.y+(next.y-old.y)*t });
        this.removeShot(s);
        continue;
      }
      if(interceptorHit){this.interceptor.block(interceptorHit.owner,this.combatTick,s.id);this.removeShot(s);continue;}
      if (sail) {
        this.director.raids.saint.catchShot(s.id, sail);
        this.removeShot(s);
        continue;
      }
      if (safeHit && safeZone)
        this.director.clerk.recordBlock(safeZone.id, {
          x: old.x + (next.x - old.x) * hitTime,
          y: old.y + (next.y - old.y) * hitTime,
        }, this.combatTick, () => this.id());
      s.x = next.x;
      s.y = next.y;
      if (player) this.directHostileHit(player, s.damage);
      else if (barrier) barrier.potency = Math.max(0, barrier.potency - s.damage);
      else if (structure) this.classKits.hitConstruct(structure.id, s.damage);
      else if(companion)this.retinue.hit(companion.id,s.damage,this.combatTick);
      else if (coffinBlocked && !safeHit && pallbearer?.coverSound(this.combatTick)) this.events.push({
        type: 'sound', id: 'pallbearer-cover', x: old.x + (next.x - old.x) * hitTime, y: old.y + (next.y - old.y) * hitTime,
      });
      else if (maskBlocked && !safeHit && mourner?.block(s.id,mask.piece,this.combatTick,this.boss,this.aimTargets())) this.events.push({
        type:'sound',id:'porcelain-cover',x:old.x+(next.x-old.x)*hitTime,y:old.y+(next.y-old.y)*hitTime,
      });
      else if (ridgeBlocked && !safeHit && digger?.coverSound(this.combatTick)) this.events.push({
        type: 'sound', id: 'digger-cover', x: old.x + (next.x - old.x) * hitTime, y: old.y + (next.y - old.y) * hitTime,
      });

      if (
        player ||
        barrier ||
        structure ||
        companion ||
        friendlyHit ||
        safeHit ||
        effect?.rangeRemaining === 0 ||
        fold?.end ||
        wall < 1 ||
        this.combatTick >= s.expires ||
        next.x < 0 ||
        next.x > 1600 ||
        next.y < 0 ||
        next.y > 1000
      ) {
        this.removeShot(s);
      } else if (fold?.velocity) {
        s.vx = fold.velocity.x;
        s.vy = fold.velocity.y;
        this.spawns.push({ ...s });
      }
    }
  }
  private revive(p: Player, source?: Player) {
    const reviver=source??p,health=revivedHealth(this.settings.difficulty,p.maxHealth,reviver.classId);
    if(!health || !['downed','eliminated'].includes(p.status))return;
    if (source && source.id !== p.id && ['downed', 'eliminated'].includes(p.status))
      source.progress.rescues = Math.min(1000000, source.progress.rescues + 1);
    p.status = 'active';
    this.clearPoison(p);
    p.health = health;
    p.shield = Math.max(p.shield,revivalShield(this.settings.difficulty,p.maxHealth,reviver.classId));
    this.limitPersonalShield(p);
    p.reviveProgress = 0;
    p.downUntil = 0;
    p.invulnerableUntil = this.combatTick + ticks(1);
    this.events.push({ type: 'sound', id: 'revive', x: p.x, y: p.y });
  }
  private stepRevives() {
    if(this.settings.difficulty==='hellish') {
      for(const p of this.roster()){p.reviveTarget='';p.reviveProgress=0;}
      return;
    }
    const obstacles = this.obstacles;
    for (const p of this.roster()) {
      if (p.status === 'downed' && selfReviveAllowed(this.settings.difficulty,p.classId,this.roster().length) && p.selfRevives > 0) {
        p.reviveProgress = p.input.interact ? p.reviveProgress + 1 : 0;
        if (p.reviveProgress >= ticks(2)) {
          p.selfRevives--;
          this.revive(p,p);
        }
        continue;
      }
      if (p.status !== 'active') continue;
      if(!combatReviveAllowed(this.settings.difficulty,p.classId)){p.reviveTarget='';p.reviveProgress=0;continue;}
      const target = p.input.interact
        ? this.roster().find((t) => t.status === 'downed' && distance(p, t) <= 55 && careLineClear(p, t, obstacles))
        : undefined;
      if (!target) {
        p.reviveTarget = '';
        p.reviveProgress = 0;
        continue;
      }
      p.reviveProgress =
        p.reviveTarget === target.id ? p.reviveProgress + this.stats(p).reviveRate : 1;
      p.reviveTarget = target.id;
      if (p.reviveProgress >= ticks(rule.reviveSeconds * this.modifier('reviveTime'))) {
        this.revive(target, p);
        p.reviveTarget = '';
        p.reviveProgress = 0;
      }
    }
  }
  /** One budget covers permanent, ability and temporary personal shield pools. */
  private limitPersonalShield(p:Player){
    const maximum=this.maximumShield(p);
    p.shield=clamp(p.shield,0,maximum);
    this.classKits.limitShield(p.id,maximum-p.shield,this.combatTick);
    p.supplyShield=this.combatTick<p.supplyShieldUntil
      ?clamp(p.supplyShield,0,maximum-p.shield-this.classKits.status(p.id,this.combatTick).shield):0;
  }
  drainEvents(): Event[] {
    const out = this.events;
    this.events = [];
    if (this.spawns.length) {
      out.push({ type: 'shots', shots: this.spawns });
      this.spawns = [];
    }
    if (this.removals.length) {
      out.push({ type: 'remove', ids: this.removals });
      this.removals = [];
    }
    out.push(...this.flak.privateUpdates(this.combatTick).map(update=>({type:'private-class-cues' as const,...update,run:this.settings.runId,encounter:this.encounter})));
    return out;
  }
  // Practice-only boundary saves never enter the online room or global rankings.
  offlineCheckpoint() {
    if(this.testingModified)return null;
    if (
      this.players.size !== 1 ||
      !['lobby','storyScene', 'mutationVote', 'contractVote', 'shop', 'loading', 'secretOffer'].includes(
        this.phase,
      )
    )
      return null;
    const p = [...this.players.values()][0];
    return {
      schemaVersion: 1,
      protocolVersion: PROTOCOL,
      contentRevision: CONTENT_REVISION,
      practiceOnly: true,
      ...(this.chapter?{chapter:this.chapter}:{}),
      settings: { ...this.settings, maxPlayers: 1 },
      arenaId: this.currentArenaId,
      tick: this.tick,
      combatTick: this.combatTick,
      phase: this.phase,
      phaseEnds: this.phaseEnds,
      defeatedBoss: showingBossDefeat(this.boss, this.tick)
        ? { defeatedAt: this.boss.defeatedAt, x: this.boss.x, y: this.boss.y } : null,
      encounter: this.encounter,
      storyChoices:[...this.storyChoices],
      accords: this.accords,
      timeouts: this.timeouts,
      endlessHistory: structuredClone(this.endless.state),
      secretStatus: this.secretStatus,
      extensionParticipants: [...this.extensionParticipants],
      campaignBank: this.campaignBank ? { ...this.campaignBank } : null,
      completedBossIds: [...this.completedBossIds],
      completedBossForms: Object.fromEntries(this.completedBossForms),
      rng: this.rng.state >>> 0,
      nextId: this.nextId,
      selectedContract: { ...this.selectedContract },
      mutations: structuredClone(this.mutations),
      mutationCards: [...this.mutationCards],
      contractCards: structuredClone(this.contractCards),
      votes: Object.fromEntries(this.votes),
      player: {
        ...(this.trainingFor(p.id)?{training:this.trainingFor(p.id)}:{}),
        progress: structuredClone(p.progress),
        id: p.id,
        name: p.name,
        classId: p.classId,
        weapon: p.weapon,
        coins: p.coins,
        incomeGranted: p.incomeGranted,
        totalSp: p.totalSp,
        skills: [...p.skills],
        upgrades: { ...p.upgrades },
        supplies: p.supplies.map((s) => ({ ...s })),
        supplyAt: p.supplyAt,
        qAt: p.qAt,
        eAt: p.eAt,
        ultimateAt: p.ultimateAt,
        dodgeAt: p.dodgeAt,
        damageTaken: p.damageTaken,
        damageDealt: p.damageDealt,
        healing: p.healing,
      },
    };
  }
  static restoreOffline(value: unknown): Game {
    value = migratePracticeBoundary(value);
    if (
      !value ||
      typeof value !== 'object' ||
      Array.isArray(value) ||
      JSON.stringify(value).length > 32768
    )
      throw Error('invalidCheckpoint');
    const save = value as NonNullable<ReturnType<Game['offlineCheckpoint']>>;
    const int = (n: unknown, min = 0, max = 0xffffffff): n is number =>
      typeof n === 'number' && Number.isSafeInteger(n) && n >= min && n <= max;
    const finite = (n: unknown, min = 0, max = 1e12) =>
      typeof n === 'number' && Number.isFinite(n) && n >= min && n <= max;
    if (
      save.schemaVersion !== 1 ||
      save.protocolVersion !== PROTOCOL ||
      save.contentRevision !== CONTENT_REVISION ||
      save.practiceOnly !== true
    )
      throw Error('versionMismatch');
    if (
      !save.settings ||
      !implementedModeIds.includes(save.settings.mode) ||
      save.settings.maxPlayers !== 1 ||
      !int(save.settings.seed) ||
      !int(save.tick) ||
      !int(save.combatTick) ||
      save.combatTick > save.tick ||
      !int(save.encounter, 0, 1000000) ||
      !int(save.accords) ||
      !int(save.rng) ||
      !int(save.nextId, 1) ||
      !['lobby','storyScene', 'mutationVote', 'contractVote', 'shop', 'loading', 'secretOffer'].includes(
        save.phase,
      ) ||
      !int(save.phaseEnds) ||
      (save.phase !== 'lobby' && save.phase!=='storyScene' && !(save.settings.storyChapterId&&['shop','contractVote'].includes(save.phase)&&save.phaseEnds===0) && (save.phaseEnds < save.tick || save.phaseEnds - save.tick > 1800))
    )
      throw Error('invalidCheckpoint');
    if(save.phase==='storyScene'&&save.settings.mode!=='story')throw Error('invalidStoryState');
    if(save.settings.storyChapterId){
      if(!validStoryChapter(save.chapter)||!validChapterBoundary(save.chapter,save.phase,save.encounter,save.storyChoices))throw Error('invalidChapterState');
    }else if(save.chapter!==undefined||!validStoryBoundary(save.settings.mode,save.storyChoices,save.encounter,save.phase))throw Error('invalidStoryState');
    if(save.settings.mode==='story'&&(save.settings.openingBossId!=='constable'||save.settings.openingArenaId!=='gatehouse'||save.settings.arenaSelection!=='route'||save.arenaId===undefined))throw Error('invalidStoryState');
    const g = new Game(save.settings,true),
      p = save.player;
    if(save.chapter)g.chapterState=new StoryChapter(save.chapter);
    g.storyChoices=[...(save.storyChoices??[])];
    if (
      !validEndlessHistory(save.endlessHistory) ||
      !int(save.timeouts, 0, 1000000) ||
      !['locked', 'offered', 'declined', 'active', 'cleared', 'failed'].includes(save.secretStatus)
    )
      throw Error('invalidRunHistory');
    if (
      !Array.isArray(save.extensionParticipants) ||
      save.extensionParticipants.length > 50 ||
      new Set(save.extensionParticipants).size !== save.extensionParticipants.length ||
      !save.extensionParticipants.every(
        (id) => typeof id === 'string' && /^[a-zA-Z0-9_-]{1,64}$/.test(id),
      )
    )
      throw Error('invalidSecretRoster');
    g.endless.state = structuredClone(save.endlessHistory);
    g.timeouts = save.timeouts;
    g.secretStatus = save.secretStatus;
    g.extensionParticipants = save.extensionParticipants.map((id) => (id === p?.id ? 'solo' : id));
    if (save.campaignBank !== null) {
      const b = save.campaignBank;
      if (
        !b ||
        typeof b.runId !== 'string' ||
        !/^[A-Za-z0-9_-]{1,100}$/.test(b.runId) ||
        !implementedModeIds.includes(b.mode) ||
        b.mode === 'endless' ||
        b.mode !== g.settings.mode ||
        b.difficulty !== g.settings.difficulty ||
        b.encounters !== g.routeLength ||
        !int(b.accords) ||
        !int(b.combatTick) ||
        b.combatTick > save.combatTick ||
        !int(b.timeouts, 0, 1000000) ||
        !int(b.bankedAt) ||
        b.bankedAt > save.tick
      )
        throw Error('invalidCampaignBank');
      g.campaignBank = { ...b };
    }
    if (
      (save.phase === 'secretOffer') !== (save.secretStatus === 'offered') ||
      (save.secretStatus === 'offered' &&
        (!g.campaignBank || save.encounter < rule.secret.minimumClearedEncounters || save.timeouts !== 0 || !['normal','hard','insane','hellish'].includes(g.settings.difficulty)))
    )
      throw Error('invalidSecretOffer');

    if (
      !Array.isArray(save.completedBossIds) ||
      save.completedBossIds.length > implementedBossIds.length ||
      new Set(save.completedBossIds).size !== save.completedBossIds.length ||
      !save.completedBossIds.every((id) => implementedBossIds.includes(id as BossId))
    )
      throw Error('invalidBossHistory');
    for (const id of save.completedBossIds) g.completedBossIds.add(id as BossId);
    if(g.chapterState){
      const expected=save.encounter===0?[]:save.encounter<3?['constable']:['constable','matron'];
      if(save.completedBossIds.length!==expected.length||save.completedBossIds.some(id=>!expected.includes(id))||save.campaignBank!==null||save.secretStatus!=='locked'||save.extensionParticipants.length||save.accords!==0)throw Error('invalidChapterState');
    }
    if(!save.completedBossForms || typeof save.completedBossForms!=='object' || Array.isArray(save.completedBossForms) || Object.keys(save.completedBossForms).length>implementedBossIds.length || Object.entries(save.completedBossForms).some(([id,form])=>!g.completedBossIds.has(id as BossId)||!['normal','brutal','crazed'].includes(form)))throw Error('invalidBossHistory');
    for(const [id,form] of Object.entries(save.completedBossForms))g.completedBossForms.set(id as BossId,form);
    if (
      !p ||
      !validProgress(p.progress, save.encounter) ||
      !implementedClassIds.includes(p.classId) ||
      typeof p.name !== 'string' ||
      p.name.length > 48 ||
      !int(p.coins, 0, 100000000) ||
      !int(p.incomeGranted, 0, 100000000) ||
      p.totalSp !== g.skillBudget(save.encounter) ||
      !Array.isArray(p.skills) ||
      p.skills.length > 18 ||
      new Set(p.skills).size !== p.skills.length ||
      !p.upgrades ||
      typeof p.upgrades !== 'object' ||
      Array.isArray(p.upgrades) ||
      !data.weapons.some((w) => w.id === p.weapon && w.classId === p.classId)
    )
      throw Error('invalidBuild');
    if (
      !Array.isArray(p.supplies) ||
      p.supplies.length !== 3 ||
      !int(p.supplyAt) ||
      p.supplyAt > save.combatTick + 3600
    )
      throw Error('invalidInventory');
    const carried = new Set<string>();
    for (const slot of p.supplies) {
      if (
        !slot ||
        typeof slot !== 'object' ||
        !int(slot.count, 0, 2) ||
        typeof slot.id !== 'string'
      )
        throw Error('invalidInventory');
      if (!slot.count) {
        if (slot.id !== '') throw Error('invalidInventory');
        continue;
      }
      const definition = data.supplies.find((s) => s.id === slot.id);
      if (!definition || carried.has(slot.id) || slot.count > definition.maximumStack)
        throw Error('invalidInventory');
      carried.add(slot.id);
    }
    let spent = 0,
      capstones = 0;
    const owned = new Set<string>();
    for (const id of p.skills) {
      const node = skillFor(id,p.classId);
      if (!node || p.totalSp<specializationSpRequired(id) || conflictingSkill([...owned],id) || (g.settings.mode==='story'&&data.specializationSkills.some(s=>s.id===id)) || (node.prerequisite && !owned.has(node.prerequisite)))
        throw Error('invalidBuild');
      spent += node.cost;
      capstones += Number(node.capstone);
      owned.add(id);
    }
    if ((!g.chapterState&&spent > p.totalSp) || capstones > 1) throw Error('invalidBuild');
    if(g.chapterState){
      const ownedNodes=chapterParticipation(save.chapter!,p.id);
      const ownedBosses:BossId[]=ownedNodes.filter(node=>node!=='street-clearance').map(node=>node==='gate-constable'?'constable':'matron');
      if(!validStoryTraining(p.training,p.classId)||JSON.stringify(p.skills)!==JSON.stringify(p.training.prepared)||
        (save.encounter===0&&p.training.learned.length>0)||
        (p.training.proofs.length>0&&!ownedNodes.includes('street-clearance'))||
        Object.keys(save.chapter!.participation).some(id=>id!==p.id)||
        p.progress.clears!==ownedBosses.length||p.progress.clearedBossIds.length!==ownedBosses.length||p.progress.clearedBossIds.some(id=>!ownedBosses.includes(id))||
        (ownedNodes.length>0&&p.progress.firstEncounter<0)||p.coins>p.incomeGranted||p.incomeGranted>g.incomeBudget(save.encounter)||
        p.progress.campaignClears!==0)throw Error('invalidStoryTraining');
    }else if(p.training!==undefined)throw Error('invalidStoryTraining');
    for (const [id, level] of Object.entries(p.upgrades)) {
      const u = data.upgrades.find((u) => u.id === id);
      if (!u || !int(level, 0, u.maximum)) throw Error('invalidBuild');
    }
    for (const n of [p.qAt, p.eAt, p.ultimateAt, p.dodgeAt])
      if (!int(n) || n > save.combatTick + 3600) throw Error('invalidBuild');
    for (const n of [p.damageTaken, p.damageDealt, p.healing])
      if (!finite(n)) throw Error('invalidBuild');
    if (
      !Array.isArray(save.mutations) ||
      save.mutations.length > 3 ||
      new Set(save.mutations.map((m) => m.id)).size !== save.mutations.length
    )
      throw Error('invalidMutations');
    for (const m of save.mutations) {
      const definition = data.mutations.find((x) => x.id === m.id);
      if (
        !definition ||
        !int(m.remaining, 1, 3) ||
        save.mutations.some((other) => new Set<string>(definition.excludes).has(other.id))
      )
        throw Error('invalidMutations');
    }
    if (
      !Array.isArray(save.mutationCards) ||
      save.mutationCards.length > 3 ||
      new Set(save.mutationCards).size !== save.mutationCards.length ||
      !save.mutationCards.every((id) => data.mutations.some((m) => m.id === id))
    )
      throw Error('invalidCards');
    if(save.settings.mode==='story'&&(save.phase==='mutationVote'||save.mutations.length!==0||save.mutationCards.length!==0))throw Error('invalidStoryState');
    if(save.settings.freePlay?.scenarioId&&(save.phase!=='lobby'||save.encounter!==0||save.mutations.length!==0||save.mutationCards.length!==0||save.contractCards.length!==0))throw Error('invalidScenarioState');
    const validContract = (c: Contract) =>
      c &&
      typeof c.id === 'string' &&
      /^[a-z0-9-]{1,64}$/.test(c.id) &&
      int(c.threat, 1, c.bossId === 'uncounted' ? 11 : 10) &&
      c.risk === 0 &&
      (c.subtier === undefined || int(c.subtier, -2, 2)) &&
      finite(c.bounty, 1, 3) &&
      implementedBossIds.includes(c.bossId as BossId) &&
      (c.variant === undefined || ['normal', 'brutal', 'crazed'].includes(c.variant)) &&
      finite(c.recommendedRating, 0, 1000000) &&
      c.threat === bossThreat(c.bossId!).level &&
      (c.subtier === undefined || c.subtier === bossThreat(c.bossId!).subtier);
    if (
      !validContract(save.selectedContract) ||
      !Array.isArray(save.contractCards) ||
      save.contractCards.length > 3 ||
      !save.contractCards.every(validContract) ||
      (save.phase === 'contractVote' && save.contractCards.length !== 3) ||
      (save.phase === 'mutationVote' && save.mutationCards.length !== 3)
    )
      throw Error('invalidCards');
    if(g.settings.mode==='story'&&!g.chapterState){
      if(['contractVote','shop','loading'].includes(save.phase)&&save.secretStatus!=='active'){
        const pool=save.encounter===g.routeLength-1?data.bossPools.story.finale:data.bossPools.story.regular;
        if(new Set(save.contractCards.map(c=>c.bossId)).size!==3||save.contractCards.some((c,i)=>c.id!=='story-'+save.encounter+'-'+i||g.completedBossIds.has(c.bossId!)||!pool.includes(c.bossId!)))throw Error('invalidStoryState');
      }
      if(['shop','loading'].includes(save.phase)&&save.secretStatus!=='active'){
        const selected=save.contractCards[g.storyChoices.at(-1)!];
        if(!selected||JSON.stringify(save.selectedContract)!==JSON.stringify(selected))throw Error('invalidStoryState');
      }
      if(save.phase==='lobby'&&save.selectedContract.bossId!=='constable')throw Error('invalidStoryState');
    }

    if (
      !save.votes ||
      typeof save.votes !== 'object' ||
      Array.isArray(save.votes) ||
      Object.keys(save.votes).some((id) => id !== 'solo') ||
      Object.values(save.votes).some((i) => !int(i, 0, 2)||(save.phase==='storyScene'&&i!==1))
    )
      throw Error('invalidVotes');
    const player = g.addPlayer('solo', p.name, p.classId);
    if(g.chapterState){
      const state=g.chapter!;
      state.participation=Object.hasOwn(state.participation,p.id)?{solo:[...state.participation[p.id]]}:{};
      g.chapterState=new StoryChapter(state);
      g.training.set('solo',new StoryTraining('solo',p.classId,p.training));
    }
    Object.assign(player, {
      progress: structuredClone(p.progress),
      weapon: p.weapon,
      coins: p.coins,
      incomeGranted: p.incomeGranted,
      totalSp: p.totalSp,
      skills: [...p.skills],
      upgrades: { ...p.upgrades },
      supplies: p.supplies.map((s) => ({ ...s })),
      supplyAt: p.supplyAt,
      qAt: p.qAt,
      eAt: p.eAt,
      ultimateAt: p.ultimateAt,
      dodgeAt: p.dodgeAt,
      damageTaken: p.damageTaken,
      damageDealt: p.damageDealt,
      healing: p.healing,
      ack: 0,
      pending: [],
      input: idleInput(),
      eligible: true,
    });
    player.dodgeMaximum=dodgeMaximum(player.skills);
    player.dodgeCharges=save.combatTick>=player.dodgeAt?player.dodgeMaximum:0;
    g.tick = save.tick;
    g.combatTick = save.combatTick;
    g.phase = save.phase;
    g.phaseEnds = save.phaseEnds;
    g.encounter = save.encounter;
    g.accords = save.accords;
    g.rng.state = save.rng;
    g.nextId = save.nextId;
    const previousArena = selectedArenaId(g.settings, Math.max(0, save.encounter - 1),false,g.storyChoices);
    if (save.arenaId !== undefined && (!data.arenas.some(a => a.id === save.arenaId) ||
      (!g.chapterState&&(g.settings.mode==='story'||g.settings.arenaSelection !== 'route') && save.arenaId !== previousArena)))
      throw Error('invalidArenaSelection');
    if(g.chapterState){
      const chapter=g.chapter!;
      const routeArena=['triage-yard','gatehouse','ossuary-works'][chapter.route??0];
      const expectedArena=save.encounter<2?'gatehouse':save.encounter===2?routeArena:'triage-yard';
      const expectedBoss=save.encounter<2||(save.encounter===2&&save.phase==='storyScene')?'constable':'matron';
      if(save.arenaId!==expectedArena||save.selectedContract.bossId!==expectedBoss||
        (save.phase==='contractVote'&&save.contractCards.some((c,i)=>c.id!=='chapter-route-'+i||c.bossId!=='constable'))||
        (save.phase!=='contractVote'&&save.contractCards.length))throw Error('invalidChapterState');
    }
    g.currentArenaId = save.arenaId ?? previousArena;
    g.selectedContract = {
      ...save.selectedContract,
      ...classifiedContract(save.selectedContract.bossId!, encounterVariant(g.settings.difficulty,save.selectedContract.variant)),
    };
    g.boss.id = save.selectedContract.bossId!;
    if (save.defeatedBoss !== undefined && save.defeatedBoss !== null) {
      const fall = save.defeatedBoss;
      if (!fall || typeof fall !== 'object' || Array.isArray(fall) ||
        !int(fall.defeatedAt, 1, save.tick) || !finite(fall.x, 0, 1600) || !finite(fall.y, 0, 1000) ||
        !g.completedBossIds.has(g.boss.id) || save.encounter < 1 || save.phase === 'lobby' ||
        !showingBossDefeat({ health: 0, defeatedAt: fall.defeatedAt }, save.tick))
        throw Error('invalidBossDefeat');
      Object.assign(g.boss, { defeatedAt: fall.defeatedAt, x: fall.x, y: fall.y,
        health: 0, variant: g.selectedContract.variant, threat: g.selectedContract.threat });
    }
    g.mutations.push(...structuredClone(save.mutations));
    g.mutationCards = [...save.mutationCards];
    g.contractCards = save.contractCards.map((card) => ({
      ...card,
      ...classifiedContract(card.bossId!, encounterVariant(g.settings.difficulty,card.variant)),
    }));
    for (const [id, index] of Object.entries(save.votes)) g.votes.set(id, index);
    g.statsCache.clear();
    player.maxHealth = g.stats(player).health;
    player.health = player.maxHealth;
    player.ammo = g.stats(player).magazine;
    g.limitPersonalShield(player);
    return g;
  }
  // Snapshot is for first-playable rendering and boundary saves, never a trusted online combat result.
  authoritativeCheckpoint() {
    if (
      !['lobby','storyScene', 'mutationVote', 'contractVote', 'shop', 'loading', 'secretOffer'].includes(
        this.phase,
      ) ||
      !this.players.size
    )
      return null;
    return {
      schemaVersion: 1,
      protocolVersion: PROTOCOL,
      contentRevision: CONTENT_REVISION,
      serverOnly: true,
      ...(this.chapter?{chapter:this.chapter}:{}),
      settings: { ...this.settings },
      arenaId: this.currentArenaId,
      tick: this.tick,
      combatTick: this.combatTick,
      phase: this.phase,
      phaseEnds: this.phaseEnds,
      defeatedBoss: showingBossDefeat(this.boss, this.tick)
        ? { defeatedAt: this.boss.defeatedAt, x: this.boss.x, y: this.boss.y } : null,
      encounter: this.encounter,
      storyChoices:[...this.storyChoices],
      accords: this.accords,
      timeouts: this.timeouts,
      endlessHistory: structuredClone(this.endless.state),
      secretStatus: this.secretStatus,
      extensionParticipants: [...this.extensionParticipants],
      campaignBank: this.campaignBank ? { ...this.campaignBank } : null,
      completedBossIds: [...this.completedBossIds],
      completedBossForms: Object.fromEntries(this.completedBossForms),
      peakPlayers: this.peakPlayers,
      rng: this.rng.state >>> 0,
      nextId: this.nextId,
      selectedContract: { ...this.selectedContract },
      mutations: structuredClone(this.mutations),
      mutationCards: [...this.mutationCards],
      contractCards: structuredClone(this.contractCards),
      votes: Object.fromEntries(this.votes),
      players: this.snapshot().players,
      transactions: [...this.transactions].map(([id, history]) => ({
        id,
        history: [...history],
      })),
    };
  }
  // Server code must verify the signature AND obtain a durable owner claim first.
  // This validator is deliberately not connected to public matchmaking yet.
  static restoreAuthoritative(value: unknown) {
    if (
      !value ||
      typeof value !== 'object' ||
      ((value as { protocolVersion?: unknown }).protocolVersion !== PROTOCOL ||
       (value as {contentRevision?: unknown}).contentRevision !== CONTENT_REVISION)
    )
      throw Error('versionMismatch');
    if (
      !value ||
      typeof value !== 'object' ||
      Array.isArray(value) ||
      JSON.stringify(value).length > 1024 * 1024
    )
      throw Error('invalidCheckpoint');
    const save = value as NonNullable<ReturnType<Game['authoritativeCheckpoint']>>;
    if (
      save.serverOnly !== true ||
      !Array.isArray(save.players) ||
      !save.players.length ||
      save.players.length > 50 ||
      !save.settings ||
      save.players.length > save.settings.maxPlayers ||
      !save.votes ||
      typeof save.votes !== 'object' ||
      Array.isArray(save.votes)
    )
      throw Error('invalidCheckpoint');
    const ids = new Set<string>();
    if(save.settings.storyChapterId&&!validStoryChapter(save.chapter))throw Error('invalidChapterState');
    const parts: Game[] = [];
    for (const source of save.players) {
      if (
        !source ||
        typeof source.id !== 'string' ||
        !/^[a-zA-Z0-9_-]{1,64}$/.test(source.id) ||
        ids.has(source.id) ||
        typeof source.eligible !== 'boolean' ||
        typeof source.expired !== 'boolean' ||
        !['active', 'downed', 'eliminated', 'waiting'].includes(source.status)
      )
        throw Error('invalidRoster');
      ids.add(source.id);
      parts.push(
        Game.restoreOffline({
          ...save,
          players: undefined,
          transactions: undefined,
          serverOnly: undefined,
          peakPlayers: undefined,
          practiceOnly: true,
          settings: { ...save.settings, maxPlayers: 1 },
          player: source,
          ...(save.chapter?{chapter:{...save.chapter,participation:Object.hasOwn(save.chapter.participation,source.id)?{[source.id]:save.chapter.participation[source.id]}:{}}}:{}),
          votes: source.id in save.votes ? { solo: save.votes[source.id] } : {},
        }),
      );
    }
    if (
      !save.votes ||
      Object.keys(save.votes).some((id) => !ids.has(id)) ||
      !Number.isSafeInteger(save.peakPlayers) ||
      save.peakPlayers < save.players.length ||
      save.peakPlayers > 50
    )
      throw Error('invalidRoster');
    const base = parts[0],
      g = new Game(save.settings,true);
    for (const key of [
      'tick',
      'combatTick',
      'phase',
      'phaseEnds',
      'encounter',
      'accords',
      'nextId',
    ] as const)
      Object.assign(g, { [key]: base[key] });
    if (!save.extensionParticipants.every((id) => ids.has(id))) throw Error('invalidSecretRoster');
    g.extensionParticipants = [...save.extensionParticipants];
    g.peakPlayers = save.peakPlayers;
    g.endless.state = structuredClone(base.endless.state);
    g.secretStatus = base.secretStatus;
    g.campaignBank = base.campaignBank ? { ...base.campaignBank } : null;
    g.timeouts = base.timeouts;
    for (const id of base.completedBossIds) g.completedBossIds.add(id);
    for(const [id,form] of base.completedBossForms)g.completedBossForms.set(id,form);
    g.rng.state = base.rng.state;
    g.selectedContract = { ...base.selectedContract };
    g.storyChoices=[...base.storyChoices];
    if(save.chapter)g.chapterState=new StoryChapter(save.chapter);
    g.boss = { ...base.boss };
    g.currentArenaId = base.currentArenaId;
    g.mutations.push(...structuredClone(base.mutations));
    g.mutationCards = [...base.mutationCards];
    g.contractCards = structuredClone(base.contractCards);
    for (const [id, index] of Object.entries(save.votes)) g.votes.set(id, index);
    for (const [n, source] of save.players.entries()) {
      const p = parts[n].players.get('solo')!;
      for (const [key, max] of [
        ['x', 1600],
        ['y', 1000],
        ['health', p.maxHealth],
        ['shield', 1000],
      ] as const)
        if (!Number.isFinite(source[key]) || source[key] < 0 || source[key] > max)
          throw Error('invalidRoster');
      Object.assign(p, {
        id: source.id,
        x: source.x,
        y: source.y,
        oldX: source.x,
        oldY: source.y,
        health: source.health,
        shield: source.shield,
        status: source.status,
        connected: false,
        expired: source.expired,
        eligible: source.eligible,
        lastSeen: g.tick,
        lastInputAt: g.tick,
      });
      g.players.set(p.id, p);
      if(g.chapterState)g.training.set(p.id,new StoryTraining(p.id,p.classId,parts[n].trainingFor('solo')));
    }
    if (!Array.isArray(save.transactions) || save.transactions.length > 50)
      throw Error('invalidTransactions');
    for (const item of save.transactions) {
      if (
        !item ||
        !ids.has(item.id) ||
        g.transactions.has(item.id) ||
        !Array.isArray(item.history) ||
        item.history.length > 256
      )
        throw Error('invalidTransactions');
      const history = new Map<string, { request: string; result: Result }>();
      for (const [id, entry] of item.history) {
        if (
          typeof entry?.request !== 'string' ||
          entry.request.length > 512 ||
          typeof entry.result?.ok !== 'boolean' ||
          (entry.result.reason !== undefined &&
            (typeof entry.result.reason !== 'string' || entry.result.reason.length > 64))
        )
          throw Error('invalidTransactions');
        const request = JSON.parse(entry.request);
        if (!validCommand(request) || request.id !== id || history.has(id))
          throw Error('invalidTransactions');
        history.set(id, {
          request: entry.request,
          result: { ...entry.result },
        });
      }
      g.transactions.set(item.id, history);
    }
    for(const player of g.players.values())g.limitPersonalShield(player);
    return g;
  }
  snapshot() {
    return {
      objective:this.objective,
      ...(this.chapter?{chapter:this.chapter}:{}),
      tick: this.tick,
      combatTick: this.combatTick,
      phase: this.phase,
      phaseEnds: this.phaseEnds,
      encounter: this.encounter,
      storyChoices:[...this.storyChoices],
      boss: { ...this.boss },
      signatures: structuredClone(this.signatures),
      minions: this.minions.snapshot(),
      completedBossIds: [...this.completedBossIds],
      completedBossForms: Object.fromEntries(this.completedBossForms),
      players: [...this.players.values()].map((p) => ({
        ...p,
        ...(this.trainingFor(p.id)?{training:this.trainingFor(p.id)}:{}),
        input: undefined,
        pending: undefined,
      })),
      warnings: this.warnings.map((w) => ({ ...w })),
      fields: this.fields.map((f) => ({ ...f })),
      mutations: this.mutations.map((m) => ({ ...m })),
      mutationCards: [...this.mutationCards],
      contractCards: this.contractCards.map((c) => ({ ...c })),
      votes: Object.fromEntries(this.votes),
      accord: this.accord ? structuredClone(this.accord) : null,
      accords: this.accords,
      timeouts: this.timeouts,
      endlessHistory: structuredClone(this.endless.state),
      secretStatus: this.secretStatus,
      extensionParticipants: [...this.extensionParticipants],
      campaignBank: this.campaignBank ? { ...this.campaignBank } : null,
    };
  }
}
