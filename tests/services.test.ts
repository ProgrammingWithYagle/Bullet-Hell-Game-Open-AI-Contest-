import { distance } from '../src/shared/geometry.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ServiceDirector,
  serviceBeamContact,
  serviceRingContact,
  serviceMovement,
  type ServiceCue,
  type ServiceAttack,
} from '../src/shared/service-director.ts';
import type { SignatureContext } from '../src/shared/boss-director.ts';
import { Game, data } from '../src/shared/game.ts';
import { HZ, idleInput, type BossId } from '../src/shared/protocol.ts';
import { viewOf } from '../src/shared/view.ts';
import { Prediction } from '../src/client/prediction.ts';
function fixture(id: BossId, brutal = false) {
  const director = new ServiceDirector();
  director.reset(id, true);
  let serial = 1;
  const hurt: { id: string; amount: number }[] = [],
    spawned: unknown[] = [],
    shots: { angle: number; speed: number; damage: number }[] = [],
    heals: { id: string; amount: number }[] = [];
  const c: SignatureContext = {
    tick: 0,
    bossId: id,
    boss: { x: 800, y: 250 },
    bossMaximumHealth: 1000,
    radius: 58,
    targets: [
      { id: 'a', x: 800, y: 700, oldX: 800, oldY: 700 },
      { id: 'b', x: 1250, y: 700, oldX: 1250, oldY: 700 },
    ],
    bounds: { x: 0, y: 0, width: 1600, height: 1000 },
    obstacles: [],
    damageScale: brutal ? 2 : 1,
    brutal,
    phase: 0,
    id: () => serial++,
    damage: (id, amount) => hurt.push({ id, amount }),
    spawnRat: () => {},
    spawnOrdinary: (...args) => spawned.push(args),
    emitHostile: (_p, angle, speed, damage) => shots.push({ angle, speed, damage }),
    restore: (id, amount) => heals.push({ id, amount }),
    interactors: [],
  };
  const attack = data.bosses.find((b) => b.id === id)!.phases[0].attacks[0] as ServiceAttack;
  const cast = () => director.cast(c, c.targets[0], attack),
    step = (tick: number) => {
      c.tick = tick;
      director.step(c);
    };
  return { director, c, hurt, spawned, shots, heals, attack, cast, step };
}
const of = <K extends ServiceCue['kind']>(d: ServiceDirector, kind: K) =>
  d.cues().filter((c): c is Extract<ServiceCue, { kind: K }> => c.kind === kind);
test('Matron nests obey their tell, summon bounded real packs and stop permanently when destroyed', () => {
  const f = fixture('matron');
  assert(f.cast());
  const nest = of(f.director, 'service-prop')[0];
  assert.equal(nest.health, 100);
  assert.equal(f.spawned.length, 0);
  for(let tick=1;tick<nest.at;tick++)f.step(tick);
  assert.equal(f.spawned.length, 0);
  f.step(nest.at);
  assert.equal(f.spawned.length, 2);
  assert.equal(f.director.hit(nest.id, 1000, f.c.tick), 100);
  f.step(nest.at + 6 * HZ);
  assert.equal(f.spawned.length, 2);
  assert.equal(f.director.weakPoints().length, 0);
  const brutal = fixture('matron', true);
  brutal.cast();
  assert.equal(of(brutal.director, 'service-prop')[0].health, 200);
});
test('Alchemist reagent flasks lock full landing warnings before actual harmful pools become active', () => {
  const f=fixture('alchemist');f.cast();const flask=f.director.cues().find(q=>q.kind==='mold-flask');assert(flask&&flask.kind==='mold-flask');
  Object.assign(f.c.targets[0],{x:flask.x,y:flask.y,oldX:flask.x,oldY:flask.y});
  assert.equal(flask.at-flask.beganAt,42);f.step(flask.at-1);assert.equal(f.hurt.length,0);assert.equal(serviceMovement(f.director.cues(),flask,'a',flask.at-1).multiplier,1);
  f.step(flask.at);const pool=f.director.cues().find(q=>q.kind==='mold-pool');assert(pool&&pool.kind==='mold-pool');assert(f.hurt.some(h=>h.id==='a'));assert.equal(serviceMovement(f.director.cues(),pool,'a',pool.at).multiplier,.65);
  f.c.targets[0].x=100;f.step(pool.at+1);const held=f.director.cues().find(q=>q.id===pool.id);assert(held&&held.kind==='mold-pool');assert.equal(held.x,pool.x);
});

