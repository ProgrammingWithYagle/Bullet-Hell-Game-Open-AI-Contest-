import assert from 'node:assert/strict';
import test from 'node:test';
import { bellSoundSpecs } from '../src/client/bell-sound.ts';
import { signatureHelp } from '../src/client/extension-ui.ts';
import { taxerFrame } from '../src/client/memory-taxer-presentation.ts';
import { taxerGuide, taxerHint } from '../src/client/memory-taxer-text.ts';
import { clearCaliperFloor } from '../src/shared/anatomist-floor.ts';
import { runtimeArena } from '../src/shared/arena-layouts.ts';
import type { SignatureContext } from '../src/shared/boss-director.ts';
import { Game, data } from '../src/shared/game.ts';
import { distance, type Rect } from '../src/shared/geometry.ts';
import { taxerBodyFloor, taxerPlayerRadius, taxerPrintFloor, taxerStripContact } from '../src/shared/memory-taxer-floor.ts';
import { isTaxerPrint, MemoryTaxer, taxerRules, type TaxerCue } from '../src/shared/memory-taxer.ts';
import { HZ, idleInput, type BossVariant, type Vec } from '../src/shared/protocol.ts';
import { viewOf } from '../src/shared/view.ts';

const bossId = 'memory-taxer' as const;
const ticks = (value: number) => Math.ceil(value * HZ);
type Print = Extract<TaxerCue, { portraits: unknown }>;
type Actor = SignatureContext['targets'][number] & { connected?: boolean; status?: string };
const point = ({ x,y }: Vec): Vec => ({x,y});
const actor = (id: string, { x,y }: Vec, connected = true): Actor =>
  ({ id, x, y, oldX:x, oldY:y, connected, status:'active' });
function move(player: Actor, p: Vec) { Object.assign(player, point(p), {oldX:p.x,oldY:p.y}); }
function portrait(cue: Print) { return cue.portraits.find(page => page.page === cue.requested)!; }

function fixture(variant: BossVariant = 'normal', phase = 0, obstacles: Rect[] = []) {
  const taxer = new MemoryTaxer(), first = actor('one',{x:815,y:610});
  let serial=1;
  const damage: { id:string; amount:number; tick:number }[] = [], sounds: { id:string; tick:number }[] = [];
  const c: SignatureContext = { bossId, tick:0, boss:{x:770,y:334}, radius:58, targets:[first],
    bounds:{ x:0,y:0,width:1600,height:1000 }, obstacles, phase, variant, brutal:variant !== 'normal', damageScale:1,
    id:() => serial++, damage:(id,amount) => damage.push({id,amount,tick:c.tick}),
    cueSound:id => sounds.push({id,tick:c.tick}), spawnRat:() => {} };
  const walk = () => taxer.cues(c.tick).find(cue => cue.style === 'walk');
  const cues = () => taxer.cues(c.tick);
  const until = (n: number) => { while(c.tick<n) { c.tick++; taxer.step(c); } };
  const awaitCue = <T extends TaxerCue>(matches: (cue: TaxerCue) => cue is T) => {
    const limit = c.tick + ticks(10);
    let cue = cues().find(matches);
    while (!cue && c.tick < limit) { until(c.tick + 1); cue = cues().find(matches); }
    assert(cue, 'Expected encounter cue');
    return cue;
  };
  return { taxer,c,first,walk,cues,until,awaitCue,damage,sounds };
}

test('Taxer walks on legal floor and locks exactly three numbered portraits across the read and answer', () => {
  const f = fixture();
  f.taxer.cast(f.c,f.first);
  const walk = f.walk();
  assert(walk);
  assert.deepEqual(walk.from,point(f.c.boss));
  for(let tick=1;tick<=walk.until;tick++){
    const from=point(f.c.boss);
    f.until(tick);
    assert(taxerBodyFloor(f.c,from,f.c.boss));
    assert(distance(from,f.c.boss)<=taxerRules.stepSpeed/HZ + .01);
  }
  assert.deepEqual(point(f.c.boss),walk.to);
  const print=f.awaitCue(isTaxerPrint);
  assert.deepEqual(print.order,[0,1,2]);
  assert.deepEqual(print.portraits.map(p=>p.page),print.order);
  assert.equal(print.at-print.readAt,ticks(taxerRules.entryAnswer));
  const expected={ ...print };
  f.until(print.readAt);
  assert.deepEqual(f.cues().find(isTaxerPrint),expected);
  assert.equal(f.sounds.filter(row=>row.id==='taxer-request')[0].tick,print.readAt);
  assert.equal(taxerFrame([print],print.readAt,false),2);
  assert.equal(taxerFrame([print],print.at-2,false),3);
  assert.equal(taxerFrame([print],print.at,false),4);
  assert.equal(taxerFrame([print],print.at,true),0);
  assert.equal(f.damage.length,0);
});

