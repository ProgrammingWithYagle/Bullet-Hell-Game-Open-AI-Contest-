import { pageHint, writing } from './uncounted-text.ts';
import { knockerHint } from './knocker-text.ts';
import { saintHint } from './saint-text.ts';
import { heartHint } from './heart-text.ts';
import { leviathanHint } from './leviathan-text.ts';
import { cometHint } from './red-comet-text.ts';
import { crowHint } from './crow-text.ts';
import { harpHint } from './harp-text.ts';
import { chalkHint } from './chalk-text.ts';
import { mirrorHint } from './mirror-text.ts';
import { boilerHint } from './boiler-text.ts';
import { porcelainHint } from './porcelain-text.ts';
import { ferryHint } from './ferry-text.ts';
import { freezerHint } from './ice-text.ts';
import { hiveHint } from './spore-text.ts';
import { inkHint } from './ink-text.ts';
import { gravediggerHint } from './gravedigger-text.ts';
import { seamHint } from './seam-text.ts';
import { clockHint } from './clock-text.ts';
import { canalHint } from './canal-text.ts';
import { foremanHint } from './foreman-text.ts';
import { pallbearerHint } from './pallbearer-text.ts';
import { judgeHint } from './judge-text.ts';
import { abbessHint } from './abbess-text.ts';
import { choirHint } from './choir-text.ts';
import { foldedHint } from './folded-text.ts';
import { gardenHint } from './garden-text.ts';
import { anatomistHint } from './anatomist-text.ts';
import { tripletHint } from './bell-triplets-text.ts';
import { hourglassHint } from './hourglass-widow-text.ts';
import { colossusHint } from './chain-colossus-text.ts';
import { summonerBlocked, summonerActions, summonerCohortLabel, summonerBondLabel, summonerFormationLabel } from './summoner-cohort-actions.ts';
import { swordsmanActions, swordsmanHudLabel } from './sword-measured-actions.ts';
import { bardActions, bardHudLabel, bardLamentLabel, bardMisdirectionLabel } from './bard-actions.ts';
import { assassinActions, assassinDuelLabel, assassinSlipLabel, assassinWritLabel } from './assassin-actions.ts';
import { mageActions, mageBindingLabel, mageWaymarkLabel, mageFuseLabel } from './mage-actions.ts';
import { medicActions, medicHudLabel } from './medic-actions.ts';
import {tankActions,tankHudLabel,tankCommitBlocked} from './tank-actions.ts';
import{heavyActions}from'./heavy-actions.ts';
import{heavyHudLabel}from'./ui/heavy-controls.ts';
import {soldierHudLabel}from'./ui/soldier-controls.ts';
import {HZ}from'../shared/protocol.ts';
import {soldierActions}from'./soldier-actions.ts';
import {combatAimTarget} from './skirmish-presentation.ts';
import {skirmishHUD,skirmishResults} from './ui/skirmish.ts';
import {bindStoryReaders,storyReaderOpen} from './ui/story-reader.ts';
import {storyReportMarkup} from './ui/story.ts';
import {glassPhaseName,glassPhaseHint} from './glass-text.ts';
import {TESTING_BUILD} from './build-audience.ts';
import { showingBossDefeat } from '../shared/boss-defeat-flow.ts';
import {expeditionText} from './expedition-text.ts';
import {testingToolsMarkup,unlockTestingDifficulties} from './testing-ui.ts';
import {RoomChatUI} from './room-chat-ui.ts';
import {chatDeliveryText} from './chat-delivery-text.ts';
import {RoomInviteUI,roomInvitePlacement} from './room-invite-ui.ts';
import {HostMatchUI} from './host-match-ui.ts';
import {bindPasswordVisibility} from './ui/password-visibility.ts';
import {waitingRoomMarkup,bindRoomCode} from './ui/waiting-room.ts';
import {playerVitalsMarkup,ensurePlayerVitalsClass} from './ui/player-vitals.ts';
import {bossDefeatStatus} from './ui/boss-defeat-status.ts';
import { teamResultMarkup } from './ui/team-records.ts';
import type { TeamBoardSelection } from './team-records.ts';
import {clerkShelterPower} from './clerk-shelter-power.ts';
import {BossGuideState,bossGuideMarkup,bossGuideAvailable} from './boss-guide.ts';
import './ui/boss-guide.css';
import {stitchPhaseName,stitchPhaseHint} from './stitch-text.ts';
import {bellPhaseName,bellPhaseHint} from './bell-text.ts';
import {moldPhaseName,moldPhaseHint} from './mold-text.ts';
import {matronPhaseName,matronPhaseHint} from './matron-text.ts';
import {ambulancePhaseName,ambulancePhaseHint} from './ambulance-text.ts';
import {widowPhaseName,widowPhaseHint} from './widow-text.ts';
import {marshalPhaseName,marshalPhaseHint} from './marshal-text.ts';
import {tollkeeperPhaseName,tollkeeperPhaseHint} from './tollkeeper-text.ts';
import {clerkPhaseName,clerkPhaseHint} from './clerk-text.ts';
import {ratcatcherPhaseName,ratcatcherPhaseHint} from './ratcatcher-text.ts';
import {courierPhaseName,courierPhaseHint} from './courier-text.ts';
import {bossHeaderMarkup} from './ui/boss-header.ts';
import { phaseCountdownMarkup, runResultsMarkup } from './ui/run-results.ts';
import {smallWakesPhaseName,smallWakesPhaseHint} from './small-wakes-text.ts';
import {bossPatternPhase, encounterPhases, phaseMarkers} from '../shared/encounter-policy.ts';
import {combatReviveAllowed,selfReviveAllowed} from '../shared/recovery-policy.ts';
import { BossPhaseFeedback, constablePhaseHint } from './boss-phase-feedback.ts';
import { constablePhaseName } from './constable-phase-text.ts';
import { bossThreat } from '../shared/boss-threat.ts';
import { classifiedThreatCode } from './threat-text.ts';
import { loadProfile, changeProfile, type CosmeticId } from './profile.ts';
import { defaultPreferences } from './preferences.ts';
import { defaultControls } from './input-bindings.ts';
import { controlsMarkup, bindControlSettings, bindingLabel } from './ui/control-settings.ts';
import { insignia } from './ui/insignia.ts';
import { profileText } from './profile-text.ts';
import {wardenPhaseName,wardenPhaseHint} from './warden-text.ts';
import { extensionText, signatureHelp } from './extension-ui.ts';
import Phaser from 'phaser';
import './style.css';
import './ui/polish.css';
import './ui/skill-map.css';
import './ui/foundation-tree.css';
import {engineerActions} from './engineer-actions.ts';
import { engineerQNameKey } from '../shared/engineer-pathways.ts';
import './fonts.css';
import './ui/expedition.css';
import './ui/votes.css';
import './ui/runtime-extras.css';
import './ui/boss-defeat.css';
import './ui/waiting-room.css';
import './ui/interface-clarity.css';
import './ui/retinue.css';
import {AlchemyControls} from './alchemy-controls.ts';
import { alchemyActions, alchemyDressingLabel, alchemyReactionLabel, alchemyReserveLabel } from './alchemy-reactive-actions.ts';
import {alchemyCommitBlocked} from './alchemy-presentation.ts';
import './ui/alchemy.css';
import {RetinueControls} from './retinue-controls.ts';
import {rangerCommitBlocked} from './ranger-presentation.ts';
import { rangerActions, rangerSightLabel, rangerTrackerLabel, rangerFieldLabel } from './ranger-sight-actions.ts';
import './ui/home-gallery.css';
import './ui/language-welcome.css';
import './ui/game-viewport.css';
import { CombatScene } from './scene.ts';
import { Session, type ConnectionOptions,type RoomJoin,type RoomJoinRetry } from './session.ts';
import {untilAborted} from './request-lifetime.ts';
import { Controls } from './controls.ts';
import { Prediction } from './prediction.ts';
import { assets } from './assets.ts';
import { AudioBus } from './audio.ts';
import { initialLanguage, locale, number, setLanguage, t } from './i18n.ts';
import {hasLanguagePreference} from './language-preference.ts';
import { mountSetup, setupOptions } from './ui/setup.ts';
import { shopMarkup, bindShop, supplyGlyph } from './ui/shop.ts';
import {chapterResultMarkup} from './ui/chapter.ts';
import { icon } from './ui/icons.ts';
import { supplyText, supplyName } from './content-text.ts';
import { voteMarkup } from './ui/votes.ts';
import { rateBuild, buildGrade } from '../shared/build-rating.ts';
import { data } from '../shared/game.ts';
import type { View, PlayerView } from '../shared/view.ts';
const app = document.querySelector<HTMLElement>('#app')!,
  audio = new AudioBus(),
  bossPhaseFeedback = new BossPhaseFeedback(),
  bossGuide = new BossGuideState();
let guideReturnFocus: HTMLElement | null = null;
let retinueUI:RetinueControls|undefined;
let alchemyUI:AlchemyControls|undefined;
let session: Session | undefined,
  game: Phaser.Game | undefined,
  scene: CombatScene | undefined,
  controls: Controls | undefined,
  prediction = new Prediction(),
  timer: ReturnType<typeof setInterval> | undefined,
  paused = false,
  uiKey = '',
  lastPhase = '',
  busy = false;
let setupCleanup: (() => void) | undefined;
let settingsCleanup: (() => void) | undefined;
let shopBinding: ReturnType<typeof bindShop> | undefined;
let controlSettings: ReturnType<typeof bindControlSettings> | undefined;
let firstVisitLanguage = !hasLanguagePreference(localStorage);
let launchSerial = 0;
const esc = (v: unknown) =>
  String(v).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!,
  );
const text = (key: string, args: Record<string, string | number> = {}) => esc(t(key, args));
const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
let lastMetricsPaint = 0;
const ratingCache = new Map<string, { key: string; value: number }>();
function rating(p: PlayerView) {
  const key = JSON.stringify([p.classId, p.weapon, p.skills, p.upgrades]);
  let cached = ratingCache.get(p.id);
  if (cached?.key !== key) {
    cached = { key, value: rateBuild(p) };
    ratingCache.set(p.id, cached);
  }
  return cached!.value;
}
let roomChatUI:RoomChatUI|undefined;
let roomInviteUI:RoomInviteUI|undefined;
let hostMatchUI:HostMatchUI|undefined;
let lastMatchPaused = false;
let vitalsSizeObserver:ResizeObserver|undefined;
let lobbyPanel: 'room'|'equipment' = 'room';
const settings = defaultPreferences();
let inputOptions = defaultControls(),
  selectedCosmetic: CosmeticId = 'field-mark',
  profileError = false;