test('Bellringer owns a real gapped toll with full tell safety and preserves shared swept radial contact',()=>{
 const f=fixture('bellringer');f.cast();for(let n=1;n<600&&!of(f.director,'bell-ring').length;n++)f.step(n);const ring=of(f.director,'bell-ring')[0];assert(ring);f.step(ring.at-1);assert.equal(f.hurt.length,0);
 assert(!serviceRingContact({x:930,y:250},{x:930,y:250},{...ring,x:800,y:250,gapAngle:0,oldRadius:120,radius:140}));
 assert(serviceRingContact({x:670,y:250},{x:670,y:250},{...ring,x:800,y:250,gapAngle:0,oldRadius:120,radius:140}));
 assert(serviceRingContact({x:800,y:20},{x:800,y:600},{...ring,x:800,y:250,gapAngle:0,oldRadius:130,radius:130}));
 assert.equal(ring.gap,46*Math.PI/180);
});

test('Stitchwright has destructible tethers, a one-second neutral rescue and a dodgeable attachment', () => {
  const f = fixture('stitchwright');
  f.cast();
  const tether = of(f.director, 'service-tether')[0];
  f.step(tether.at);
  assert(of(f.director, 'service-tether')[0].attached);
  assert.equal(f.director.movement(f.c.targets[0], 'a', tether.at).multiplier, 0.5);
  f.c.targets[0].x = tether.x;
  f.c.targets[0].y = tether.y;
  f.c.interactors = ['a'];
  for (let tick = tether.at + 1; tick <= tether.at + HZ; tick++) f.step(tick);
  assert.equal(of(f.director, 'service-tether').length, 0);
  const shot = fixture('stitchwright');
  shot.cast();
  const peg = of(shot.director, 'service-tether')[0];
  assert.equal(shot.director.hit(peg.id, 999, 1), 45);
  shot.step(peg.at);
  assert.equal(shot.hurt.length, 0);
  const missed = fixture('stitchwright');
  missed.cast();
  missed.c.targets[0].x += 200;
  missed.step(30);
  assert.equal(of(missed.director, 'service-tether').length, 0);
  assert.equal(missed.hurt.length, 0);
});
test('Glass Surgeon locks a bent ray and a shootable lens cuts both upstream and downstream segments', () => {
  const f=fixture('glass-surgeon');f.cast();const lens=of(f.director,'service-prop')[0],beams=of(f.director,'service-beam');
  assert.equal(of(f.director,'service-prop').length,1);assert.equal(beams.length,2);
  assert(beams.every(b=>b.at===60&&b.dependencies.includes(lens.id)));
  assert.equal(f.director.hit(lens.id,999,1),30);
  assert(of(f.director,'service-beam').every(b=>b.disabled));
  assert(serviceBeamContact({x:10,y:-100},{x:10,y:100},{x1:0,y1:0,x2:100,y2:0,width:14}));
});
test('Ash Baker casts a locked roll with a fresh landed-crumb warning and a finite shootable crust', () => {
 const f=fixture('ash-baker',true);f.cast();const loaf=of(f.director,'service-baker-loaf')[0];assert.equal(loaf.at,54);
 for(let tick=1;tick<=loaf.landAt;tick++)f.step(tick);
 const crumbs=of(f.director,'service-baker-crumb');assert.equal(crumbs.length,2);assert(crumbs.every(q=>q.at-q.beganAt===48));
 assert(f.director.weakPoints().some(q=>q.id===loaf.id));assert.equal(f.director.hit(loaf.id,999,loaf.landAt),30);
 assert.equal(of(f.director,'service-baker-crumb').length,0);assert.equal(f.shots.length,0);
});

