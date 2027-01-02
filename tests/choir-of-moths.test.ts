import assert from 'node:assert/strict';
import test from 'node:test';
import { bellSoundSpecs } from '../src/client/bell-sound.ts';
import { signatureHelp } from '../src/client/extension-ui.ts';
import { drawMothCue, mothFrame } from '../src/client/moth-presentation.ts';
import { mothGuide, mothHint } from '../src/client/moth-text.ts';
import { clearCaliperFloor } from '../src/shared/anatomist-floor.ts';
import { runtimeArena } from '../src/shared/arena-layouts.ts';
import type { SignatureContext } from '../src/shared/boss-director.ts';
import { Game, data } from '../src/shared/game.ts';
import { distance, segmentCircle, type Rect } from '../src/shared/geometry.ts';
import { flyway, flockAt, mothBody, ribbonPoint, spot, wingPoint, walker, wingContact } from '../src/shared/moth-flight.ts';
import { ChoirOfMoths, isMothPass, mothRules, type MothCue, type MothPass } from '../src/shared/choir-of-moths.ts';
import { HZ, idleInput, type BossVariant, type Vec } from '../src/shared/protocol.ts';
import { viewOf } from '../src/shared/view.ts';

const bossId = 'choir-of-moths' as const;
const ticks = (value: number) => Math.ceil(value * HZ);
type Actor = SignatureContext['targets'][number] & { connected?: boolean; status?: string };
const point = ({ x,y }: Vec): Vec => ({x,y});
const actor = (id: string, { x,y }: Vec, connected = true): Actor =>
  ({ id, x, y, oldX:x, oldY:y, connected, status:'active' });
function move(player: Actor, p: Vec) { Object.assign(player, point(p), {oldX:p.x,oldY:p.y}); }
function fixture(variant: BossVariant = 'normal', phase = 0, obstacles: Rect[] = []) {
  const moths = new ChoirOfMoths(), first = actor('one',{x:815,y:610});
  let serial=1;
  const damage: { id:string; amount:number; tick:number }[] = [], sounds: { id:string; tick:number }[] = [];
  const c: SignatureContext = { bossId, tick:0, boss:{x:770,y:334}, radius:58, targets:[first],
    bounds:{ x:0,y:0,width:1600,height:1000 }, obstacles, phase, variant, brutal:variant !== 'normal', damageScale:1,
    id:() => serial++, damage:(id,amount) => damage.push({id,amount,tick:c.tick}),
    cueSound:id => sounds.push({id,tick:c.tick}), spawnRat:() => {} };
  const walk = () => moths.cues(c.tick).find(cue => cue.style === 'glide');
  const cues = () => moths.cues(c.tick);
  const until = (n: number) => { while(c.tick<n) { c.tick++; moths.step(c); } };
  const awaitCue = <T extends MothCue>(matches: (cue: MothCue) => cue is T) => {
    const limit = c.tick + ticks(10);
    let cue = cues().find(matches);
    while (!cue && c.tick < limit) { until(c.tick + 1); cue = cues().find(matches); }
    assert(cue, 'Expected encounter cue');
    return cue;
  };
  return { moths,c,first,walk,cues,until,awaitCue,damage,sounds };
}

function cross(f: ReturnType<typeof fixture>, cue: MothPass, p = f.first, from: 1 | -1 = -1) {
  move(p, wingPoint(cue, 0, from * 40));
  f.until(cue.opens);
  for (let i = 1; i <= 16; i++) {
    const to = wingPoint(cue, 0, from * (40 - i * 5));
    Object.assign(p, { oldX: p.x, oldY: p.y }, to);
    f.until(f.c.tick + 1);
  }
  move(p, p);
}

test('The arc, cast time and gliding path stay locked, with one swept hit per actor and flight', () => {
  const f = fixture();
  Object.assign(f.first, { privateNote: 'hidden' });
  f.moths.cast(f.c, f.first);
  const cue = f.awaitCue(isMothPass), walk = f.walk();
  assert(walk && cue.at - f.c.tick === ticks(1.5));
  assert(!JSON.stringify(f.cues()).includes('hidden'));
  const saved = structuredClone(cue);
  cue.center.x = -200;
  f.c.phase = 3;
  f.until(saved.at - 1);
  assert.deepEqual(f.awaitCue(isMothPass), saved);
  assert.equal(f.damage.length, 0);
  f.until(saved.until);
  assert.deepEqual(spot(f.c.boss), walk.to);
  assert.equal(f.damage.length, 1);
  assert.equal(f.damage[0].amount, mothRules.damage);
  assert(f.damage[0].tick >= saved.at && f.damage[0].tick < saved.opens);
  assert(wingContact({ x: 0, y: -50 }, { x: 0, y: 50 }, { x: 30, y: 0, old: { x: -30, y: 0 } }));
  assert.deepEqual(f.sounds.map(s => s.id), ['moths-inhale', 'moths-flight', 'moths-part']);
});