try {
  const p = loadProfile(localStorage);
  Object.assign(settings, p.settings);
  inputOptions = p.controls;
  selectedCosmetic = p.selectedCosmetic;
} catch {
  profileError = true;
}
const saveSettings = () => {
  try {
    changeProfile(localStorage, (p) => {
      p.settings = { ...settings };
    });
    localStorage.setItem('ga-settings', JSON.stringify(settings));
  } catch {
    notice(t('ui.errorSave'));
  }
  applySettings();
};
function applySettings() {
  app.dataset.combatLayout=settings.combatLayout;
  document.body.dataset.reduceMotion=String(settings.reduceMotion);
  document.documentElement.style.setProperty('--text-scale', String(settings.textScale));
  if (controls) {
    controls.configure(inputOptions);
    controls.autoFire = settings.autoFire;
    controls.aimAssist = settings.aimAssist;
  }
  if (scene) {
    scene.hitboxes = settings.hitboxes;
    scene.reduceMotion = settings.reduceMotion;
    scene.highContrast = settings.highContrast;
    scene.showNames = settings.showNames;
    scene.nameTextScale=settings.textScale;
  }
  roomChatUI?.configure(settings.roomChat,session?.online??false);
  roomChatUI?.setShortcutEnabled(!Object.values(inputOptions.bindings).some(keys => keys.includes('KeyC')));
  audio.setVolume(settings.volume, settings.music);
}
function settingsMarkup() {
  return `<details class="settings"><summary>${text('ui.settings')}</summary><div class="settings-grid">${(['autoFire', 'aimAssist', 'hitboxes', 'reduceMotion', 'highContrast', 'branchingTree', 'showNames', 'roomChat'] as const).map((key) => `<label class="check"><input type="checkbox" data-setting="${key}" ${settings[key] ? 'checked' : ''}>${text('ui.' + key)}</label>`).join('')}<label>${text('ui.equipmentAbilityPanels')}<select data-setting="combatLayout"><option value="grouped" ${settings.combatLayout==='grouped'?'selected':''}>${text('ui.panelsTogether')}</option><option value="separate" ${settings.combatLayout==='separate'?'selected':''}>${text('ui.panelsSeparate')}</option></select></label><label>${text('ui.effectsVolume')}<input data-setting="volume" type="range" min="0" max="1" step="0.05" value="${settings.volume}"></label><label>${text('ui.musicVolume')}<input data-setting="music" type="range" min="0" max="1" step="0.05" value="${settings.music}"></label><label>${text('ui.textSize')}<input data-setting="textScale" type="range" min="0.9" max="1.4" step="0.1" value="${settings.textScale}"></label></div>${controlsMarkup(inputOptions)}</details>`;
}
function bindSettings() {
  settingsCleanup?.();
  const lifetime = new AbortController();
  const root = document.querySelector<HTMLElement>('[data-controls]');
  const binding = root
    ? bindControlSettings(
      root,
      () => inputOptions,
      (next) => {
        changeProfile(localStorage, (p) => {
          p.controls = structuredClone(next);
        });
        inputOptions = next;
        applySettings();
      },
      )
    : undefined;
  controlSettings = binding;

  document.querySelectorAll<HTMLInputElement|HTMLSelectElement>('[data-setting]').forEach((input) =>
    input.addEventListener('input', () => {
      const key = input.dataset.setting as keyof typeof settings;
      if(key==='combatLayout')settings.combatLayout=input.value==='separate'?'separate':'grouped';
      else (settings as unknown as Record<string, boolean | number | string>)[key] =
        input.type === 'checkbox' ? (input as HTMLInputElement).checked : Number(input.value);
      saveSettings();
    }, { signal: lifetime.signal }),
  );
  const cleanup = () => {
    lifetime.abort();
    binding?.dispose();
    if (controlSettings === binding) controlSettings = undefined;
  };
  settingsCleanup = cleanup;
  return cleanup;
}
function notice(value: string) {
  const e = $('notice') ?? $('status');
  if (e) {
    e.textContent = value;
    e.hidden = !value;
  }
}
async function menu(initialRecords?: TeamBoardSelection,retryJoin?:RoomJoinRetry) {
  setupCleanup?.();
  document.body.classList.remove('playing', 'preparing');
  setupCleanup = mountSetup(app, {
    firstVisitLanguage,
    languageChosen: () => { firstVisitLanguage = false; },
    resume: () => {
      void begin(false, undefined, 'public', undefined, true);
    },
    launch: (online, opts, join, visibility,password) => {
      void begin(online, join, visibility, opts,false,password);
    },
    profileChanged: async (applyPreferences = true) => {
      const p = loadProfile(localStorage);
      selectedCosmetic = p.selectedCosmetic;
      if (applyPreferences) {
        Object.assign(settings, p.settings);
        inputOptions = p.controls;
        try { await setLanguage(p.locale); }
        catch { throw Error('ui.errorLanguage'); }
      }
      applySettings();
    },
    settingsHTML: settingsMarkup,
    bindSettings,
  }, initialRecords,retryJoin);
  applySettings();
  if (profileError) {
    notice(t('ui.errorProfile'));
    profileError = false;
  }
}
function options(): ConnectionOptions {
  return setupOptions();
}
async function begin(
  online: boolean,
  join?: RoomJoin,
  visibility: 'public' | 'private' = 'public',
  prepared?: ConnectionOptions,
  resume = false,
  createPassword?:string,
) {
  if (busy) return;
  busy = true;
  const opts = prepared ?? options();
  const serial = ++launchSerial;
  notice(t('ui.connecting'));
  session = new Session(opts.serverEndpoint);
  const active = session;
  const current = () => launchSerial === serial && session === active;
  try {
    const unlocked = audio.unlock().catch(() => {});
    setupCleanup?.(); setupCleanup = undefined;
    setupGame(online,opts.classId);
    active.onView = view => { if (current()) update(view); };
    active.onEvents = (events) => {
      if (!current()) return;
      scene?.ingest(events);
      for (const e of events) if (e.type === 'sound') void audio.sound(e.id);
    };
    active.onTeamRecord = () => { if (current() && active.view) update(active.view); };
    active.onStatus = (key) => {
      if (!current()) return;
      const e = $('status');
      if (e) e.textContent = t(key, { seconds: 60, position: active.queuePosition });
      const loadingStatus = $('load-state');
      if (loadingStatus) loadingStatus.textContent = t(key, { seconds: 60, position: active.queuePosition });
      if (controls) {
        controls.blocked =
          (bossGuide.blocksInput(paused)||roomChatUI?.blocksInput===true||roomInviteUI?.open===true) ||
          active.view?.phase !== 'combat' || active.view.matchPaused === true ||
          key === 'ui.reconnecting' ||
          key === 'ui.errorNetwork';
        if (controls.blocked) controls.clear();
      }
    };
    active.onCheckpointStatus = (status) => {
      if (!current()) return;
      const element = $('checkpoint-notice');
      if (element)
        element.textContent =
          status === 'pending'
            ? t('ui.checkpointSaving')
            : status === 'unavailable'
              ? t('ui.checkpointUnavailable')
              : '';
    };
    active.onTestingResult=ok=>{if(!current())return;const status=$('testing-status');if(status)status.textContent=t(ok?'ui.testingApplied':'ui.testingRejected');};
    active.onPurchase = (r) => {
      if (!current()) return;
      shopBinding?.reportPurchase(r);
      if (!r.ok) {
        $('status').textContent = t(
          r.reason === 'matchPaused'
            ? 'ui.matchPaused' : r.reason === 'checkpointPending'
            ? 'ui.checkpointSaving'
            : r.reason === 'insufficientCoins'
              ? 'ui.notEnoughCoins'
              : r.reason === 'inventoryFull'
                ? 'ui.inventoryFull'
                : 'ui.errorPurchase',
        );
      } else void audio.sound('ui-confirm');
    };
    $('status').textContent = t('ui.loading');
    await untilAborted(Promise.all([scene!.prepared, unlocked]), active.signal);
    if (!current()) return;
    if (online) await active.connect(opts, join, visibility,createPassword);
    else await active.offline(opts, resume);
    if (!current()) return;
    roomChatUI?.configure(settings.roomChat,active.online);
    timer = setInterval(() => {
      const view = active.view;
      if (!view || view.matchPaused || bossGuide.pausesSimulation(paused,active.online)) return;
      const p = prediction.player ?? view.players.find((p) => p.id === active.id);
      const aimTarget=combatAimTarget(view,p);
      const frame = controls!.sample(view.tick, p, aimTarget);
      if(p?.classId==='alchemist'&&frame.e){active.throwAlchemy(controls!.flaskPoint(p));frame.e=false;}
      active.input(frame);
      if(controls!.takeRetinueCycle()){if(p?.classId==='alchemist')alchemyUI?.cycle();else retinueUI?.cycle();}
      prediction.submit(frame, view);
      if (scene) scene.predicted = prediction.player;
    }, 1000 / 30);
  } catch (error) {
    await active.close().catch(() => {});
    if (!current()) return;
    destroy();
    const retry=join&&error instanceof Error&&error.message==='ui.errorRoomPassword';
    await menu(undefined,retry?{roomId:join.roomId,code:join.code}:undefined);
    if(!retry)notice(
      error instanceof Error && error.message === 'assetsUnavailable'
        ? expeditionText(locale, 'loadError') : t(
          error instanceof Error && error.message.startsWith('ui.')
            ? error.message
            : 'ui.errorNetwork',
        ),
    );
  } finally {
    if (current()) busy = false;
  }
}
function setupGame(online: boolean,classId:string) {
  const serial = launchSerial;
  lobbyPanel = online ? 'room' : 'equipment';
  document.body.classList.add('playing', 'preparing');
  paused = false;
  lastMatchPaused = false;
  bossGuide.set(false);
  guideReturnFocus = null;
  uiKey = '';
  lastPhase = '';
  prediction = new Prediction();
  app.innerHTML = `<div id="stage" dir="ltr"></div><section class="hud" aria-label="${text('ui.health')}"><div class="topline"><div><strong id="encounter"></strong><small id="status" role="status"></small></div><div id="skirmish-panel" class="skirmish-panel" hidden></div><div id="boss-panel">${bossHeaderMarkup()}<div class="boss-health-track" dir="ltr"><progress id="boss-health" max="1" value="1" aria-label="${text('ui.boss')}"></progress><div id="boss-phase-markers" aria-hidden="true"></div></div><p id="boss-phase-entry" class="boss-phase-entry" role="status" aria-live="polite" hidden></p><p id="boss-phase-note" class="boss-phase-note" role="status" aria-live="polite" hidden></p></div><div class="hud-actions"><button id="pause-button">Ⅱ <span>${text('ui.pause')}</span></button></div></div><div id="accord" class="accord" hidden></div><p id="signature-help" class="signature-help" role="status" aria-live="polite" hidden></p><div class="bottomline">${playerVitalsMarkup(classId,assets.portraits[classId],selectedCosmetic==='field-mark'?'':insignia(selectedCosmetic),t,assets.resourceIcons)}<div id="abilities" class="ability-list"></div><div id="squad" class="squad"></div></div></section><div id="modal" class="overlay" hidden></div><div id="pause-menu" class="overlay" hidden><section class="dialog"><h2>${text('ui.paused')}</h2><p id="pause-notice">${text(online ? 'ui.onlinePause' : 'ui.offlineNotice')}</p>${settingsMarkup()}<div class="actions"><button id="resume" class="primary">${text('ui.continue')}</button><button id="leave">${text('ui.leaveRoom')}</button></div></section></div><div class="touch-buttons"><button data-action="sprint" aria-pressed="false" hidden>${text('ui.sprint')}</button><button data-action="dodge">${text('ui.dodge')}</button><button data-action="q">Q</button><button data-action="e">E</button><button data-action="technique1" hidden></button><button data-action="technique2" hidden></button><button data-action="technique3" hidden></button><button data-action="ultimate">${text('ui.ultimate')}</button><button data-action="interact">${text('ui.revive')}</button><button data-action="reload">${text('ui.reload')}</button></div><div class="portrait-note">${text('ui.portraitHint')}</div>`;
  vitalsSizeObserver=new ResizeObserver(()=>{
    if (serial !== launchSerial) return;
    const top=$('player-name-label').closest('.player-vitals')!.getBoundingClientRect().top;
    app.style.setProperty('--combat-chat-bottom',Math.ceil(window.innerHeight-top+8)+'px');
  });
  vitalsSizeObserver.observe(app.querySelector('.player-vitals')!);
  const loading = document.createElement('section');
  loading.id = 'loading-expedition';
  loading.className = 'loading-expedition';
  loading.setAttribute('role','dialog'); loading.setAttribute('aria-modal','true'); loading.setAttribute('aria-labelledby','loading-heading');
  loading.innerHTML = `<div class="loading-card"><span class="eyebrow">GRAVE ACCORD</span><h1 id="loading-heading" tabindex="-1">${text('ui.loading')}</h1><p>${esc(expeditionText(locale, 'loadingHelp'))}</p><progress id="assets-progress" value="0" max="1" aria-label="${text('ui.loading')}"></progress><div class="loading-state"><span id="load-state" role="status">${text('ui.loading')}</span><output id="assets-percent" aria-hidden="true">${number(0)}%</output></div><button id="cancel-loading" type="button">${text('ui.cancel')}</button></div>`;
  app.append(loading);
  $('cancel-loading').onclick = () => { if (serial === launchSerial) void leave(); };
  if (online) {
    $('pause-button').innerHTML = `${icon('settings')} <span>${text('ui.settings')}</span>`;
    $('pause-menu').querySelector('h2')!.textContent = t('ui.settings');
    $('resume').textContent = t('ui.back');
    hostMatchUI = new HostMatchUI(session!,app,$('pause-button'),$('pause-menu').querySelector('.dialog')!,t);
  }
  const defeatBanner = document.createElement('aside');
  defeatBanner.id = 'boss-defeated-banner'; defeatBanner.className = 'boss-defeated-banner'; defeatBanner.hidden = true;
  defeatBanner.setAttribute('role','status'); defeatBanner.setAttribute('aria-live','polite');
  defeatBanner.innerHTML = `<strong>${text('ui.bossDefeated')}</strong><span id="defeated-boss-name"></span><span class="boss-defeated-next"><span id="boss-defeated-next"></span><span id="boss-defeated-countdown" class="boss-defeated-countdown" aria-hidden="true"></span></span>`;
  app.append(defeatBanner);
  $('loading-heading').focus({ preventScroll: true });
  const guideMount=document.createElement('div');
  guideMount.innerHTML=bossGuideMarkup(locale,online);
  $('pause-button').before(guideMount.querySelector('#boss-guide-button')!);
  app.append(guideMount.querySelector('#boss-guide')!);
  $('boss-guide-copy').append($('boss-phase-note'),$('signature-help'));
  $('boss-guide-button').onclick=()=>setBossGuide(!bossGuide.open);
  const power=document.createElement('span');power.id='clerk-shelter-power';power.hidden=true;$('currency').before(power);
  if(online)roomInviteUI=new RoomInviteUI(app,t,()=>syncPauseState());
  roomChatUI=new RoomChatUI(session!,app,()=>syncPauseState(), {
    title: t('ui.roomChat'), message: t('ui.chatMessage'), send: t('ui.chatSend'), note: t('ui.chatEphemeral'), locale,
    keyboardHelp: t('ui.chatKeyboardHelp'),
    delivery:state=>chatDeliveryText(state,t),
  });
  roomChatUI.configure(settings.roomChat,online);
  roomChatUI.setShortcutEnabled(!Object.values(inputOptions.bindings).some(keys => keys.includes('KeyC')));
  for (const id of ['pause-menu', 'boss-guide']) {
    const dialog = $(id).querySelector<HTMLElement>('.dialog')!;
    const layout = document.createElement('div');
    layout.className = 'dialog-layout';
    for (const name of ['role','aria-modal','aria-labelledby','aria-label']) {
      const value = dialog.getAttribute(name);
      if (value !== null) { layout.setAttribute(name,value); dialog.removeAttribute(name); }
    }
    const inviteSlot=document.createElement('div');
    inviteSlot.id=id+'-room-invite-slot';inviteSlot.className='menu-room-invite-slot';
    dialog.querySelector('h2')!.after(inviteSlot);
    const slot = document.createElement('div');
    slot.id = id + '-chat-slot';
    slot.className = 'dialog-chat-slot';
    dialog.before(layout);
    layout.append(dialog, slot);
  }
  if(TESTING_BUILD){
    const marker=document.createElement('small');marker.id='testing-run-marker';marker.hidden=true;marker.textContent=t('ui.testingTools')+' · '+t('ui.leaderboardUnranked');$('currency').after(marker);
    const mount=document.createElement('div');mount.innerHTML=testingToolsMarkup(online);$('pause-menu').querySelector('.dialog')!.append(...Array.from(mount.childNodes));
    $('testing-apply').onclick=()=>session?.testingCommand({coins:Number($<HTMLInputElement>('testing-coins').value),sp:Number($<HTMLInputElement>('testing-sp').value)});
    $('testing-unlock').onclick=()=>{$('testing-status').textContent=t(unlockTestingDifficulties()?'ui.testingUnlocked':'ui.errorSave');};
  }
  $('boss-guide-close').onclick=$('boss-guide-resume').onclick=()=>setBossGuide(false);
  const supplyBar = document.createElement('div');
  const checkpointNotice = document.createElement('small');
  checkpointNotice.id = 'checkpoint-notice';
  checkpointNotice.setAttribute('role', 'status');
  $('status').after(checkpointNotice);
  supplyBar.id = 'supply-bar';
  supplyBar.className = 'supply-bar';
  supplyBar.setAttribute('aria-label', t('ui.supplies'));
  supplyBar.innerHTML = Array.from(
    { length: 3 },
    (_, i) =>
      `<button data-supply-slot="${i}" data-action="supply${i + 1}" disabled><b>${i + 1}</b><span data-supply-glyph>${icon('ability')}</span><small data-supply-count>—</small><small data-supply-time></small></button>`,
  ).join('');
  const actionDock = document.createElement('div');
  actionDock.className = 'combat-action-dock';
  $('abilities').before(actionDock);
  actionDock.append($('abilities'), supplyBar, app.querySelector('.touch-buttons')!);
    const retinueRoot=document.createElement('section');
  actionDock.append(retinueRoot);
  retinueUI=new RetinueControls(retinueRoot,t,order=>session?.orderRetinue(order),number);
  const alchemyRoot=document.createElement('section');actionDock.append(alchemyRoot);
  alchemyUI=new AlchemyControls(alchemyRoot,t,recipe=>session?.selectAlchemy(recipe),number);
  scene = new CombatScene();
  controls = new Controls($('stage'),point=>scene!.canvasToWorld(point),()=>scene!.viewport());
  scene.onLoadProgress = value => {
    if (serial !== launchSerial) return;
    const progress = Math.max(0, Math.min(1, value));
    const bar = $<HTMLProgressElement>('assets-progress');
    const label = $('assets-percent');
    if (bar) bar.value = progress;
    if (label) label.textContent = new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 0 }).format(progress);
  };
  game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'stage',
    width: 1600,
    height: 1000,
    backgroundColor: '#142a27',
    render: { antialias: true, roundPixels: false },
    scale: { mode: Phaser.Scale.RESIZE, autoCenter: Phaser.Scale.NO_CENTER },
    scene: [scene],
    audio: { noAudio: true },
  });
  $('pause-button').onclick = () => togglePause();
  $('resume').onclick = () => togglePause();
  $('leave').onclick = () => void leave();
  bindSettings();
  applySettings();
  if (import.meta.env.DEV) {
    const panel = document.createElement('aside');
    panel.id = 'dev-metrics';
    panel.hidden = true;
    panel.style.cssText =
      'position:fixed;right:8px;top:80px;z-index:60;background:#061b14eb;color:#f3e7bf;padding:12px;border:1px solid #bbcc9c;font:12px monospace;max-width:330px;max-height:80vh;overflow:auto;pointer-events:auto';
    panel.innerHTML =
      '<strong>Development measurement · F8</strong><pre id="dev-metrics-data"></pre><button id="dev-metrics-reset">Reset render sample</button><button id="dev-metrics-baseline">Capture 20 s baseline</button><button id="dev-metrics-stress">Capture 20 s at 4,000 hostiles</button>';
    app.append(panel);
    $('dev-metrics-reset').onclick = () => scene?.frameMeter.reset();
    $('dev-metrics-baseline').onclick = () => scene?.frameMeter.beginCapture(20000);
    $('dev-metrics-stress').onclick = () => scene?.frameMeter.beginCapture(20000, 4000);
  }
}
function syncPauseState() {
  syncRoomChatPlacement();
  const simulationPaused=session?.view?.matchPaused===true||bossGuide.pausesSimulation(paused,session?.online??false);
  session?.pause(simulationPaused);
  prediction=new Prediction();
  if(session?.view)prediction.acknowledge(session.view,session.id);
  if(scene)scene.predicted=prediction.player;
  if(scene?.scene){
    if(simulationPaused&&!scene.scene.isPaused())scene.scene.pause();
    else if(!simulationPaused&&scene.scene.isPaused())scene.scene.resume();
  }
  if(controls){controls.clear();controls.blocked=simulationPaused||(bossGuide.blocksInput(paused)||roomChatUI?.blocksInput===true||roomInviteUI?.open===true)||session?.view?.phase!=='combat';}
}
function syncRoomChatPlacement() {
  const dock = paused ? $('pause-menu-chat-slot') : bossGuide.open
    ? $('boss-guide-chat-slot') : session?.view && session.view.phase !== 'combat' && !showingBossDefeat(session.view.boss,session.view.tick)
      ? $('phase-chat-slot') : undefined;
  roomChatUI?.place(dock ?? undefined);
  syncRoomInvitePlacement();
}
function syncRoomInvitePlacement(){
  if(!roomInviteUI)return;
  const view=session?.view;
  const place=roomInvitePlacement(paused,bossGuide.open,view?.phase,view?showingBossDefeat(view.boss,view.tick):false,lobbyPanel);
  roomInviteUI.root.hidden=!session?.code||place.hidden;
  roomInviteUI.place(place.slot?$(place.slot)??undefined:undefined);
}
function setBossGuide(value:boolean,restoreFocus=true) {
  if(value&&(session?.view?.objective||session?.view?.phase!=='combat'||!bossGuideAvailable(session.view.run.difficulty)))return;
  if(value)guideReturnFocus=document.activeElement instanceof HTMLElement?document.activeElement:null;
  bossGuide.set(value);
  $('boss-guide').hidden=!value;
  $('boss-guide-button').setAttribute('aria-expanded',String(value));
  syncPauseState();
  if(value)$('boss-guide-close').focus({preventScroll:true});
  else if(restoreFocus)(guideReturnFocus?.isConnected?guideReturnFocus:$('boss-guide-button')).focus({preventScroll:true});
}
function togglePause() {
  controlSettings?.cancelCapture();
  paused=!paused;
  $('pause-menu').hidden=!paused;
  syncPauseState();
}
function update(view: View) {
  if (!session || !scene) return;
  $('pause-notice').textContent=t(view.run.testingModified?'ui.testingNoRecords':session.online?'ui.onlinePause':'ui.offlineNotice');
  if(TESTING_BUILD)$('testing-run-marker').hidden=!view.run.testingModified;
  if((view.objective||view.phase!=='combat')&&bossGuide.open)setBossGuide(false,false);
  $<HTMLButtonElement>('boss-guide-button').disabled=Boolean(view.objective)||view.phase!=='combat';
  $('boss-guide-button').hidden=Boolean(view.objective)||!bossGuideAvailable(view.run.difficulty);
  $('boss-guide-boss-name').textContent=t('boss.'+view.boss.id+'.name');
  roomInviteUI?.update(session.code,session.hostPassword);
  hostMatchUI?.update();
  syncRoomInvitePlacement();
  scene.localId = session.id;
  scene.apply(view);
  if (lastMatchPaused !== (view.matchPaused === true)) {
    lastMatchPaused = view.matchPaused === true; syncPauseState();
  }
  prediction.acknowledge(view, session.id);
  scene.predicted = prediction.player;
  const p = view.players.find((p) => p.id === session!.id);
  retinueUI?.update(view,session.id,paused||bossGuide.open,bindingLabel(inputOptions.bindings.retinue[0]));
  alchemyUI?.update(view,session.id,paused||bossGuide.open,bindingLabel(inputOptions.bindings.retinue[0]));
  if (!p) return;
  const defeated = showingBossDefeat(view.boss, view.tick), banner = $('boss-defeated-banner');
  const defeatId = view.run.id + ':' + view.boss.defeatedAt;
  if (defeated && banner.dataset.defeat !== defeatId) {
    $('defeated-boss-name').textContent = t('boss.' + view.boss.id + '.name');
    $('boss-defeated-next').textContent=t(bossDefeatStatus(view.phase,view.boss,view.tick).key);
    banner.dataset.defeat = defeatId;
  }
  if(defeated){
    const seconds=String(bossDefeatStatus(view.phase,view.boss,view.tick).seconds);
    const counter=$('boss-defeated-countdown');
    if(counter.dataset.seconds!==seconds){counter.dataset.seconds=seconds;counter.textContent=t('template.seconds',{value:number(Number(seconds))});}
  }
  banner.hidden = !defeated;
  $('loading-expedition')?.remove();
  document.body.classList.remove('preparing');
  controls!.blocked =
    (bossGuide.blocksInput(paused)||roomChatUI?.blocksInput===true||roomInviteUI?.open===true) ||
    view.phase !== 'combat' || view.matchPaused === true ||
    session.status === 'ui.reconnecting' ||
    session.status === 'ui.errorNetwork';
  $('encounter').textContent = t('ui.encounter', {
    number: defeated ? view.encounter : view.encounter + 1,
  });
  const power=clerkShelterPower(view,p),powerElement=$('clerk-shelter-power');
  powerElement.hidden=power<=0;powerElement.textContent=power>0?t('ui.shelterPower',{percent:number(Math.round(power*100))}):'';
  ensurePlayerVitalsClass(app,p.classId,assets.portraits[p.classId],selectedCosmetic==='field-mark'?'':insignia(selectedCosmetic),t,assets.resourceIcons);
  $('player-name-label').textContent=p.name;
  $('player-class').textContent=t('class.'+p.classId+'.name');
  $('player-build').textContent=t('ui.buildRating')+' '+buildGrade(rating(p));
  $('boss-panel').hidden=Boolean(view.objective);const objectivePanel=$('skirmish-panel');objectivePanel.hidden=!view.objective;if(view.objective){const markup=skirmishHUD(view,session?.id);if(objectivePanel.innerHTML!==markup)objectivePanel.innerHTML=markup;$('encounter').textContent=t('ui.wardApproach');}
  $('boss-name').textContent=t('boss.'+view.boss.id+'.name');
  $('boss-threat-label').textContent=t('ui.threat');
  $('boss-threat-code').textContent=classifiedThreatCode(view.boss.threat,bossThreat(view.boss.id).subtier,view.boss.variant);
  $('boss-form').textContent=t(view.boss.variant==='crazed'?'ui.variantCrazed':view.boss.variant==='brutal'?'ui.variantBrutal':'ui.variantNormal');
  $('boss-phase-label').textContent=t('ui.phaseCount',{number:number(view.boss.phase+1),total:number(encounterPhases(view.boss.id,view.boss.variant).length)});
  $('boss-phase-name').textContent=view.boss.id==='constable'?constablePhaseName(bossPatternPhase(view.boss.id,view.boss.variant,view.boss.phase),locale):
    view.boss.id==='glass-surgeon'?glassPhaseName(view.boss.phase,locale):view.boss.id==='stitchwright'?stitchPhaseName(view.boss.phase,locale):view.boss.id==='bellringer'?bellPhaseName(view.boss.phase,locale):view.boss.id==='alchemist'?moldPhaseName(view.boss.phase,locale):view.boss.id==='matron'?matronPhaseName(view.boss.phase,locale):view.boss.id==='black-ambulance'?ambulancePhaseName(view.boss.phase,locale):view.boss.id==='gate-widow'?widowPhaseName(view.boss.phase,locale):view.boss.id==='chain-marshal'?marshalPhaseName(view.boss.phase,locale):view.boss.id==='tollkeeper'?tollkeeperPhaseName(view.boss.phase,locale):view.boss.id==='quarantine-clerk'?clerkPhaseName(view.boss.phase,locale):view.boss.id==='ratcatcher'?ratcatcherPhaseName(view.boss.phase,locale):view.boss.id==='courier'?courierPhaseName(view.boss.phase,locale):smallWakesPhaseName(view.boss.id,view.boss.phase,locale)??(view.boss.id==='lantern-warden'?wardenPhaseName(view.boss.phase,locale):
    ['ashen-usher','brass-toad','ragpicker-kite'].includes(view.boss.id)?t(`boss.${view.boss.id}.phase.${Math.min(2,bossPatternPhase(view.boss.id,view.boss.variant,view.boss.phase))}`):'');
  const hp = $<HTMLProgressElement>('health');
  hp.max = p.maxHealth;
  hp.value = p.health;
  $('health-text').textContent=number(Math.ceil(p.health))+' / '+number(p.maxHealth);
  const shield=$<HTMLProgressElement>('player-shield');
  shield.max=Math.max(1,p.maxShield);shield.value=Math.max(0,Math.min(p.maxShield,p.shield));
  shield.closest<HTMLElement>('.shield-meter')!.dataset.unavailable=String(p.maxShield===0);
  $('shield-text').textContent=number(p.shield)+' / '+number(p.maxShield);
  $('ammo-label').textContent=t(p.classId==='alchemist'?(p.reloadAt>view.combatTick?'ui.alchemyRefill':'ui.alchemySamples'):p.classId==='ranger'?(p.reloadAt>view.combatTick?'ui.rangerReplenish':'ui.rangerQuiver'):p.classId==='swordsman'?(p.reloadAt>view.combatTick?'ui.swordRecovery':'ui.swordBreath'):p.classId==='summoner'?(p.reloadAt>view.combatTick?'ui.summonerRebind':'ui.summonerFocus'):(p.reloadAt>view.combatTick?'ui.reloading':'ui.ammo'));
  $('ammo').textContent=number(p.ammo)+(p.classId==='ranger'?' / '+number(p.kit.rangerQuiverCapacity??p.ammo):p.classId==='alchemist'?' / '+number(p.kit.alchemySamplesCapacity??p.ammo):'');
  $('coins-value').textContent=number(p.coins);
  $('skill-points-value').textContent=number(p.sp);
  $('skill-points-value').closest<HTMLElement>('.vital-resource')!.hidden=Boolean(view.chapter);
  for (const button of document.querySelectorAll<HTMLButtonElement>('[data-supply-slot]')) {
    const index = Number(button.dataset.supplySlot),
      slot = p.supplies[index];
    const item = data.supplies.find((s) => s.id === slot?.id);
    const remaining = Math.max(0, Math.ceil((p.supplyAt - view.combatTick) / 30));
    const name = item ? supplyName(item.id,p.classId) : t('ui.supplies');
    button.disabled =
      !item ||
      !slot.count ||
      remaining > 0 ||
      p.status !== 'active' ||
      view.phase !== 'combat' || view.matchPaused === true ||
      (item?.effect==='revive' && !combatReviveAllowed(view.run.difficulty,p.classId)) ||
      (item?.effect==='shield' && !p.maxShield) ||
      (bossGuide.blocksInput(paused)||roomChatUI?.blocksInput===true||roomInviteUI?.open===true);
    button.setAttribute('aria-label', `${number(index + 1)} · ${name} ×${number(slot.count)}`);
    button.title = item
      ? name +
        '\n' +
        supplyText(item.id,view.run.difficulty,p.classId) +
        '\n' +
        t('ui.supplyHelp', {
          bindings: [1, 2, 3]
            .map((n) => bindingLabel(inputOptions.bindings[('supply' + n) as 'supply1'][0]))
            .join(' / '),
        })
      : t('ui.supplyHelp', {
          bindings: [1, 2, 3]
            .map((n) => bindingLabel(inputOptions.bindings[('supply' + n) as 'supply1'][0]))
            .join(' / '),
        });
    const artId=slot.id==='ammo-pouch'?(p.classId==='swordsman'?'swordsman-canteen':p.classId==='summoner'?'summoner-thread-spool':p.classId==='ranger'?'ranger-arrow-bundle':p.classId==='alchemist'?'alchemist-sample-case':slot.id):slot.id;
    if (button.dataset.item !== artId) {
      button.dataset.item = artId;
      button.querySelector('[data-supply-glyph]')!.innerHTML =
        item && assets.items['supply/' + artId]
          ? `<img class="supply-art" src="${assets.items['supply/' + artId]}" alt="" aria-hidden="true">`
          : icon(item ? supplyGlyph(item.effect) : 'ability');
    }
    button.querySelector('b')!.textContent = bindingLabel(
      inputOptions.bindings[('supply' + (index + 1)) as 'supply1'][0],
    );
    button.querySelector('[data-supply-count]')!.textContent = item
      ? '×' + number(slot.count)
      : '—';
    button.querySelector('[data-supply-time]')!.textContent =
      item && remaining ? number(remaining) : '';
  }
  const boss = $<HTMLProgressElement>('boss-health');
  boss.max = view.boss.maxHealth;
  boss.value = view.boss.health;
  const phaseLabel=t('ui.phaseCount',{number:number(view.boss.phase+1),total:number(encounterPhases(view.boss.id,view.boss.variant).length)});
  boss.setAttribute('aria-label',t('boss.'+view.boss.id+'.name')+' · '+phaseLabel);
  const markers=$('boss-phase-markers'),markerKey=view.boss.id+':'+view.boss.variant;
  if(markers.dataset.phaseKey!==markerKey){markers.dataset.phaseKey=markerKey;markers.innerHTML=phaseMarkers(view.boss.id,view.boss.variant).map(percent=>`<i style="left:${percent}%"></i>`).join('');}
  const phaseNote = $('boss-phase-note');
  const phaseEntry = bossPhaseFeedback.sample(
    view.encounter,
    view.boss.id,
    view.boss.phase,
    view.boss.variant,
    view.tick,
    !view.objective && view.phase === 'combat',
  );
  $('boss-panel').dataset.variant = view.boss.variant;
  $('boss-panel').dataset.phase = String(view.boss.phase);
  $('boss-panel').classList.toggle('phase-entry', phaseEntry);
  const entry=$('boss-phase-entry');entry.hidden=!phaseEntry;
  const visualKey=[view.encounter,view.boss.id,view.boss.variant,view.boss.phase].join(':');
  if(phaseEntry && entry.dataset.entryKey!==visualKey){
    entry.dataset.entryKey=visualKey;
    for(const animation of entry.getAnimations())animation.cancel();
    if(!settings.reduceMotion&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches)
      entry.animate([{opacity:.4,transform:'translateY(-3px)'},{opacity:1,transform:'translateY(0)'}],{duration:480,easing:'ease-out'});
  }
  const entryText=t(view.boss.phase?'ui.phaseChanged':'ui.phaseCount',{number:number(view.boss.phase+1),total:number(encounterPhases(view.boss.id,view.boss.variant).length)});
  if(entry.textContent!==entryText)entry.textContent=entryText;
  const colossusTell=view.boss.id==='chain-colossus' ? view.bossCues.find(cue=>cue.kind==='raid-colossus' &&
    cue.style!=='stride' && cue.until>view.combatTick) : undefined;
  const colossusPull=view.boss.id==='chain-colossus' && view.bossCues.some(cue=>
    cue.kind==='raid-lane' && cue.style==='pull' && cue.until>view.combatTick && !cue.disabled);
  const noteText =
    view.boss.id === 'constable'
      ? constablePhaseHint(bossPatternPhase(view.boss.id,view.boss.variant,view.boss.phase), view.boss.variant, locale)
      : view.boss.id==='hourglass-widow'?hourglassHint(view.boss.phase,view.boss.variant,locale,
          view.bossCues.some(cue=>cue.kind==='endless-hourglass' && cue.style==='recovery' && cue.until>view.combatTick))
      : view.boss.id==='chain-colossus'?colossusHint(view.boss.phase,view.boss.variant,locale,
          colossusTell?.kind==='raid-colossus' && colossusTell.style!=='stride'?colossusTell.style:colossusPull?'pull':undefined)
      : view.boss.id==='anatomist'?anatomistHint(locale,view.boss.phase,view.boss.variant,view.combatTick,
          view.bossCues.filter(cue=>cue.kind==='service-anatomist'))
      : view.boss.id==='plague-gardener'?gardenHint(locale,view.combatTick,view.bossCues)
      : view.boss.id==='folded-man'?foldedHint(locale,view.combatTick,view.bossCues)
      : view.boss.id==='red-comet'?cometHint(locale,view.combatTick,view.bossCues)
      : view.boss.id==='ossuary-leviathan'?leviathanHint(locale,view.combatTick,view.bossCues)
      : view.boss.id==='choir'?choirHint(locale,view.combatTick,view.bossCues)
      : view.boss.id==='crow-shepherd'?crowHint(locale,view.combatTick,view.bossCues)
      : view.boss.id==='wire-harpist'?harpHint(locale,view.combatTick,view.bossCues,session?.id)
      : view.boss.id==='chalk-magistrate'?chalkHint(locale,view.combatTick,view.bossCues)
      : view.boss.id==='mirror-undertaker'?mirrorHint(locale,view.combatTick,view.bossCues)
      : view.boss.id==='boiler-tender'?boilerHint(locale,view.combatTick,view.bossCues)
      : view.boss.id==='porcelain-mourner'?porcelainHint(locale,view.combatTick,view.bossCues)
      : view.boss.id==='bridge-ferryman'?ferryHint(locale,view.combatTick,view.bossCues)
      : view.boss.id==='ice-custodian'?freezerHint(locale,view.combatTick,view.bossCues)
      : view.boss.id==='spore-beekeeper'?hiveHint(locale,view.combatTick,view.bossCues)
      : view.boss.id==='ink-notary'?inkHint(locale,view.combatTick,view.bossCues)
      : view.boss.id==='gravedigger'?gravediggerHint(locale,view.combatTick,view.bossCues)
      : view.boss.id==='wire-seamstress'?seamHint(locale,view.combatTick,view.bossCues)
      : view.boss.id==='clockmender'?clockHint(locale,view.combatTick,view.bossCues)
      : view.boss.id==='canal-diver'?canalHint(locale,view.combatTick,view.bossCues)
      : view.boss.id==='cinder-foreman'?foremanHint(locale,view.combatTick,view.bossCues,
          bindingLabel(inputOptions.bindings.interact[0])+' / '+profileText(locale,'pad')+' '+inputOptions.gamepad.interact)
      : view.boss.id==='pallbearer'?pallbearerHint(locale,view.combatTick,view.bossCues)
      : view.boss.id==='vesper-judge'?judgeHint(locale,view.combatTick,view.bossCues)
      : view.boss.id==='uncounted'?pageHint(locale,view.combatTick,view.bossCues,
          bindingLabel(inputOptions.bindings.interact[0])+' / '+profileText(locale,'pad')+' '+inputOptions.gamepad.interact,
          view.players.find(p=>p.id===session?.id))
      : view.boss.id==='last-knocker'?knockerHint(locale,view.combatTick,view.bossCues,
          bindingLabel(inputOptions.bindings.interact[0])+' / '+profileText(locale,'pad')+' '+inputOptions.gamepad.interact,
          view.players.find(p=>p.id===session?.id))
      : view.boss.id==='last-breath-saint'?saintHint(locale,view.combatTick,view.bossCues,
          bindingLabel(inputOptions.bindings.interact[0])+' / '+profileText(locale,'pad')+' '+inputOptions.gamepad.interact,session?.id)
      : view.boss.id==='quarantine-heart'?heartHint(locale,view.combatTick,view.bossCues,
          bindingLabel(inputOptions.bindings.interact[0])+' / '+profileText(locale,'pad')+' '+inputOptions.gamepad.interact,
          view.players.find(p=>p.id===session?.id))
      : view.boss.id==='red-abbess'?abbessHint(locale,view.combatTick,view.bossCues,
          bindingLabel(inputOptions.bindings.interact[0])+' / '+profileText(locale,'pad')+' '+inputOptions.gamepad.interact)
      : view.boss.id==='bell-triplets'?tripletHint(view.boss.phase,view.boss.variant,locale)
      : view.boss.id==='glass-surgeon'?glassPhaseHint(view.boss.phase,view.boss.variant,locale):view.boss.id==='stitchwright'?stitchPhaseHint(view.boss.phase,view.boss.variant,locale):view.boss.id==='bellringer'?bellPhaseHint(view.boss.phase,view.boss.variant,locale):view.boss.id==='alchemist'?moldPhaseHint(view.boss.phase,view.boss.variant,locale):view.boss.id==='matron'?matronPhaseHint(view.boss.phase,view.boss.variant,locale):view.boss.id==='black-ambulance'?ambulancePhaseHint(view.boss.phase,view.boss.variant,locale):view.boss.id==='gate-widow'?widowPhaseHint(view.boss.phase,view.boss.variant,locale):view.boss.id==='chain-marshal'?marshalPhaseHint(view.boss.phase,view.boss.variant,locale):view.boss.id==='tollkeeper'?tollkeeperPhaseHint(view.boss.phase,view.boss.variant,locale):view.boss.id==='quarantine-clerk'?clerkPhaseHint(view.boss.phase,view.boss.variant,locale):view.boss.id==='ratcatcher'?ratcatcherPhaseHint(view.boss.phase,view.boss.variant,locale):view.boss.id==='courier'?courierPhaseHint(view.boss.phase,view.boss.variant,locale):view.boss.id==='lantern-warden'?wardenPhaseHint(view.boss.phase,view.boss.variant,locale):smallWakesPhaseHint(view.boss.id,view.boss.phase,view.boss.variant,locale);
  const ownReplies=['uncounted','last-knocker','last-breath-saint','city-eater','walking-district','zero-hour-conductor','salt-patriarch','regent','engine','crown-procession','ledger-leech','unlit-astronomer','quarantine-heart','choir-of-moths','memory-taxer','ossuary-leviathan','bell-triplets','hourglass-widow','chain-colossus','anatomist','plague-gardener','folded-man','choir','red-abbess','vesper-judge','pallbearer','cinder-foreman','canal-diver','clockmender','wire-seamstress','gravedigger','ink-notary','spore-beekeeper','ice-custodian','bridge-ferryman','porcelain-mourner','boiler-tender','mirror-undertaker','chalk-magistrate','wire-harpist','crow-shepherd'];
  const formHint=view.boss.variant==='crazed' && !ownReplies.includes(view.boss.id)?t('ui.crazedHelp'):'';
  const completeNote=[noteText,formHint].filter(Boolean).join(' ');
  phaseNote.hidden = !completeNote;
  if (phaseNote.textContent !== completeNote) phaseNote.textContent = completeNote;
  $('boss-panel').hidden = view.phase !== 'combat';
  $('deadline').textContent = clock((view.boss.deadline - view.combatTick) / 30);
  const help = $('signature-help'),
    helpText = [signatureHelp(view, locale, session?.id),view.phase==='combat'&&view.bossCues.some(c=>c.kind==='variant-pressure')?t('ui.variantPressureHelp'):'',view.phase==='combat'&&view.run.difficulty==='hellish'?t('ui.lavaHelp'):''].filter(Boolean).join(' · ');
  help.hidden = !helpText;
  if (help.textContent !== helpText) help.textContent = helpText;
  const accord = $('accord');
  accord.hidden = !view.accord;
  if (view.accord)
    accord.textContent =
      t('ui.accordBreak') +
      ' · ' +
      t('ui.accordInstruction', { count: view.accord.required, seconds: view.accord.channelTicks / 30 }) +
      ' ' +
      clock((view.accord.until - view.combatTick) / 30);
  const cl = data.classes.find((c) => c.id === p.classId)!;
  const swordHost=$('abilities').querySelector<HTMLElement>('[data-sword-state]');
  const rangerHost=$('abilities').querySelector<HTMLElement>('[data-ranger-state]');
  if(p.classId==='ranger'){
    const status=rangerHost??document.createElement('span');status.dataset.rangerState='';status.className='ability';
    const value=t('ui.rangerTraps',{count:number(p.kit.rangerTraps??0),capacity:number(p.kit.rangerTrapCapacity??2)})+' · '+t('ui.rangerSurvey',{count:number(p.kit.rangerSurveyCharges??0)});
    if(status.textContent!==value)status.textContent=value;if(!rangerHost)$('abilities').append(status);
  }else rangerHost?.remove();
  if(p.classId==='swordsman'){
    const status=swordHost??document.createElement('span');status.dataset.swordState='';status.className='ability';
    const value=[(p.kit.counterUntil??0)>view.combatTick?t('ui.swordCounter'):'',(p.kit.swordCuts??0)>0?t('ui.swordCuts',{count:number(p.kit.swordCuts??0)}):''].filter(Boolean).join(' · ');
    status.hidden=!value;if(status.textContent!==value)status.textContent=value;if(!swordHost)$('abilities').append(status);
  }else swordHost?.remove();
  const cadenceHost=$('abilities').querySelector<HTMLElement>('[data-bard-cadence]');
  if(p.classId==='bard'){
    const meter=cadenceHost??document.createElement('span');
    meter.dataset.bardCadence='';meter.className='ability bard-cadence';
    meter.textContent=t('ui.bardCadence',{count:number(p.kit.cadence??0)});
    if(!cadenceHost)$('abilities').append(meter);
  }else cadenceHost?.remove();
  const abilityList = $('abilities');
  const engineerQ=engineerQNameKey(p),engineerCharges=view.classCues.filter(c=>c.kind==='engineer-charge'&&c.owner===p.id&&c.state!=='spent'&&view.combatTick<c.until).length;
  const machineryActions=p.classId==='tank'?tankActions(p,view.combatTick):p.classId==='soldier'?soldierActions(p,view.combatTick):p.classId==='heavy'?heavyActions(p,view.combatTick):p.classId==='medic'?medicActions(p,view.combatTick):p.classId==='mage'?mageActions(p):p.classId==='assassin'?assassinActions(p):p.classId==='bard'?bardActions(p):p.classId==='swordsman'?swordsmanActions(p,view.combatTick):p.classId==='summoner'?summonerActions(p,view.combatTick):p.classId==='ranger'?rangerActions(p):p.classId==='alchemist'?alchemyActions(p):engineerActions(p,view.classCues,view.combatTick);
  const qLabel=t(machineryActions.qNameKey??(engineerQ?'skill.'+engineerQ+'.name':'ability.'+cl.abilities[0].id+'.name'))+(engineerQ==='engineer-traps-1'?' '+number(engineerCharges)+'/'+number(data.rules.engineerPathways.chargeCapacity):engineerQ==='engineer-builder-1'?' '+t('ui.engineer.builderGroups',{count:number(p.kit.builderGroups??0),capacity:number(p.skills.includes('engineer-builder-linked-1')?2:1)}):'');
  const redoubt=p.skills.includes('engineer-builder-redoubt-1'),ultimateLabel=t(redoubt?'skill.engineer-builder-redoubt-1.name':'ability.'+cl.ultimate.id+'.name');
  for(const slot of ['technique1','technique2','technique3']){const shown=machineryActions.extras.some(a=>a.key===slot),touch=document.querySelector<HTMLElement>('[data-action="'+slot+'"]');if(touch)touch.hidden=!shown;if(!shown)abilityList.querySelector('[data-ability="'+slot+'"]')?.remove();}
  const sprintTouch=document.querySelector<HTMLElement>('[data-action="sprint"]');if(sprintTouch)sprintTouch.hidden=!p.skills.includes('general-sprint');
  if(!p.skills.includes('general-sprint'))abilityList.querySelector('[data-ability="sprint"]')?.remove();
  for (const [key, label, at, name] of [
    ['dodge', t('ui.dodge')+(p.dodgeMaximum>1?' '+number(p.dodgeCharges)+'/'+number(p.dodgeMaximum):''), p.dodgeCharges>0?0:p.dodgeAt, ''],
    ...(p.skills.includes('general-sprint')?[["sprint",t('ui.sprint')+' '+number(Math.floor(p.sprintStamina))+'%'+(p.sprintExhausted?' · '+t('ui.sprintRest'):''),0,t('skill.general-sprint.description')] as const]:[]),
    ['q', qLabel, machineryActions.qAt, t(engineerQ?'skill.'+engineerQ+'.description':'ability.'+cl.abilities[0].id+'.name')],
    [
      'e',
      t('ability.' + cl.abilities[1].id + '.name') + (p.kit.stepCharges > 0 ? ' ×' + number(p.kit.stepCharges) : ''),
      p.kit.stepCharges > 0 ? 0 : p.eAt,
      t('ability.' + cl.abilities[1].id + '.name'),
    ],
    ['ultimate', ultimateLabel, p.ultimateAt, t(redoubt?'skill.engineer-builder-redoubt-1.description':'ability.' + cl.ultimate.id + '.name')],
    ...machineryActions.extras.map(a=>[a.key,(p.classId==='tank'?tankHudLabel(p,a.key,view.combatTick):p.classId==='soldier'?soldierHudLabel(p,a.key,view.combatTick):p.classId==='heavy'?heavyHudLabel(p,a.key,view.combatTick):p.classId==='medic'?medicHudLabel(p,a.key,view.combatTick):p.classId==='mage'?(a.key==='technique3'?mageFuseLabel(p,view.combatTick):a.key==='technique2'?mageWaymarkLabel(p,view.combatTick):mageBindingLabel(p,view.combatTick)):p.classId==='assassin'?(a.key==='technique3'?assassinWritLabel(p,view.combatTick):a.key==='technique2'?assassinSlipLabel(p,view.combatTick):assassinDuelLabel(p,view.combatTick)):p.classId==='bard'?(a.key==='technique3'?bardMisdirectionLabel(p,view.combatTick):a.key==='technique2'?bardLamentLabel(p,view.combatTick):bardHudLabel(p,view.combatTick)):p.classId==='swordsman'?swordsmanHudLabel(p,view.combatTick,a.key):p.classId==='summoner'?(a.key==='technique3'?summonerFormationLabel(p):a.key==='technique2'?summonerBondLabel(p):summonerCohortLabel(p,view.combatTick)):p.classId==='ranger'?(a.key==='technique3'?rangerFieldLabel(p):a.key==='technique2'?rangerTrackerLabel(p):rangerSightLabel(p)):p.classId==='alchemist'?(a.key==='technique3'?alchemyDressingLabel(p):a.key==='technique2'?alchemyReserveLabel(p):alchemyReactionLabel(p)):t('skill.'+a.id+'.name')),a.at,t('skill.'+a.id+'.description')] as const),
  ] as const) {
    let e = abilityList.querySelector<HTMLElement>('[data-ability="' + key + '"]');
    if (!e) {
      e = document.createElement('span');
      e.dataset.ability = key;
      abilityList.append(e);
    }
    const rangerBlocked=(key==='q'&&machineryActions.qBlocked)||!!machineryActions.extras.find(a=>a.key===key)?.blocked||(key!=='q'&&summonerBlocked(p,key))||rangerCommitBlocked(p,key,view.combatTick)||alchemyCommitBlocked(p,key,view.combatTick)||tankCommitBlocked(p,key)||(key==='q'&&!machineryActions.command&&p.skills.includes('engineer-traps-1')&&view.classCues.filter(c=>c.kind==='engineer-charge'&&c.owner===p.id&&c.state!=='spent'&&view.combatTick<c.until).length>=data.rules.engineerPathways.chargeCapacity);
    e.className = at <= view.combatTick && !(key==='sprint'&&p.sprintExhausted) && !rangerBlocked ? 'ability ready' : 'ability';
    e.title = name || label;
    const misdirection = key === 'technique3' ? p.kit.misdirecting : undefined;
    const localizedFeint = misdirection?.phase === 'feint' || (misdirection?.phase === 'waiting' && misdirection.feintAvailable);
    const localizedBond = key === 'technique2' && (p.kit.bond?.stage === 'linked' || p.kit.bond?.stage === 'returning');
    if (localizedFeint || localizedBond) e.lang = locale;
    else if ((engineerQ && key === 'q') || key === 'technique1' || key === 'technique2' || key === 'technique3') e.lang = 'en';
    else e.removeAttribute('lang');
    const touch = document.querySelector<HTMLElement>('.touch-buttons [data-action="' + key + '"]');
    if (touch && touch.textContent !== label) touch.textContent = label;
    if ((localizedFeint || localizedBond) && touch) touch.lang = locale;
    else touch?.removeAttribute('lang');
    const value =
      bindingLabel(inputOptions.bindings[key][0]) +
      ' · ' +
      label +
      ' ' +
      (at > view.combatTick ? clock((at - view.combatTick) / 30) : rangerBlocked ? '—' : '✓');
    if (e.textContent !== value) e.textContent = value;
  }
  for(const action of ['q','e','ultimate','dodge','reload','fire','technique1','technique2']){
    const button=document.querySelector<HTMLButtonElement>('.touch-buttons [data-action="'+action+'"]');
    if(!button)continue;
    const retinueLock = summonerBlocked(p,action);
    const wallLock = tankCommitBlocked(p,action);
    if (retinueLock || wallLock || button.dataset.retinueDisabled !== undefined || button.dataset.bulwarkDisabled !== undefined) {
      button.disabled = retinueLock || wallLock;
      if (retinueLock) button.dataset.retinueDisabled = '';
      else delete button.dataset.retinueDisabled;
      if (wallLock) button.dataset.bulwarkDisabled = '';
      else delete button.dataset.bulwarkDisabled;
    }
  }
  const touchInteract = app.querySelector<HTMLButtonElement>('.touch-buttons [data-action="interact"]');
  if (touchInteract) {
    const vigil = p.status === 'active' && view.phase === 'combat' && view.bossCues.some(cue =>
      cue.kind === 'service-abbess-refuge' && cue.role === 'vigil' && cue.until > view.combatTick);
    const sail = p.status === 'active' && view.phase === 'combat' && view.boss.id === 'last-breath-saint' &&
      view.bossCues.some(cue => cue.kind === 'raid-sail' && cue.owner === p.id && cue.state === 'rigged' &&
        cue.charge > 0 && cue.until > view.combatTick) &&
      view.bossCues.some(cue => cue.kind === 'raid-mask' && view.combatTick < cue.lastSend);
    const wedge = p.status === 'active' && view.phase === 'combat' && view.boss.id === 'last-knocker' &&
      view.bossCues.some(cue => cue.kind === 'endless-state' && cue.style === 'knock' &&
        !cue.wedge && view.combatTick < cue.lock);
    const page = p.status === 'active' && view.phase === 'combat' && view.boss.id === 'uncounted' &&
      view.bossCues.some(cue => cue.kind === 'endless-page' && writing(cue,view.combatTick));
    const label = t(vigil || sail || wedge || page ? 'ui.interact' : 'ui.revive');
    if (touchInteract.textContent !== label) touchInteract.textContent = label;
  }
  $('squad').textContent =
    t('ui.players') +
    ' ' +
    view.players.filter((p) => p.status === 'active').length +
    '/' +
    view.players.length;
  if (p.status === 'downed')
    $('status').textContent =
      t('ui.bleedout', {
        seconds: Math.max(0, Math.ceil((p.downUntil - view.combatTick) / 30)),
      }) +
      ' · ' +
      (view.run.difficulty==='hellish'?t('ui.reviveNobody'):
        selfReviveAllowed(view.run.difficulty,p.classId,view.players.length)&&p.selfRevives>0
          ?t(inputOptions.interactMode==='toggle'?'ui.selfReviveToggleHelp':'ui.selfReviveHelp',{
            binding:bindingLabel(inputOptions.bindings.interact[0])+' / '+profileText(locale,'pad')+' '+inputOptions.gamepad.interact,
            count:number(p.selfRevives)})
          :t(['hard','insane'].includes(view.run.difficulty)?'ui.waitMedicRevive':'ui.waitTeammateRevive'));
  else if (p.status === 'waiting') $('status').textContent = t('ui.lateJoin');
  else if (p.status === 'eliminated') $('status').textContent = t('ui.eliminated');
  else if (session.status === 'ui.errorSave') $('status').textContent = t('ui.errorSave');
  else if (!['ui.reconnecting', 'ui.errorNetwork'].includes(session.status))
    $('status').textContent = '';
  audio.setEncounterIntensity(view.objective?0:bossPatternPhase(view.boss.id,view.boss.variant,view.boss.phase), view.objective?'normal':view.boss.variant);
  const musicPhase = defeated ? 'bossDefeated' : view.phase;
  if (musicPhase !== lastPhase) {
    lastPhase = musicPhase;
    void audio.loop(!view.objective&&(view.phase === 'combat' || defeated), view.boss.id);
  }
  const key = JSON.stringify([
    view.phase,
    defeated,
    lobbyPanel,
    view.phase==='lobby'?view.players.map(p=>[p.id,p.name,p.classId,p.connected]):null,
    view.secretStatus,
    settings.branchingTree,
    inputOptions.bindings,
    inputOptions.gamepad,
    p.coins,
    p.sp,
    p.training,
    view.chapter,
    p.weapon,
    p.skills,
    p.upgrades,
    p.supplies,
    view.mutationCards,
    view.contractCards,
    view.owner,
    view.matchPaused,
    view.endedByHost,
    session.id,
    session.code,
    session.teamRecord,
  ]);
  if (uiKey !== key) {
    uiKey = key;
    renderOverlay(view, p);
  }
  const time = $('phase-time');
  if (time) time.textContent = clock((view.phaseEnds - view.tick) / 30);
  for (const e of document.querySelectorAll<HTMLElement>('[data-vote-count]')) {
    const i = Number(e.dataset.voteCount);
    e.textContent = number(
      Object.entries(view.votes).filter(
        ([id, v]) => v === i && view.players.some((p) => p.id === id && p.connected),
      ).length,
    );
  }
  for (const button of document.querySelectorAll<HTMLButtonElement>('[data-vote]')) {
    const selected = view.votes[session.id] === Number(button.dataset.vote);
    button.classList.toggle('voted', selected);
    button.setAttribute('aria-pressed', String(selected));
    const marker = button.querySelector<HTMLElement>('[data-your-vote]');
    if (marker) marker.hidden = !selected;
  }
  if (import.meta.env.DEV) {
    const panel = $('dev-metrics');
    if (panel && !panel.hidden && performance.now() - lastMetricsPaint > 500) {
      lastMetricsPaint = performance.now();
      $('dev-metrics-data').textContent = JSON.stringify(
        {
          phase: view.phase,
          tick: view.tick,
          players: view.players.length,
          ...scene.diagnostics(),
        },
        null,
        2,
      );
    }
  }
}
function clock(seconds: number) {
  const value = Math.max(0, Math.ceil(seconds));
  return number(Math.floor(value / 60)) + ':' + String(value % 60).padStart(2, '0');
}
let storyReaderBinding:(()=>void)|undefined;
function renderOverlay(view: View, p: PlayerView) {
  storyReaderBinding?.();storyReaderBinding=undefined;
  shopBinding?.dispose();
  shopBinding = undefined;
  const overlay = $('modal');
  overlay.hidden = view.phase === 'combat' || showingBossDefeat(view.boss, view.tick);
  if (overlay.hidden) { syncRoomChatPlacement(); return; }
  let body = '',
    title = '', actions = '';
  if(view.phase==='storyScene'){title=t('ui.storyAftermath');body=`<p>${text('ui.storyReadyHelp')}</p><button data-vote="1" class="primary" ${p.eligible||view.chapter?'':'disabled'}>${text('ui.ready')} <span data-vote-count="1">0</span></button>`;} else if (view.phase === 'mutationVote') {
    title = t('ui.mutationVote');
    body = voteMarkup(view);
  } else if (view.phase === 'contractVote') {
    title = t(view.run.mode==='story'?'ui.storyChoice':'ui.bossVote');
    body = voteMarkup(view);
  } else if (view.phase === 'lobby' || view.phase === 'shop') {
    title = t(view.phase === 'shop' ? 'ui.shop' : session?.online && lobbyPanel === 'room' ? 'ui.lobbyTitle' : 'ui.prepareEquipment');
    const navigation = view.phase==='lobby'&&session?.online ? `<nav class="lobby-navigation"><button id="lobby-room" aria-pressed="${lobbyPanel==='room'}">${text('ui.lobbyTitle')}</button><button id="lobby-equipment" aria-pressed="${lobbyPanel==='equipment'}">${text('ui.prepareEquipment')}</button></nav>` : '';
    body = navigation + (view.phase==='lobby'&&session?.online&&lobbyPanel==='room'
      ? waitingRoomMarkup(view,session.id,session.code,t,number,assets.portraits,session.hasPassword,session.hostPassword) : shop(p));
    if (view.phase === 'lobby') actions = `<button id="start" class="primary" ${view.owner !== session!.id ? 'disabled' : ''}>${text('ui.start')}</button><button id="return-menu">${text('ui.leaveRoom')}</button>`;
    if(view.chapter&&view.phase==='shop')actions=`<button data-vote="1" class="primary" ${view.chapter.completedNodes.length===1&&!p.training?.learned.length?'disabled':''}>${text('ui.ready')} <span data-vote-count="1">0</span></button>`;
  } else if (view.phase === 'secretOffer') {
    title = extensionText(locale, 'offerTitle');
    body = `<p>${esc(extensionText(locale, 'offerBody'))}</p><div class="actions"><button data-vote="1" class="primary">${esc(extensionText(locale, 'enter'))} <span data-vote-count="1">0</span></button><button data-vote="0">${esc(extensionText(locale, 'decline'))}</button></div>`;
  } else if (view.phase === 'loading') {
    title = t('ui.deploying');
    body = `<p>${text('ui.tutorialTeam')}</p>`;
  } else {
    title = expeditionText(locale, view.phase === 'victory' ? 'resultComplete' : 'resultEnded');
    body = skirmishResults(view) + (view.endedByHost ? `<p class="result-reason">${text('ui.matchEndedByHost')}</p>` : '') + (view.chapter?chapterResultMarkup(view,p):runResultsMarkup(view, p, {
      language: locale, mode: t('mode.' + view.run.mode + '.name'), difficulty: t('difficulty.' + view.run.difficulty),
      className: t('class.' + p.classId + '.name'), number, clock,
    })) + `${view.campaignBank && ['cleared', 'failed'].includes(view.secretStatus) ? '<p>' + esc(extensionText(locale, view.secretStatus === 'cleared' ? 'cleared' : 'failed')) + '</p>' : ''}${session?.status === 'ui.errorSave' ? `<p role="alert">${text('ui.errorSave')}</p>` : ''}${(view.run.testingModified||view.run.customized) ? '' : `<p>${text(session?.online ? 'ui.practiceNotice' : 'ui.offlineNotice')}</p>`}<button id="return-menu" class="primary">${text('ui.mainMenu')}</button>`;
  }
  const previous =
    document.activeElement instanceof HTMLElement && overlay.contains(document.activeElement)
      ? document.activeElement
      : null;
  if (['victory','defeat'].includes(view.phase)) body += teamResultMarkup(session?.teamRecord)
    + (session?.teamRecord?.status === 'saved' ? `<button id="view-team-record">${text('ui.teamRecords')}</button>` : '');
  if (view.run.mode === 'endless' && view.encounter > 0 && ['mutationVote','contractVote','shop','loading'].includes(view.phase))
    body += `<details class="end-run"><summary>${text('ui.endRun')}</summary><p>${text('ui.endRunHelp')}</p><button id="end-run" ${session?.online && view.owner !== session.id ? 'disabled' : ''}>${text('ui.endRun')}</button></details>`;
  const sameStory = overlay.dataset.phase === view.phase;
  const storyOpen = sameStory ? overlay.querySelector<HTMLDetailsElement>('[data-story-report]')?.open === true : ['storyScene','mutationVote','contractVote','secretOffer','victory','defeat'].includes(view.phase);
  body = storyReportMarkup(view,storyOpen) + body;
  const focusedId = previous?.id;
  const focusedItem = previous?.dataset.inspect;
  const oldScroll=overlay.querySelector('.skill-scroll');
  const contentScroll = overlay.querySelector('.phase-content')?.scrollTop ?? 0;
  const scroll = oldScroll?.scrollTop ?? 0, scrollLeft=oldScroll?.scrollLeft ?? 0;
  const samePhase = overlay.dataset.phase === view.phase;
  overlay.dataset.phase = view.phase;
  roomChatUI?.place();
  roomInviteUI?.place();
  overlay.innerHTML = `<div class="dialog-layout" role="dialog" aria-modal="true" aria-labelledby="phase-heading"><section class="dialog ${view.phase === 'lobby' || view.phase === 'shop' ? 'wide' : ''}"><div class="section-heading"><h2 id="phase-heading" tabindex="-1">${esc(title)}</h2>${view.chapter&&view.phase!=='loading'?'':phaseCountdownMarkup(view.phase, locale)}</div><div id="phase-room-invite-slot" class="menu-room-invite-slot"></div><div class="phase-content">${body}</div>${actions ? `<footer class="actions phase-actions">${actions}</footer>` : ''}</section><div id="phase-chat-slot" class="dialog-chat-slot"></div></div>`;
  storyReaderBinding=bindStoryReaders(overlay);
  syncRoomChatPlacement();
  const phaseContent = overlay.querySelector<HTMLElement>('.phase-content');
  if (phaseContent) phaseContent.inert = view.matchPaused === true;
  if (['lobby', 'shop'].includes(view.phase))
    shopBinding = bindShop(overlay, p, (request) => session?.purchase(request), supplyBindings(), settings.branchingTree,view.run.difficulty,view.chapter?.stage,view.run.mode!=='story',inputOptions);
  overlay.querySelectorAll<HTMLButtonElement>('[data-vote]').forEach(
    (button) =>
      (button.onclick = () => {
        session?.vote(Number(button.dataset.vote));
        void audio.sound('ui-confirm');
      }),
  );
  if(view.phase==='lobby'&&session?.online){
    bindRoomCode(overlay,session.code,t);
    bindPasswordVisibility(overlay,t);
    for(const [id,panel] of [['lobby-room','room'],['lobby-equipment','equipment']] as const){
      const button=$(id);if(button)button.onclick=()=>{lobbyPanel=panel;uiKey='';if(session?.view)update(session.view);};
    }
  }
  const start = $('start');
  const endRun = $('end-run'); if (endRun) endRun.onclick = () => session?.endRun();
  const records = $('view-team-record'); if (records) records.onclick = () => void leave(true);
  if (start) start.onclick = () => session?.start();
  const back = $('return-menu');
  if (back) back.onclick = () => void leave();
  if (samePhase) {
    const content = overlay.querySelector('.phase-content'); if (content) content.scrollTop = contentScroll;
    const scroller = overlay.querySelector('.skill-scroll');
    if (scroller) {scroller.scrollTop = scroll;scroller.scrollLeft=scrollLeft;}
  }
  if (!view.matchPaused && !storyReaderOpen() && !(bossGuide.blocksInput(paused)||roomChatUI?.blocksInput===true||roomInviteUI?.open===true)) {
    const target = focusedId
      ? overlay.querySelector<HTMLElement>('#' + CSS.escape(focusedId))
      : focusedItem
        ? overlay.querySelector<HTMLElement>('[data-inspect="' + CSS.escape(focusedItem) + '"]')
        : null;
    if (target && !(target instanceof HTMLButtonElement && target.disabled))
      target.focus({ preventScroll: true });
    else if (previous || !samePhase)
      overlay.querySelector<HTMLElement>('#phase-heading')!.focus({ preventScroll: true });
  }
}
const supplyBindings = () =>
  [1, 2, 3].map((n) => bindingLabel(inputOptions.bindings[('supply' + n) as 'supply1'][0]));