test('Sluice currents push without damage and prediction uses exactly the same force and dry strips', () => {
  const f = fixture('sluice-keeper');
  f.cast();
  const current = of(f.director, 'service-current')[0];
  assert.equal(f.director.movement({ x: 800, y: current.y + 95 }, 'a', current.at - 1).x, 0);
  assert.equal(Math.abs(f.director.movement({ x: 800, y: current.y + 95 }, 'a', current.at).x), 70);
  assert.equal(f.director.movement({ x: 800, y: 100 }, 'a', current.at).x, 0);
  f.step(current.at);
  assert.equal(f.hurt.length, 0);
  const g = new Game({ openingBossId: 'sluice-keeper' }),
    p = g.addPlayer('p', 'Mara', 'soldier');
  g.start();
  p.invulnerableUntil = 1e9;
  for (let i = 0; i < 65; i++) g.step();
  assert(g.director.cues().some((c) => c.kind === 'service-current'));
  p.y = 500;
  p.x = 800;
  const prediction = new Prediction();
  prediction.acknowledge(viewOf(g, 'p'), 'p');
  for (let i = 1; i <= 100; i++) {
    const input = { ...idleInput(), sequence: i, moveX: 1, moveY: 0.3 };
    prediction.submit(input, viewOf(g, 'p'));
    g.submitInput('p', input);
    g.step();
    assert(Math.abs(prediction.player!.x - p.x) < 1e-6);
    assert(Math.abs(prediction.player!.y - p.y) < 1e-6);
  }
});
test('Stationmaster alternates open tracks and only actual swept trains damage the closed one', () => {
  const f = fixture('stationmaster');
  f.cast();
  const rails = of(f.director, 'service-train-track'),
    closed = rails.find((r) => !r.open)!,
    open = rails.find((r) => r.open)!;
  f.c.targets[0].x = closed.x + closed.width/2;
  f.c.targets[0].oldX = closed.x + closed.width/2;
  f.c.targets[0].y = 50;
  f.c.targets[0].oldY = 50;
  f.c.targets[1].x = open.x + open.width/2;
  f.c.targets[1].oldX = open.x + open.width/2;
  f.c.targets[1].y = 50;
  f.c.targets[1].oldY = 50;
  f.step(closed.at - 1);
  assert.equal(f.hurt.length, 0);
  f.step(closed.at + 24);
  assert.deepEqual(
    f.hurt.map((h) => h.id),
    ['a'],
  );
  f.step(499);
  f.c.tick = 500;
  f.cast();
  assert.equal(
    of(f.director, 'service-train-track')
      .filter((r) => !r.open)
      .at(-1)!.x,
    open.x,
  );
});
test('Lamplighter protects its outlined promised refuges during a pulse and preserves tell safety',()=>{
 const f=fixture('lamplighter');f.cast();const shadow=of(f.director,'service-lamp-shadow')[0],pulse=of(f.director,'service-lamp-pulse')[0];
 f.c.targets[0].x=shadow.goalX;f.c.targets[0].y=shadow.goalY;f.c.targets[1].x=f.c.targets[1].oldX=100;f.c.targets[1].y=f.c.targets[1].oldY=100;
 f.step(pulse.at-1);assert.equal(f.hurt.length,0);f.step(pulse.at);assert.deepEqual(f.hurt.map(h=>h.id),['b']);assert.equal(of(f.director,'service-lamp-shadow').length,3);
});