test('Standing on a perch, crossing before the opening and using separate teammates never earn a chorus', () => {
  for (const which of ['idle', 'early', 'split', 'outside', 'after', 'disconnect', 'decoy', 'retinue', 'hit']) {
    const f = fixture();
    f.moths.cast(f.c, f.first);
    const cue = f.awaitCue(isMothPass), peer = actor('peer', cue.right);
    f.c.targets.push(peer);
    if (which !== 'hit') move(f.first, cue.left);
    f.until(cue.opens - 1);
    if (which === 'early') move(f.first, cue.right);
    if (which === 'decoy' || which === 'retinue') f.first.id = which + ':one';
    if (which === 'hit') {
      assert(f.damage.length);
      move(f.first, cue.left);
    }
    f.until(cue.opens);
    if (which === 'disconnect') f.first.connected = false;
    for (let i = 1; i <= 16; i++) {
      if (which === 'split' && i === 8) f.c.targets = [peer];
      if (!['early','idle','after'].includes(which)) {
        Object.assign(f.first, {oldX:f.first.x,oldY:f.first.y}, wingPoint(cue, which === 'outside' ? 25 : 0, i*5-40));
      }
      f.until(f.c.tick+1);
    }
    f.until(cue.closes);
    if (which === 'after') move(f.first, cue.right);
    f.until(cue.until);
    assert.equal(f.sounds.filter(s => s.id === 'moths-chorus').length, 0, which);
  }
});

test('A clean crossing in either direction earns exactly one time-limited team chorus', () => {
  for (const from of [-1, 1] as const) {
    const f = fixture();
    f.moths.cast(f.c, f.first);
    const cue = f.awaitCue(isMothPass);
    cross(f, cue, f.first, from);
    const earned = f.cues().find(q => q.style === 'chorus');
    assert(earned && earned.count === 1 && earned.at >= cue.opens && earned.at < cue.closes);
    assert.equal(earned.until - earned.at, ticks(mothRules.openingSeconds));
    assert.equal(f.moths.multiplier(earned.until - 1), 1.45);
    assert.equal(f.moths.multiplier(earned.until), 1);
    f.until(earned.until);
    assert.equal(f.sounds.filter(s => s.id === 'moths-chorus').length, 1);
    assert.deepEqual(f.damage, []);
  }
});

test('Late Canon rotates the lanes. Brutal chooses a peer for counterflight. Crazed seals its own last pass', () => {
  const f = fixture('crazed', 2);
  const peer = actor('peer', { x: 1180, y: 545 });
  f.c.targets.push(peer);
  f.moths.cast(f.c, f.first);
  let last = 0, heading = 0;
  for (const [i,style] of (['verse','canon','counter','seal'] as const).entries()) {
    const cue = f.awaitCue((q): q is MothPass => q.style === style);
    assert(cue.marked >= last && cue.at - cue.marked >= ticks(1.5));
    f.c.phase = 0;
    if (style === 'seal') {
      assert.equal(cue.opens, 0);
      assert.equal(flockAt(cue, 43, true).length, 18);
      move(f.first, cue.center);
      const before = f.damage.length;
      f.until(cue.until);
      assert.equal(f.damage.length, before + 1);
      assert.equal(f.damage.at(-1)?.amount, mothRules.sealDamage + mothRules.phaseDamage * 2);
      break;
    }
    if (style === 'canon') assert(Math.abs(Math.sin(cue.angle - heading)) > .99);
    if (style === 'counter') {
      assert.deepEqual(cue.center, spot(peer));
      assert.deepEqual(cue.lanes.map(l => l.direction), [1, -1, -1]);
    }
    cross(f, cue, style === 'counter' ? peer : f.first);
    assert.equal(f.moths.multiplier(f.c.tick), mothRules.bonus[i]);
    heading = cue.angle;
    last = cue.until;
    f.until(cue.until);
  }
  assert.equal(f.sounds.filter(s => s.id === 'moths-seal').length, 1);
});

test('Masonry and lava clip the flight before the first blocked sample across all fixed arenas', () => {
  for (const {id} of data.arenas) for (const {id:difficulty} of data.difficulties) {
    const arena = runtimeArena(id, difficulty);
    const world = { bounds: arena.bounds, obstacles: arena.obstacles, hazardCircles: arena.lavaPits };
    const plan = flyway(world, arena.playerSpawn, .91, 14, true);
    assert(plan);
    for (const goal of [plan.left,plan.right]) assert(clearCaliperFloor(world, arena.playerSpawn, goal, walker - .03));
    for (let i=0; i<100; i++) for (const m of flockAt(plan,i,false)) {
      assert(clearCaliperFloor(world,m.old,m,mothBody));
      assert(!wingContact(plan.left,plan.left,m) && !wingContact(plan.right,plan.right,m));
      if(i>=34 && i<60) assert(!wingContact(plan.left,plan.right,m,walker+20));
    }
  }
});