function shop(p: PlayerView) {
  return '<div class="loadout-editor">' + shopMarkup(p, supplyBindings(), settings.branchingTree,session?.view?.run.difficulty??'normal',session?.view?.chapter?.stage,session?.view?.run.mode!=='story',inputOptions) + '</div>';
}
async function leave(showTeamRecord = false) {
  storyReaderBinding?.();storyReaderBinding=undefined;
  const active = session;
  const serial = ++launchSerial;
  const record = session?.teamRecord?.status === 'saved' ? session.teamRecord.record : null;
  const initialRecords = showTeamRecord && record && session
    ? { endpoint: session.endpoint, mode: record.mode, difficulty: record.difficulty, sizeBand: record.sizeBand, runId: record.runId } : undefined;
  controls?.clear();
  await active?.close().catch(() => {});
  if (serial !== launchSerial || session !== active) return;
  destroy();
  await menu(initialRecords);
  audio.stop();
}
function destroy() {
  shopBinding?.dispose();shopBinding=undefined;
  settingsCleanup?.();settingsCleanup=undefined;
  launchSerial++; busy = false;
  vitalsSizeObserver?.disconnect();vitalsSizeObserver=undefined;
  app.style.removeProperty('--combat-chat-bottom');
  roomChatUI?.destroy();roomChatUI=undefined;
  roomInviteUI?.destroy();roomInviteUI=undefined;
  hostMatchUI?.destroy();hostMatchUI=undefined;
  if (timer) clearInterval(timer);
  timer = undefined;
  retinueUI?.dispose();retinueUI=undefined;
  alchemyUI?.dispose();alchemyUI=undefined;
  controls?.destroy();
  game?.destroy(true);
  game = undefined;
  scene = undefined;
  controls = undefined;
  session = undefined;
  ratingCache.clear();
}
window.addEventListener('keydown', (e) => {
  if ($('loading-expedition')) {
    if (e.code === 'Escape' && session) { e.preventDefault(); void leave(); }
    else if (e.code === 'Tab') { e.preventDefault(); $('cancel-loading').focus(); }
    return;
  }
  if (session && roomChatUI?.handleShortcut(e)) return;
  if (import.meta.env.DEV && e.code === 'F8' && scene) {
    e.preventDefault();
    const panel = $('dev-metrics');
    if (panel) {
      panel.hidden = !panel.hidden;
      if (!panel.hidden) scene.frameMeter.reset();
    }
    return;
  }
  if(bossGuide.open&&e.code==='Tab'){
    const items=Array.from($('boss-guide').querySelectorAll<HTMLElement>('button,[tabindex="0"]'));
    const index=items.indexOf(document.activeElement as HTMLElement);
    if(e.shiftKey&&(index<=0)){e.preventDefault();items.at(-1)?.focus();}
    else if(!e.shiftKey&&(index<0||index===items.length-1)){e.preventDefault();items[0]?.focus();}
  }
  if(e.code==='Escape'&&session){e.preventDefault();if(roomInviteUI?.open)roomInviteUI.close();else if(bossGuide.open)setBossGuide(false);else togglePause();}
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden && session && !session.online && !paused && !$('loading-expedition')) togglePause();
});
let startupLanguageError = false;
try { await setLanguage(initialLanguage(),undefined,!firstVisitLanguage); }
catch { startupLanguageError = true; await setLanguage('en',undefined,!firstVisitLanguage); }
const startupProfileError = profileError;
await menu();
if (startupLanguageError && !startupProfileError) notice(t('ui.errorLanguage'));