test('Anatomist tracks for 0.7 seconds then holds the surveyed circle for a full escape tell', () => {
  const f = fixture('anatomist');
  f.cast();
  const marks = () => of(f.director, 'service-anatomist').filter(cue => cue.style === 'mark');
  assert.equal(marks().length, 2);
  const original = marks()[0];
  f.c.targets[0].x = 900;
  f.step(20);
  assert.equal(marks()[0].x, 900);
  f.c.targets[0].x = 975;
  f.step(21);
  const locked = marks()[0];
  assert.equal(locked.id, original.id);
  assert.equal(locked.x, 975);
  f.c.targets[0].x = f.c.targets[0].oldX = 1500;
  f.step(22);
  assert.deepEqual(marks()[0], locked);
  f.step(locked.at - 1);
  assert.equal(f.hurt.length, 0);
  f.step(locked.at);
  assert.deepEqual(f.hurt, [{ id: 'b', amount: 16 }]);
});
test('A Gardener root is removed through the existing service damage path and the cut row restores once', () => {
  const f = fixture('plague-gardener');
  assert(f.cast());
  const [root] = of(f.director, 'service-garden-root'), [row] = of(f.director, 'service-garden-vine');
  assert.equal(row.rootId, root.id);
  Object.assign(f.c.targets[0], { x: (row.x1 + row.x2) / 2, y: (row.y1 + row.y2) / 2, oldX: row.escape.x, oldY: row.escape.y });
  assert.equal(f.director.hit(root.id, 999, 1), 70);
  f.step(1);
  assert.deepEqual(f.heals, [{ id: 'a', amount: 10 }]);
  f.step(2);
  assert.equal(f.heals.length, 1);
  assert.equal(of(f.director, 'service-garden-vine')[0].cutAt, 1);
});
test('Choir preparation creates three independent target bodies and interruption preserves issued ownership', () => {
  const f = fixture('choir');
  f.director.prepare(f.c);
  const voices = of(f.director, 'service-choir-voice');
  assert.equal(voices.length, 3);
  assert(voices.every(voice => voice.health === 340 && f.director.transfersDamage(voice.id)));
  f.cast();
  for (let t = 1; t <= 55 && !of(f.director, 'service-choir-note').length; t++) f.step(t);
  const [note] = of(f.director, 'service-choir-note');
  assert(note && note.at - note.bornAt === 51);
  assert.equal(f.director.hit(note.voiceId, 42, f.c.tick), 42);
  assert(of(f.director, 'service-choir-note')[0].cutAt > 0);
  const singer = voices.find(voice => voice.id === note.voiceId)!;
  f.director.reset('choir');
  assert.equal(f.director.weakPoints().find(voice => voice.id === singer.id)!.health, singer.health - 42);
  assert.equal(of(f.director, 'service-choir-note').length, 0);
});
test('Abbess marks and moves two separate sanctuaries with explicit vigil interaction', () => {
  const f = fixture('red-abbess');
  assert(f.cast());
  for (let t = 1; t <= 55 && !of(f.director, 'service-abbess-wave').length; t++) f.step(t);
  const [wave] = of(f.director, 'service-abbess-wave');
  const sites = of(f.director, 'service-abbess-refuge');
  const vigil = sites.find(site => site.role === 'vigil');
  assert(wave && sites.length === 2 && vigil && distance(vigil.from, vigil.to)>0);
  f.step(wave.at - 1);
  assert.equal(f.hurt.length,0);
  const target=f.c.targets[0];
  Object.assign(target,{...vigil.to, oldX:vigil.to.x,oldY:vigil.to.y});
  f.c.interactors=[target.id];
  for (let t = wave.at; t <= wave.fullAt + 16; t++) f.step(t);
  assert.equal(of(f.director,'service-abbess-open').length,1);
});
test('Judge strikes its marked side once and gives a crossing survivor a brief recovery to use', () => {
  const f = fixture('vesper-judge');
  assert(f.cast());
  for (let t = 1; t <= 55 && !of(f.director, 'service-judge-verdict').length; t++) f.step(t);
  const [mark] = of(f.director,'service-judge-verdict');
  assert(mark && mark.at - mark.bornAt === 54);
  const survivor = f.c.targets[0];
  f.step(mark.at-2);
  Object.assign(survivor,{...mark.escape.to,oldX:mark.escape.from.x,oldY:mark.escape.from.y});
  f.step(mark.at-1);
  survivor.oldX=survivor.x; survivor.oldY=survivor.y;
  for(let t=mark.at;t<=mark.until+16;t++)f.step(t);
  assert(!f.hurt.some(row=>row.id===survivor.id));
  assert.equal(of(f.director,'service-judge-open').length,1);
});
test('timed spiral emitters create a sequence of actual projectiles, not fallback pools', () => {
  const f = fixture('ink-notary');
  assert(
    f.director.supplement(f.c, f.c.targets[0], {
      kind: 'spiral',
      count: 12,
      speed: 150,
      damage: 11,
      telegraph: 1,
    }),
  );
  f.step(29);
  assert.equal(f.shots.length, 0);
  f.step(30);
  assert.equal(f.shots.length, 1);
  f.step(54);
  assert.equal(f.shots.length, 12);
  assert.equal(new Set(f.shots.map((s) => s.angle)).size, 12);
});