test('The ink hits the swept strip once and leaves the shown exit and full matching portrait unharmed', () => {
  const f=fixture();
  const bystander=actor('far',{x:90,y:90});
  f.c.targets.push(bystander);
  f.taxer.cast(f.c,f.first);
  const cue=f.awaitCue(isTaxerPrint);
  const wrong=cue.portraits.find(page=>page.page!==cue.requested)!;
  const refuge=portrait(cue);
  assert(taxerStripContact(wrong,wrong,cue));
  assert(!taxerStripContact(refuge,refuge,cue,refuge.radius));
  assert(!taxerStripContact(cue.exit,cue.exit,cue));
  move(f.first,wrong);
  f.c.targets.push(actor('answer',refuge),actor('exit',cue.exit),{
    ...actor('crosses',wrong),oldX:cue.exit.x,oldY:cue.exit.y,
  });
  f.until(cue.at-1);
  assert.equal(f.damage.length,0);
  f.until(cue.until-1);
  assert.deepEqual(f.damage.map(row=>[row.id,row.amount,row.tick]),
    [['one',taxerRules.entryDamage,cue.at],['crosses',taxerRules.entryDamage,cue.at]]);
  const open=f.cues().find(row=>row.style==='opening');
  assert(open);
  assert.equal(open.at,cue.at);
  assert.equal(f.taxer.multiplier(open.until-1),taxerRules.openingMultiplier);
  assert.equal(f.taxer.multiplier(open.until),1);
});

test('A disconnected player, downed player, retinue and clipped body cannot claim a frame', () => {
  const f=fixture();
  f.taxer.cast(f.c,f.first);
  const cue=f.awaitCue(isTaxerPrint), p=portrait(cue);
  move(f.first,{x:p.x+p.radius-taxerPlayerRadius+.2,y:p.y});
  f.c.targets.push(actor('gone',p,false),{...actor('down',p),status:'downed'} as Actor,
    actor('retinue:4',p),actor('decoy:one',p));
  f.until(cue.at);
  assert.equal(f.taxer.multiplier(cue.at),1);
  assert(!f.cues().some(cue=>cue.style==='opening'));
});

test('A late Crazed cycle keeps three requests through a phase change and has an independent Blank Frame', () => {
  const f=fixture('crazed',2);
  f.c.targets.push(actor('peer',{x:880,y:640}));
  f.taxer.cast(f.c,f.first);
  const requested = new Set();
  const angles: number[] = [];
  for (const [index,style] of (['entry','turn','recount'] as const).entries()) {
    const cue=f.awaitCue((q):q is Print=>q.style===style);
    requested.add(cue.requested);
    angles.push(Math.atan2(cue.to.y-cue.from.y,cue.to.x-cue.from.x));
    move(f.first,portrait(cue));
    f.until(cue.at-1);
    f.c.phase=3;
    f.until(cue.at);
    const open=f.cues().find(row=>row.style==='opening');
    assert(open);
    assert.equal(open.count,index+1);
    assert.equal(open.multiplier,[taxerRules.openingMultiplier,taxerRules.linkedMultiplier,taxerRules.completeMultiplier][index]);
  }
  assert.equal(requested.size,3);
  assert(Math.abs(Math.sin(angles[1]-angles[0]))>.5 && Math.abs(Math.sin(angles[2]-angles[1]))>.5);
  const blank=f.awaitCue((q):q is Extract<TaxerCue,{style:'blank'}>=>q.style==='blank');
  assert(f.taxer.multiplier(blank.at)>1);
  move(f.first,blank.exit);
  move(f.c.targets[1],blank);
  const before=f.damage.length;
  f.until(blank.until-1);
  assert.deepEqual(f.damage.slice(before),[{id:'peer',amount:taxerRules.blankDamage+2*taxerRules.phaseDamage,tick:blank.at}]);
  assert.equal(f.sounds.filter(row=>row.id==='taxer-blank').length,1);
});

test('Early cycles rotate the requested ordinal and Brutal has a crosswise follow-up from a different target', () => {
  const f=fixture('brutal');
  const peer=actor('peer',{x:1050,y:730});
  f.c.targets.push(peer);
  const different = new Set<number>();
  for(let cycle=0;cycle<3;cycle++) {
    f.until(f.taxer.nextSignatureAt);
    f.taxer.cast(f.c,f.first);
    const entry=f.awaitCue((q):q is Print=>q.style==='entry');
    const recount=f.awaitCue((q):q is Print=>q.style==='recount');
    different.add(entry.order.indexOf(entry.requested));
    assert.notEqual(entry.requested,recount.requested);
    assert(recount.markedAt>entry.until);
    assert(taxerStripContact(peer,peer,recount));
    while (f.taxer.busy) f.until(f.c.tick+1);
    assert(!f.sounds.some(row=>row.id==='taxer-blank'));
  }
  assert.equal(different.size,3);
});