test('Reset cancels damage and any earned opening. Fresh attempts start with the original flight', () => {
  const f = fixture('brutal');
  const start = structuredClone(f.c.boss), original = spot(f.first);
  f.moths.cast(f.c, f.first);
  const cue = f.awaitCue(isMothPass);
  cross(f, cue);
  f.moths.reset(false);
  f.until(cue.until + 120);
  assert.equal(f.moths.multiplier(f.c.tick),1);
  assert.deepEqual(f.damage,[]);
  assert.deepEqual(f.cues(),[]);
  f.moths.reset(true);
  Object.assign(f.c.boss,start);
  move(f.first,original);
  f.moths.cast(f.c,f.first);
  assert.equal(f.awaitCue(isMothPass).angle,cue.angle);
});

test('All fifteen cue languages distinguish waiting, crossing, exposure and a sealed lane without sound', () => {
  const f = fixture();
  f.moths.cast(f.c,f.first);
  const cue = f.awaitCue(isMothPass);
  const game = new Game({ mode:'raid',openingBossId:bossId,maxPlayers:1 });
  game.addPlayer('one','Alto','soldier');
  assert(game.start());
  const v = viewOf(game,'one');
  v.bossCues = [cue];
  cross(f,cue);
  assert.equal(data.locales.length,15);
  for (const {id} of data.locales) {
    v.combatTick = cue.opens-1;
    const wait = signatureHelp(v,id);
    v.combatTick++;
    const go = signatureHelp(v,id);
    assert.equal(go,mothHint(id,v.combatTick,[cue]));
    const attack = mothHint(id,f.c.tick,f.cues());
    const hold = mothHint(id,cue.closes,[cue]);
    assert.equal(new Set([wait,go,attack,hold,mothGuide(id)]).size,5);
    if(id !== 'en') assert.notEqual(mothGuide(id),mothGuide('en'));
  }
  assert.deepEqual([0,11,35,45,65].map(now => mothFrame([cue],now,false)),[1,2,3,4,5]);
  assert.equal(mothFrame(f.cues(),f.c.tick,false),6);
  assert.equal(mothFrame(f.cues(),f.c.tick,true),0);
  const sounds = Object.entries(bellSoundSpecs).filter(([id])=>id.startsWith('moths-'));
  assert.equal(sounds.length,5);
  for(const [,s] of sounds) assert.equal(Object.values(bellSoundSpecs).filter(a=>a.frequency===s.frequency).length,1);
});

test('A survivor can earn team damage on an ordinary shot while a peer stays still', () => {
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
    let print: MothPass | undefined;
    for (let i=0;i<ticks(14);i++){
      print=game.bossCues().filter((q):q is MothCue=>q.kind==='endless-moths').find(isMothPass);
      if (print) break;
      advance(lead);
    }
    assert(print);
    while (game.combatTick < print.closes) advance(match && game.combatTick >= print.opens + 1 ? print.right : print.left);
    const opening=game.bossCues().find(q=>q.kind==='endless-moths'&&q.style==='chorus');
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
  assert(Math.abs(matched-escaped*mothRules.bonus[0])<1e-8,
    'Expected the ordinary shot to increase from '+escaped+' to '+escaped*mothRules.bonus[0]+', received '+matched);
});

test('The broken arc reaches legal corner and narrow aisle targets while leaving two usable perches', () => {
  for (const {id} of data.arenas) for (const difficulty of ['baby','normal','hellish'] as const) {
    const arena = runtimeArena(id, difficulty), b = arena.bounds;
    const floor = { bounds:b, obstacles:arena.obstacles, hazardCircles:arena.lavaPits };
    const points = [b.y + walker, b.y + b.height - walker, b.y + b.height * .7].flatMap(y =>
      [b.x + walker, b.x + b.width - walker].map(x => ({x,y})));
    points.push({x:b.x+b.width/2, y:b.y+b.height-walker});
    if (id === 'crown-crypt') points.push({ x: 1410.7, y: 676 });
    for (const start of points) {
      if (!clearCaliperFloor(floor,start,start,walker-.01)) continue;
      const plan = flyway(floor,start,.13,14,true);
      assert(plan,id+'/'+difficulty);
      for (const p of [plan.left,plan.right]) {
        assert(distance(start,p) < 180 && clearCaliperFloor(floor,start,p,walker-.04));
      }
      let reached = false;
      for (let tick = 0; tick < 100; tick++) for (const moth of flockAt(plan,tick,false)) {
        assert(clearCaliperFloor(floor,moth.old,moth,mothBody));
        reached ||= wingContact(start,start,moth);
        assert(!wingContact(plan.left,plan.left,moth) && !wingContact(plan.right,plan.right,moth));
      }
      assert(reached, id+' '+difficulty+' '+JSON.stringify(start));
    }
  }
});

test('A fresh counterflight warning takes precedence over the previous chorus without losing its bonus', () => {
  const f = fixture('brutal');
  f.moths.cast(f.c,f.first);
  cross(f,f.awaitCue(isMothPass));
  const next = f.awaitCue((q): q is MothPass => q.style === 'counter');
  assert(f.moths.multiplier(next.marked) > 1);
  assert.equal(mothFrame(f.cues(),next.marked,false),1);
  for (const {id} of data.locales) {
    assert.equal(mothHint(id,next.marked,f.cues()),mothHint(id,next.marked,[next]));
  }
});

test('Static and animated moth warnings trace every collision knot and paint exactly the live flock', () => {
  const f = fixture();
  f.moths.cast(f.c, f.first);
  const cue = f.awaitCue(isMothPass);
  const expected = cue.lanes.map(lane => Array.from({length:lane.last-lane.first+1},(_,i) =>
    ribbonPoint(cue,lane.shift,lane.direction > 0 ? lane.first+i : lane.last-i)));
  for (const reduced of [false,true]) for (const tick of [cue.at-1, cue.at, cue.opens, cue.closes-1, cue.closes]) {
    const paths: Vec[][] = [], drawn: Vec[] = [];
    const pen = {
      lineStyle() { return this; }, lineBetween() { return this; }, strokeCircle() { return this; },
      strokePath() { return this; }, beginPath() { paths.push([]); return this; },
      moveTo(x: number, y: number) { paths.at(-1)!.push({x,y}); return this; },
      lineTo(x: number, y: number) { return this.moveTo(x,y); },
    };
    const graphics = pen as unknown as Parameters<typeof drawMothCue>[0];
    drawMothCue(graphics,graphics,cue,tick,reduced,true,reduced,(_id,point,frame,angle) => {
      drawn.push(spot(point));
      assert(Number.isFinite(angle));
      assert.equal(frame,reduced ? 0 : Math.floor((tick-cue.at)/3)%8);
    });
    assert.deepEqual(paths,expected);
    assert.deepEqual(drawn,flockAt(cue,tick-cue.at,false).map(spot));
  }
});

test('A Sunken Chapel Counterflight never leads a full player disk across lava on the way to either ring', () => {
  const arena = runtimeArena('sunken-chapel', 'hellish');
  const floor = { bounds: arena.bounds, obstacles: arena.obstacles, hazardCircles: arena.lavaPits };
  const start = { x: 939.951313442298, y: 614.597618923253 };
  // Solo seeds 1451 and 1487 at tick 6110. The old left approach
  // passed 8.992 px from the rim, inside a 9 px body.
  const old = { x: 980.8531998453908, y: 571.1810320730114 };
  assert(clearCaliperFloor(floor, start, old, walker - .025));
  assert(!clearCaliperFloor(floor, start, old, walker));
  const plan = flyway(floor, start, 7.9247484686697, -14, true);
  assert(plan);
  for (const goal of [plan.left, plan.right]) {
    assert(clearCaliperFloor(floor, start, goal, walker));
    assert(arena.lavaPits.every(pit => segmentCircle(start, goal, pit, pit.radius + walker + 2) === null));
  }
});

test('Close to the lava rim both rings lead outward without losing the marked flight', () => {
  for (const arenaId of ['gatehouse','triage-yard','ossuary-works','sunken-chapel','bell-foundry','crown-crypt']) {
    const arena = runtimeArena(arenaId, 'hellish');
    const floor = { bounds: arena.bounds, obstacles: arena.obstacles, hazardCircles: arena.lavaPits };
    let checked = 0;
    for (const pit of arena.lavaPits) for (let i = 0; i < 12; i++) {
      const angle = i * Math.PI / 6, r = pit.radius + walker + .01;
      const start = { x: pit.x + r * Math.cos(angle), y: pit.y + r * Math.sin(angle) };
      if (!clearCaliperFloor(floor, start, start, walker)) continue;
      const plan = flyway(floor, start, angle + .59, i % 2 ? -14 : 14, !!(i % 3));
      assert(plan, arenaId);
      for (const goal of [plan.left, plan.right]) {
        assert(arena.lavaPits.every(p => segmentCircle(start, goal, p, p.radius + walker) === null));
        assert((start.x - pit.x) * (goal.x - start.x) + (start.y - pit.y) * (goal.y - start.y) >= 0);
      }
      checked++;
    }
    assert(checked > 0);
  }
});