test('Portraits and separate exits fit fixed arenas with intact or assisted cover', () => {
  for (const {id} of data.arenas) for (const {id:difficulty} of data.difficulties) {
    const arena=runtimeArena(id,difficulty);
    const world={ bounds:arena.bounds, obstacles:arena.obstacles, hazardCircles:arena.lavaPits };
    const start=arena.playerSpawn;
    const floor=taxerPrintFloor(world,start,1.3,3,-1);
    assert(floor,id+'/'+difficulty);
    assert(clearCaliperFloor(world,floor.from,floor.to,floor.width/2));
    for (const p of [...floor.decoys,floor.refuge]) assert(clearCaliperFloor(world,p,p,p.radius));
    for (const p of [floor.refuge,floor.exit]) assert(clearCaliperFloor(world,start,p,taxerPlayerRadius-.03));
    assert(floor.decoys.every(p=>taxerStripContact(p,p,floor)));
    for (const p of [floor.refuge,floor.exit]) assert(!taxerStripContact(p,p,floor));
    assert(distance(floor.refuge,floor.exit)>floor.refuge.radius+taxerPlayerRadius);
  }
});

test('The full symbol and number readout stays visible through the combat warning in all fifteen languages', () => {
  const f=fixture();
  f.taxer.cast(f.c,f.first);
  const cue=f.awaitCue(isTaxerPrint);
  const game=new Game({ mode:'raid', openingBossId:bossId,maxPlayers:1 });
  game.addPlayer('reader','Reader','soldier');
  assert(game.start());
  const view=viewOf(game,'reader');
  for (const {id:locale} of data.locales) {
    view.bossCues=[cue];
    view.combatTick=cue.readAt-1;
    const before=signatureHelp(view,locale);
    view.combatTick=cue.readAt;
    const after=signatureHelp(view,locale);
    assert.notEqual(before,after);
    const format=new Intl.NumberFormat(locale);
    const order=cue.order.map(p=>['○','□','△'][p]+' '+format.format(p+1)).join(' → ');
    for (const text of [before,after]) assert(text.includes(order) && !text.includes('{'));
    assert(!taxerGuide(locale).includes('{') && taxerGuide(locale).length>40);
    assert.equal(after,taxerHint(locale,view.combatTick,view.bossCues));
  }
  const own=Object.entries(bellSoundSpecs).filter(([name])=>name.startsWith('taxer-')).map(([,value])=>value.frequency);
  assert.equal(new Set(own).size,5);
  for(const frequency of own) assert.equal(Object.values(bellSoundSpecs).filter(spec=>spec.frequency===frequency).length,1);
});

test('Actual movement input claims the frame in Raid without an interaction command or a global pulse', () => {
  const game=new Game({ mode:'raid', difficulty:'normal', arenaSelection:'fixed', openingArenaId:'gatehouse', maxPlayers:1,
    freePlay:{openingBossId:bossId,variant:'normal'}, seed:111 });
  const player=game.addPlayer('solo','Reader','soldier');
  assert(game.start());
  const initial=player.health;
  let claimed=false, printed=false;
  for(let sequence=1;sequence<=ticks(14);sequence++) {
    const v=viewOf(game,'solo');
    const cue=v.bossCues.filter((q):q is TaxerCue=>q.kind==='endless-taxer').find(isTaxerPrint);
    const target=cue && v.combatTick>=cue.readAt && v.combatTick<cue.at ? portrait(cue) : player;
    const delta=distance(player,target), scale=Math.max(5.5,delta);
    assert(game.submitInput('solo',{...idleInput(),sequence,clientTick:v.combatTick,moveX:(target.x-player.x)/scale,moveY:(target.y-player.y)/scale}));
    game.step();
    printed ||= !!cue;
    claimed ||= game.bossCues().some(q=>q.kind==='endless-taxer'&&q.style==='opening');
    if(claimed)break;
  }
  assert(printed && claimed);
  assert.equal(player.health,initial);
  assert(game.director.endless.taxer.multiplier(game.combatTick)>1);
  assert.equal(game.warnings.length,0);
});


test('A survivor can earn team damage on an ordinary shot while a peer is outside the ink strip', () => {
  const encounter = (match: boolean) => {
    const game = new Game({mode:'raid', difficulty:'normal', arenaSelection:'fixed', openingArenaId:'gatehouse', maxPlayers:2,
      freePlay:{openingBossId:bossId,variant:'normal'}, seed:111});
    const lead = game.addPlayer('one','Reader','soldier'), peer = game.addPlayer('two','Shot','soldier');
    assert(game.start());
    const floor = { bounds:game.arena.bounds, obstacles:game.arena.obstacles, hazardCircles:game.arena.lavaPits };
    let sequence = 0;
    const advance = (goal: Vec, fire = false) => {
      sequence++;
      const span = Math.max(distance(lead,goal),5);
      const aim = Math.atan2(game.boss.y-peer.y,game.boss.x-peer.x);
      assert(game.submitInput(lead.id,{...idleInput(),sequence,clientTick:game.combatTick,moveX:(goal.x-lead.x)/span,moveY:(goal.y-lead.y)/span}));
      assert(game.submitInput(peer.id,{...idleInput(),sequence,clientTick:game.combatTick,aim,fire}));
      game.step();
      const events = game.drainEvents();
      return events.flatMap(event=>event.type==='shots' ? event.shots : []);
    };
    let print: Print | undefined;
    for (let i=0;i<ticks(14);i++){
      print=game.bossCues().filter((q):q is TaxerCue=>q.kind==='endless-taxer').find(isTaxerPrint);
      if (print) break;
      advance(lead);
    }
    assert(print);
    const requested=portrait(print);
    const goal=match?requested:print.exit;
    while (game.combatTick<print.at) advance(game.combatTick>=print.readAt?goal:lead);
    assert(distance(lead,goal)+taxerPlayerRadius<=(match?requested.radius:16));
    const opening=game.bossCues().find(q=>q.kind==='endless-taxer'&&q.style==='opening');
    assert.equal(Boolean(opening),match);
    assert(clearCaliperFloor(floor,peer,game.boss,2));
    assert(distance(peer,game.boss)<450);
    const hp=game.boss.health;
    const shots=advance(lead,true);
    assert(shots.some(shot=>shot.owner===peer.id));
    // The peer fires once. No player moves or fires again before this shot can resolve.
    for(let i=0;i<26&&game.boss.health===hp;i++) advance(lead);
    assert(game.boss.health<hp);
    if (opening) assert(game.combatTick<opening.until);
    return hp-game.boss.health;
  };
  const escaped=encounter(false);
  const matched=encounter(true);
  assert(Math.abs(matched-escaped*taxerRules.openingMultiplier)<1e-8,
    'Expected the ordinary shot to increase from '+escaped+' to '+escaped*taxerRules.openingMultiplier+', received '+matched);
});

test('A body tangent to the portrait is safe but only a strict inset earns the team bonus', () => {
  for (const inset of [0, .01]) {
    const f = fixture();
    f.taxer.cast(f.c, f.first);
    const cue = f.awaitCue(isTaxerPrint), p = portrait(cue);
    move(f.first, { x: p.x + p.radius - taxerPlayerRadius - inset, y: p.y });
    f.until(cue.at);
    assert.equal(f.damage.length, 0);
    assert.equal(f.taxer.multiplier(cue.at), inset ? taxerRules.openingMultiplier : 1);
  }
});

test('Interrupting a press clears the pending hit, and a fresh encounter forgets the chain and order', () => {
  const f = fixture('crazed', 2);
  f.taxer.cast(f.c, f.first);
  const initial = f.awaitCue(isTaxerPrint);
  f.until(initial.at - 1);
  f.taxer.reset(false);
  f.until(initial.until + ticks(5));
  assert.deepEqual(f.cues(), []);
  assert.deepEqual(f.damage, []);
  assert.equal(f.taxer.busy, false);
  f.taxer.cast(f.c, f.first);
  const second = f.awaitCue(isTaxerPrint);
  assert.notDeepEqual(second.order, initial.order);
  move(f.first, portrait(second));
  f.until(second.at);
  assert.equal(f.taxer.multiplier(f.c.tick), taxerRules.openingMultiplier);
  f.taxer.reset(true);
  assert.equal(f.taxer.multiplier(f.c.tick), 1);
  assert.deepEqual(f.cues(), []);
  assert.equal(f.taxer.nextSignatureAt, 0);
  f.taxer.cast(f.c, f.first);
  const retried = f.awaitCue(isTaxerPrint);
  assert.deepEqual(retried.order, initial.order);
  assert.equal(retried.requested, initial.requested);
  move(f.first, portrait(retried));
  f.until(retried.at);
  assert.equal(f.taxer.multiplier(f.c.tick), taxerRules.openingMultiplier);
});
