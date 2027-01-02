import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DistrictDirector,
  districtBossIds,
  districtMovement,
  freshTerrain,
  type DistrictCue,
  type DistrictProp,
  type DistrictArea,
} from '../src/shared/district-director.ts';
import type { SignatureContext } from '../src/shared/boss-director.ts';
import { Game, data } from '../src/shared/game.ts';
import { finishBossDefeat } from './helpers/boss-defeat.ts';
import { idleInput, PROTOCOL, type BossId, type Shot } from '../src/shared/protocol.ts';
import { viewOf } from '../src/shared/view.ts';
import { Prediction } from '../src/client/prediction.ts';
const advance = (g: Game, n: number) => {
  for (let i = 0; i < n; i++) g.step();
};
function fixture(id: BossId, brutal = false) {
  const d = new DistrictDirector();
  d.reset(id, true);
  let serial = 1;
  const hurt: { id: string; amount: number }[] = [],
    shots: { id: number; vx: number; vy: number; damage: number }[] = [];
  const c: SignatureContext = {
    tick: 0,
    bossId: id,
    boss: { x: 800, y: 250 },
    bossMaximumHealth: 1000,
    radius: 58,
    targets: [{ id: 'p', x: 800, y: 700, oldX: 800, oldY: 700 }],
    interactors: [],
    obstacles: [],
    bounds: { x: 0, y: 0, width: 1600, height: 1000 },
    damageScale: brutal ? 2 : 1,
    brutal,
    phase: 0,
    id: () => serial++,
    damage: (id, amount) => hurt.push({ id, amount }),
    spawnRat: () => {},
    emitHostile: (_p, a, speed, damage) => {
      const id=serial++;
      shots.push({id,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,damage});
      return id;
    },
    emitControlled: (_p, a, speed, damage) => {
      const id = serial++;
      shots.push({ id, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, damage });
      return id;
    },
    controlShot: (id, vx, vy) => {
      const shot = shots.find((s) => s.id === id);
      if (!shot) return false;
      shot.vx = vx;
      shot.vy = vy;
      return true;
    },
    removeHostile: (id) => {
      const i = shots.findIndex((s) => s.id === id);
      if (i >= 0) shots.splice(i, 1);
    },
    relocateBoss: (p) => {
      c.boss.x = p.x;
      c.boss.y = p.y;
    },
  };
  const cast = () =>
    d.cast(c, c.targets[0], {
      kind: 'zone',
      count: 3,
      speed: 150,
      damage: 12,
      telegraph: 1.5,
      interval: 10,
    });
  const step = (to: number) => {
    for (; c.tick < to;) {
      c.tick++;
      d.step(c);
    }
  };
  return { d, c, hurt, shots, cast, step };
}
const prop = (f: ReturnType<typeof fixture>, role: DistrictProp['role']) =>
  f.d.weakPoints().find((p) => p.role === role)!;
const area = (f: ReturnType<typeof fixture>, style: DistrictArea['style']) =>
  f.d.cues().filter((x): x is DistrictArea => x.kind === 'district-area' && x.style === style);

test('each Pilgrimage signature is finite, bounded and executes actual Normal/Brutal phases', () => {
  for (const id of districtBossIds)
    for (const brutal of [false, true]) {
      const f = fixture(id, brutal);
      assert(f.cast());
      for (let phase = 0; phase < (brutal ? 4 : 3); phase++) {
        if (phase) {
          f.d.reset(id);
          f.c.phase = phase;
          f.cast();
        }
        f.step(f.c.tick + 450);
        const finite = (v: unknown): boolean =>
          typeof v === 'number'
            ? Number.isFinite(v)
            : Array.isArray(v)
              ? v.every(finite)
              : v && typeof v === 'object'
                ? Object.values(v).every(finite)
                : true;
        assert(finite(f.d.cues()), id);
        assert(f.d.cues().length < 120, id);
      }
      f.d.reset('constable', true);
      f.step(f.c.tick + 1);
      assert.equal(f.d.cues().length, 0);
      assert.equal(f.shots.filter((s) => s.vx === 0 && s.vy === 0).length, 0);
    }
});
test('coffin front resistance, rectangular weak collisions and a single destructible cover remain distinct from the boss', () => {
  const f = fixture('pallbearer');
  f.cast();
  f.step(1);
  const p = prop(f, 'coffin');
  assert.equal(f.d.bodyMultiplier({ x: 800, y: 900 }, f.c.boss, 1), 0.5);
  assert.equal(f.d.bodyMultiplier({ x: 800, y: 50 }, f.c.boss, 1), 1);
  assert.equal(
    f.d.weakContact({ x: p.x + 60, y: p.y - 100 }, { x: p.x + 60, y: p.y + 100 }, p, 3),
    null,
    'No circular phantom hit outside the narrow coffin',
  );
  f.d.hit(p.id, 180, 1);
  assert.equal(f.d.bodyMultiplier({ x: 800, y: 900 }, f.c.boss, 1), 1);
  f.c.tick = 400;
  f.cast();
  f.step(401);
  assert(
    !f.d.weakPoints().some((p) => p.role === 'coffin'),
    'Destroyed cover must not regenerate every cast',
  );
});
test('foreman locks the selected cold plate until a survivor holds the valve', () => {
  const f = fixture('cinder-foreman');
  assert(f.cast());
  for (let tick = 1; tick <= 70 && !f.d.cues().some(c=>c.kind==='district-foreman-beat'); tick++) f.step(tick);
  const beat = f.d.cues().find(c=>c.kind==='district-foreman-beat'), valve = f.d.cues().find(c=>c.kind==='district-foreman-valve');
  const plates = f.d.cues().filter(c=>c.kind==='district-foreman-vent');
  assert(beat && valve && plates.length===3);
  const chosen = plates.find(c=>!c.cold && Math.hypot(c.x-f.c.targets[0].x,c.y-f.c.targets[0].y)>c.radius)!;
  Object.assign(f.c.targets[0],{x:chosen.x,y:chosen.y,oldX:chosen.x,oldY:chosen.y});
  f.step(f.c.tick+1);
  assert.equal(f.d.cues().find(c=>c.kind==='district-foreman-vent' && c.cold)?.id,chosen.id);
  Object.assign(f.c.targets[0],{x:valve.x,y:valve.y,oldX:valve.x,oldY:valve.y});
  f.c.interactors=['p'];
  f.step(beat.at-1);
  assert.equal(f.d.cues().find(c=>c.kind==='district-foreman-valve')?.progress,0);
  f.step(beat.at+35);
  assert(f.d.cues().some(c=>c.kind==='district-foreman-open' && c.valve===valve.id));
  assert(f.d.cues().filter(c=>c.kind==='district-foreman-vent').every(c=>c.spent));
});
test('the diver travels underwater toward one real pool and surfaces where the warning shows', () => {
  const f=fixture('canal-diver');
  assert(f.cast());
  const mark=f.d.cues().find(x=>x.kind==='district-canal-surface'), state=f.d.cues().find(x=>x.kind==='district-canal-dive');
  const pools=f.d.cues().filter(x=>x.kind==='district-canal-pool');
  assert(mark && state && pools.length===3 && pools.filter(p=>p.actual).length===1);
  f.step(state.at);
  assert.equal(f.d.bodyMultiplier(f.c.targets[0],f.c.boss,f.c.tick),0);
  assert(Math.hypot(f.c.boss.x-state.points[0].x,f.c.boss.y-state.points[0].y)>0);
  f.step(state.until);
  assert(Math.hypot(f.c.boss.x-mark.x,f.c.boss.y-mark.y)<.001);
  assert.equal(f.d.bodyMultiplier(f.c.targets[0],f.c.boss,f.c.tick),1);
});
test('clock bullets release only after warning, stop, warn for restart and resume the same vectors', () => {
  const f=fixture('clockmender');
  assert(f.cast());
  for (let tick=1;tick<=200&&!f.d.cues().some(c=>c.kind==='district-clock-ring');tick++)f.step(tick);
  const clock=f.d.cues().find(c=>c.kind==='district-clock-ring');
  assert(clock);
  f.step(clock.at-1);
  assert.equal(f.shots.length,0);
  f.step(clock.at);
  assert.equal(f.shots.length,clock.rays.length);
  const original=f.shots.map(shot=>({vx:shot.vx,vy:shot.vy}));
  f.step(clock.stop);
  assert(f.shots.every(shot=>shot.vx===0&&shot.vy===0));
  f.step(clock.restart);
  assert.deepEqual(f.shots.map(shot=>({vx:shot.vx,vy:shot.vy})),original);
  f.d.reset('clockmender');
  f.step(f.c.tick+1);
  assert.equal(f.shots.length,0);
});
test('breaking a wire anchor removes only its attached threads and leaves the same visible gate', () => {
  const f = fixture('wire-seamstress');
  f.cast();
  for (let tick=1; tick<=200&&!f.d.weakPoints().length; tick++) f.step(tick);
  const anchors=f.d.weakPoints(), before=f.d.cues();
  const score=before.find(cue=>cue.kind==='district-seam-score');
  assert(score);
  assert.equal(anchors.length,3);
  assert.equal(before.filter(cue=>cue.kind==='district-seam-wire').length,3);
  f.d.hit(anchors[0].id,80,f.c.tick);
  const after=f.d.cues(), threads=after.filter(cue=>cue.kind==='district-seam-wire');
  assert(threads.some(cue=>cue.cut) && threads.some(cue=>!cue.cut));
  assert(threads.every(cue=>cue.cut===cue.anchors.includes(anchors[0].id)));
  assert.deepEqual(after.find(cue=>cue.kind==='district-seam-score'),score);
});
test('Gravedigger raises real cover before moving it and breaking it cancels the scheduled pit', () => {
  const f=fixture('gravedigger');
  f.cast();
  let lift:Extract<DistrictCue,{kind:'district-digger-lift'}>|undefined;
  for(let tick=1;tick<=240&&!lift;tick++){
    f.step(tick);
    lift=f.d.cues().find(cue=>cue.kind==='district-digger-lift');
  }
  assert(lift);
  f.step(lift.at-1);
  assert(!f.d.weakPoints().length);
  f.step(lift.at);
  const ridge=prop(f,'ridge');
  f.step(lift.at+8);
  assert(Math.hypot(ridge.x-lift.from.x,ridge.y-lift.from.y)>12);
  f.d.hit(ridge.id,ridge.health,f.c.tick);
  assert(!f.d.weakPoints().length);
  assert(!f.d.cues().some(cue=>cue.kind==='district-digger-pit'));
});
test('Ink Notary draws progressively around a fixed traversable mouth', () => {
  const f=fixture('ink-notary');
  f.cast();
  let diagram:Extract<DistrictCue,{kind:'district-ink-diagram'}>|undefined;
  for(let tick=1;tick<=220&&!diagram;tick++) {
    f.step(tick);
    diagram=f.d.cues().find(cue=>cue.kind==='district-ink-diagram');
  }
  assert(diagram&&diagram.strokes.length>=13);
  assert.equal(diagram.setAt-diagram.drawAt,48);
  assert(diagram.strokes.every(stroke=>stroke.width===26));
  assert(new Set(diagram.strokes.map(stroke=>stroke.step)).size===diagram.strokes.length);
  f.step(diagram.setAt-1);
  assert.deepEqual(f.d.cues().find(cue=>cue.kind==='district-ink-diagram'),diagram);
});
test('Destroying a drone clears only its own volley and retains the fallback lane', () => {
  const f=fixture('spore-beekeeper');
  f.cast();
  for(let n=1;n<=300&&!f.d.weakPoints().length;n++)f.step(n);
  const drone=prop(f,'drone'), hive=f.d.cues().find(cue=>cue.kind==='district-hive-score');
  assert(hive&&f.d.weakPoints().length===3);
  f.d.hit(drone.id,55,f.c.tick);
  const volleys=f.d.cues().filter(cue=>cue.kind==='district-hive-volley');
  assert(volleys.some(cue=>cue.drone===drone.id&&cue.vacant)&&volleys.some(cue=>cue.drone!==drone.id&&!cue.vacant));
  assert.deepEqual(f.d.cues().find(cue=>cue.kind==='district-hive-score'),hive);
});
test('ice drift is bounded, movement follows input, and dodge or dry ground clears it immediately', () => {
  const f = fixture('ice-custodian');
  f.cast();
  for(let n=1;n<=400&&!area(f,'ice').length;n++)f.step(n);
  const ice = area(f, 'ice')[0], state = freshTerrain();
  assert(ice);
  for (let i = 0; i < 100; i++)
    districtMovement(f.d.cues(), ice, 'p', ice.at + 1, state, { x: 1, y: 1 }, false);
  assert(Math.abs(Math.hypot(state.iceX, state.iceY) - 45) < 1e-7);
  districtMovement(f.d.cues(), ice, 'p', ice.at + 2, state, { x: 1, y: 0 }, true);
  assert.equal(state.iceX, 0);
  assert.equal(state.iceY, 0);
  districtMovement(f.d.cues(), { x: 10, y: 10 }, 'p', ice.at + 3, state, { x: 1, y: 0 }, false);
  assert.equal(state.iceX, 0);
});
test('ferryman always retains both the open bridge and an outer bypass', () => {
  const f=fixture('bridge-ferryman');
  f.cast();
  for(let n=1;n<500&&!area(f,'water').length;n++)f.step(n);
  const water=area(f,'water'),crossing=f.d.cues().find(row=>row.kind==='district-ferry-crossing');
  assert(crossing&&water.length===2);
  const middle=(path:typeof crossing.dry)=>({x:(path.from.x+path.to.x)/2,y:(path.from.y+path.to.y)/2});
  for(const path of [crossing.dry,crossing.lanes[crossing.open]])
    assert.equal(districtMovement(water,middle(path),'p',crossing.at,freshTerrain(),{x:1,y:0},false).multiplier,1);
  assert.equal(districtMovement(water,middle(crossing.lanes[1-crossing.open]),'p',crossing.at,
    freshTerrain(),{x:1,y:0},false).multiplier,.8);
});
test('porcelain cover warns before splitting once into actual projectiles', () => {
  const f=fixture('porcelain-mourner');
  f.cast();
  for(let n=1;n<500&&!f.d.cues().some(row=>row.kind==='district-porcelain-set');n++)f.step(n);
  const volley=f.d.cues().find(row=>row.kind==='district-porcelain-volley');
  const cracks=f.d.cues().filter(row=>row.kind==='district-porcelain-crack');
  assert(volley&&cracks.length===4);
  f.step(volley.at);
  assert.equal(f.shots.length,volley.rays.length);
  for(let n=volley.at+1;n<=cracks[0].until;n++)f.step(n);
  assert.equal(f.shots.length,volley.rays.length+cracks.reduce((total,row)=>total+row.rays.length,0));
  f.step(cracks[0].until+1);
  assert.equal(f.shots.length,volley.rays.length+cracks.reduce((total,row)=>total+row.rays.length,0));
});
test('boiler neutral valve vents the attached pipes and retains the marked bypass', () => {
  const f=fixture('boiler-tender');
  f.cast();
  for(let n=1;n<480&&!f.d.cues().some(row=>row.kind==='district-boiler-charge');n++)f.step(n);
  const charge=f.d.cues().find(row=>row.kind==='district-boiler-charge');
  const valve=f.d.cues().find(row=>row.kind==='district-boiler-valve');
  assert(charge&&valve);
  f.c.targets[0].x=valve.x;
  f.c.targets[0].y=valve.y;
  f.c.interactors=['p'];
  for(let n=f.c.tick+1;n<=charge.firstAt;n++)f.step(n);
  const opening=f.d.cues().find(row=>row.kind==='district-boiler-open');
  const later=f.d.cues().find(row=>row.kind==='district-boiler-charge');
  const pipes=f.d.cues().filter(row=>row.kind==='district-boiler-steam');
  assert(opening?.valve===valve.id&&later);
  assert.deepEqual(later.dry,charge.dry);
  assert(pipes.filter(row=>row.valve===valve.id).every(row=>row.vented));
  assert(pipes.filter(row=>row.valve!==valve.id).every(row=>!row.vented));
  assert.equal(f.shots.length,pipes.filter(row=>!row.vented).reduce((sum,row)=>sum+row.rays.length,0));
});
test('Mirror Undertaker leaves a harmless reflection at its own feet when the real body warps once', () => {
  const f = fixture('mirror-undertaker'),from={...f.c.boss};
  assert(f.cast());
  const warp=f.d.cues().find(row=>row.kind==='district-mirror-warp');
  assert(warp);
  f.step(warp.landAt);
  const reflection=f.d.cues().find(row=>row.kind==='district-mirror-reflection');
  assert(reflection);
  assert.deepEqual({x:reflection.x,y:reflection.y},from);
  assert.deepEqual(f.c.boss,warp.landing);
  f.c.targets[0].x=reflection.x;
  f.c.targets[0].y=reflection.y;
  f.step(warp.until+40);
  assert.deepEqual(f.c.boss,warp.landing);
  assert.equal(f.hurt.length,0);
});
test('Chalk erases one legal crossing and harp keeps the low–middle–high sequence', () => {
  const chalk = fixture('chalk-magistrate');
  chalk.cast();
  for(let n=1;n<=280&&!chalk.d.cues().some(row=>row.kind==='district-chalk-court');n++)chalk.step(n);
  const court=chalk.d.cues().find(row=>row.kind==='district-chalk-court');
  assert(court&&court.edges.length===4&&court.eraseAt>court.at);
  const walls=chalk.d.cues().filter(row=>row.kind==='district-chalk-ruling'&&row.beat===0);
  assert.equal(walls.length,3);
  const erased=court.edges[court.gate.edge];
  assert(!walls.some(row=>row.kind==='district-chalk-ruling'&&row.x1===erased.x1&&row.y1===erased.y1));
  const harp = fixture('wire-harpist');
  harp.cast();
  for(let n=1;n<=280&&!harp.d.cues().some(row=>row.kind==='district-harp-score');n++)harp.step(n);
  const strings=harp.d.cues().flatMap(row=>row.kind==='district-harp-note'?[row]:[]);
  assert.deepEqual(strings.map(row=>row.string),[0,1,2]);
  assert.deepEqual(strings.map(row=>row.at-strings[0].at),[0,34,68]);});
test('Crow flocks announce three distinct, timed groups around a real perch', () => {
  const f = fixture('crow-shepherd');
  f.cast();
  for(let n=1;n<=280&&!f.d.cues().some(row=>row.kind==='district-crow-flight');n++)f.step(n);
  const birds=f.d.cues().flatMap(row=>row.kind==='district-bird'?[row]:[]);
  assert.equal(birds.length,15);
  assert.equal(new Set(birds.map(bird=>bird.at)).size,3);
  assert.equal(new Set(birds.map(bird=>String(bird.from.x)+','+String(bird.from.y))).size,15);
  assert(f.d.weakPoints().some(prop=>prop.role==='roost'));
});
test('ledger seals slow without taking coins and crossing a cleansing circle prevents predicted reapplication', () => {
  const f = fixture('ledger-leech');
  f.cast();
  const seal = area(f, 'seal')[0],
    clean = area(f, 'cleanse')[0],
    state = freshTerrain();
  let movement = districtMovement(
    f.d.cues(),
    f.c.targets[0],
    'p',
    seal.at,
    state,
    { x: 1, y: 0 },
    false,
  );
  assert.equal(movement.multiplier, 0.8);
  movement = districtMovement(f.d.cues(), clean, 'p', seal.at + 1, state, { x: 1, y: 0 }, false);
  assert.equal(movement.multiplier, 1);
  movement = districtMovement(
    f.d.cues(),
    f.c.targets[0],
    'p',
    seal.at + 2,
    state,
    { x: 1, y: 0 },
    false,
  );
  assert.equal(movement.multiplier, 1);
  assert.equal(state.cleansedSeals.length, 1);
});
test('engine armor protects the body before the distinct core opens', () => {
  const f = fixture('engine');
  f.cast();
  const armor = f.d.cues().find((c) => c.kind === 'district-state')!;
  f.step(armor.at);
  assert.equal(f.d.bodyMultiplier(f.c.targets[0], f.c.boss, f.c.tick), 0.4);
  assert(!f.d.weakPoints().some((p) => p.role === 'core'));
  f.step(armor.until);
  assert.equal(f.d.bodyMultiplier(f.c.targets[0], f.c.boss, f.c.tick), 1);
  assert(f.d.transfersDamage(prop(f, 'core').id));
});
test('Salt Patriarch waits two extra seconds after a held walk through a gate', () => {
  const f = fixture('salt-patriarch');
  f.cast();
  const gate = f.d.cues().find(c => c.kind === 'district-salt-gates');
  assert(gate && gate.pads.length === 2 && gate.strike === 48);
  const p = f.c.targets[0];
  Object.assign(p, gate.pads[0]);
  p[gate.axis] -= 30;
  f.c.interactors = ['p'];
  for (let n = 1; n <= 10; n++) {
    p.oldX = p.x; p.oldY = p.y; p[gate.axis] += 6;
    f.step(n);
  }
  assert.equal(f.d.bodyMultiplier(p, f.c.boss, f.c.tick), 1.8);
  assert.equal(f.d.nextSignatureAt, 420);
  f.step(179);
  assert(!f.d.cues().some(c => c.kind === 'district-salt-gates'));
  f.step(180);
  assert(f.d.cues().some(c => c.kind === 'district-salt-gates' && c.step === 2 && c.strike === 228));
});
test('sixteen-fight Pilgrimage restores boundaries, never repeats and reaches the same final build budget', () => {
  for (const seed of [4, 19, 831]) {
    let g = new Game({ mode: 'long', seed, maxPlayers: 1 });
    g.addPlayer('p', 'Pilgrim', 'tank');
    g.start();
    const seen = new Set<string>();
    for (let n = 0; n < 16; n++) {
      assert.equal(g.phase, 'combat');
      assert(!seen.has(g.boss.id));
      seen.add(g.boss.id);
      assert(
        data.bosses.some(
          (b) =>
            b.id === g.boss.id &&
            ['short', 'standard', 'long', 'raid'].includes(b.route) &&
            b.finale === (n === 15),
        ),
      );
      const p = [...g.players.values()][0];
      assert.equal(p.totalSp, 3 + Math.floor((24 * n) / 15));
      assert.equal(p.incomeGranted, Math.floor((120 + (2280 * n) / 15) * g.difficulty.coins));
      g.boss.health = 0;
      g.step();
      if (n === 15) {
        if((g.phase as string)==='secretOffer')for(const survivor of g.players.values())g.vote(survivor.id,0);
        assert.equal(g.phase, 'victory');
        assert.equal(g.completedBossIds.size, 16);
        break;
      }
      g = Game.restoreOffline(g.offlineCheckpoint()!);
      finishBossDefeat(g);
      g.phaseEnds = g.tick;
      g.step();
      assert.equal(new Set(g.contractCards.map((c) => c.bossId)).size, 3);
      assert(g.contractCards.every((c) => !seen.has(c.bossId!)));
      for (let guard = 0; guard < 5 && g.phase !== 'combat'; guard++) {
        g.phaseEnds = g.tick;
        g.step();
      }
    }
  }
});
test('clock freeze and restart updates overwrite the same projectile identities for network presentation', () => {
  const g = new Game({ openingBossId: 'clockmender', maxPlayers: 1 }),
    p = g.addPlayer('p', 'Clock', 'soldier');
  g.start();
  p.invulnerableUntil = 1e9;
  g.boss.deadline = 1e9;
  let clock: Extract<DistrictCue, {kind:'district-clock-ring'}> | undefined;
  for(let i=0;i<370&&!clock;i++){
    g.step();
    clock=g.director.district.cues().find(c=>c.kind==='district-clock-ring');
  }
  assert(clock);
  advance(g,clock.stop-g.combatTick);
  const frozen = [...g.shots.values()].filter((s) => s.vx === 0 && s.vy === 0);
  assert(frozen.length > 0);
  const id = frozen[0].id;
  assert(
    g
      .drainEvents()
      .some(
        (e) => e.type === 'shots' && e.shots.some((s) => s.id === id && s.vx === 0 && s.vy === 0),
      ),
  );
  advance(g, clock.restart-g.combatTick);
  assert(g.shots.get(id));
  assert(Math.hypot(g.shots.get(id)!.vx, g.shots.get(id)!.vy) > 120);
  assert(
    g
      .drainEvents()
      .some(
        (e) =>
          e.type === 'shots' && e.shots.some((s) => s.id === id && Math.hypot(s.vx, s.vy) > 120),
      ),
  );
});
test('engine core projectile transfers one boosted hit rather than also damaging its invisible body', () => {
  const g = new Game({ openingBossId: 'engine', maxPlayers: 1 }),
    p = g.addPlayer('p', 'Core', 'soldier');
  g.start();
  p.invulnerableUntil = 1e9;
  g.boss.deadline = 1e9;
  advance(g, 300);
  const core = g.director.district.weakPoints().find((p) => p.role === 'core')!;
  assert(core);
  g.boss.staggerUntil = 1e9;
  const before = g.boss.health,
    credit = p.damageDealt;
  const shot: Shot = {
    id: 900000,
    owner: p.id,
    x: core.x,
    y: core.y + 100,
    vx: 0,
    vy: -12000,
    radius: 3,
    damage: 10,
    pierce: 1,
    expires: 10000,
  };
  g.shots.set(shot.id, shot);
  g.step();
  assert(Math.abs(before - g.boss.health - 16) < 1e-8);
  assert(Math.abs(p.damageDealt - credit - 16) < 1e-8);
});
test('ice and seal prediction deep-copy terrain state and match the authority through a dodge', () => {
  for (const id of ['ice-custodian', 'ledger-leech'] as const) {
    const g = new Game({ openingBossId: id, maxPlayers: 1 }),
      p = g.addPlayer('p', 'Terrain', 'soldier');
    g.start();
    p.invulnerableUntil = 1e9;
    if(id==='ice-custodian'){
      for(let n=0;n<500&&!g.director.district.cues().some(c=>c.kind==='district-area'&&c.style==='ice'&&c.at<=g.combatTick);n++)g.step();
    }else {
      advance(g,110);
      g.boss.staggerUntil=1e9;
    }
    const cue = g.director
      .cues()
      .find(
        (c) => c.kind === 'district-area' && (c.style === 'ice' || c.style === 'seal'),
      ) as DistrictArea;
    assert(cue);
    p.x = cue.x;
    p.y = cue.y;
    const prediction = new Prediction(),
      view = viewOf(g, p.id);
    prediction.acknowledge(view, p.id);
    assert.notEqual(prediction.player!.terrain, view.players[0].terrain);
    for (let sequence = 1; sequence <= 30; sequence++) {
      const input = { ...idleInput(), sequence, moveX: 1, dodge: sequence === 15 };
      prediction.submit(input, viewOf(g, p.id));
      g.submitInput(p.id, input);
      g.step();
      assert(Math.abs(prediction.player!.x - p.x) < 1e-7);
      assert(Math.abs(prediction.player!.y - p.y) < 1e-7);
    }
  }
});

test('every Pilgrimage identity executes all Normal/Brutal phases on actual maps and clears signatures at victory', () => {
  for (const id of districtBossIds)
    for (const brutal of [false, true]) {
      const lobby = new Game({
        mode: 'endless',
        maxPlayers: 1,
        openingBossId: id,
        openingArenaId: 'sunken-chapel',
      });
      lobby.addPlayer('p', 'Mara', 'soldier');
      const save = lobby.offlineCheckpoint()!;
      save.selectedContract.variant = brutal ? 'brutal' : 'normal';
      const g = Game.restoreOffline(save);
      g.start();
      [...g.players.values()][0].invulnerableUntil = 1e9;
      g.boss.deadline = 1e9;
      const phases = brutal ? 4 : 3;
      for (let phase = 0; phase < phases; phase++) {
        if (phase) {
          g.boss.health =
            g.boss.maxHealth * (brutal ? [1, 0.74, 0.49, 0.24][phase] : [1, 0.74, 0.39][phase]);
          g.step();
          assert.equal(g.boss.phase, phase);
          assert.equal(g.accord,null);
          g.step();
        }
        // Existing scores finish naturally; require a fresh signature within its bounded recovery.
        const prior = new Set(g.director.cues().map(c => c.id));
        const budget = Math.max(180,g.director.district.nextSignatureAt-g.combatTick+90);
        assert(budget<=3000,'Unbounded signature recovery');
        let observed = false;
        for (let tick = 0; tick < budget; tick++) {
          g.step();
          observed ||= g.director.cues().some((c) => c.kind.startsWith('district-') && !prior.has(c.id));
        }
        assert(observed, id + ' did not execute its signature in phase ' + phase);
      }
      assert.equal(
        [...g.shots.values()].filter((s) => s.owner === 'hostile').length <=
          data.rules.maximumHostileProjectiles,
        true,
      );
      g.boss.health = 0;
      g.step();
      assert.equal(g.director.cues().length, 0);
      assert.equal(g.minions.actors.size, 0);
    }
});

test('local protocol-9 Midnight saves migrate but cannot claim a Pilgrimage identity or route', () => {
  const g = new Game({ mode: 'standard', maxPlayers: 1 });
  g.addPlayer('p', 'Old', 'engineer');
  const old = g.offlineCheckpoint()!;
  old.protocolVersion = 9;
  assert.equal(Game.restoreOffline(old).offlineCheckpoint()!.protocolVersion, PROTOCOL);
  const wrongRoute = structuredClone(old);
  wrongRoute.settings.mode = 'long';
  assert.throws(() => Game.restoreOffline(wrongRoute));
  const wrongBoss = structuredClone(old);
  wrongBoss.settings.openingBossId = 'pallbearer';
  assert.throws(() => Game.restoreOffline(wrongBoss));
  const wrongHistory = structuredClone(old);
  wrongHistory.completedBossIds = ['engine'];
  assert.throws(() => Game.restoreOffline(wrongHistory));
});

test('signature positions copy only coordinates from rich actors and retain numeric cue IDs', () => {
  for (const id of districtBossIds) {
    const f = fixture(id);
    Object.assign(f.c.boss, { id, health: 1000, privateField: 'must not be copied' });
    f.cast();
    assert(
      f.d.cues().every((c) => Number.isSafeInteger(c.id)),
      id,
    );
    assert(!JSON.stringify(f.d.cues()).includes('privateField'), id);
  }
});

test('new health mutations produce consistent live and restorable authoritative boundaries', () => {
  const g = new Game({ maxPlayers: 1 }),
    p = g.addPlayer('p', 'Boundary', 'soldier');
  g.start();
  g.boss.health = 0;
  g.step();
  g.mutationCards = ['glass-pact'];
  finishBossDefeat(g);
  g.phaseEnds = g.tick;
  g.step();
  assert.equal(g.phase, 'contractVote');
  assert.equal(p.maxHealth, 55);
  assert(p.health <= p.maxHealth);
  const restored = Game.restoreAuthoritative(g.authoritativeCheckpoint());
  assert.equal(restored.players.get(p.id)!.maxHealth, p.maxHealth);
  assert.equal(restored.players.get(p.id)!.health, p.health);
});
test('A destroyed drone removes its airborne shots while the other two still own their projectiles', () => {
  const f=fixture('spore-beekeeper');
  f.cast();
  for(let n=1;n<=300&&!f.d.weakPoints().length;n++)f.step(n);
  const drone=prop(f,'drone'), hive=f.d.cues().find(cue=>cue.kind==='district-hive-score');
  assert(hive);
  f.step(hive.at+15);
  const before=f.shots.length;
  assert(before>=6&&before<=15);
  f.d.hit(drone.id,55,f.c.tick);
  f.step(f.c.tick+1);
  assert(f.shots.length<before&&f.shots.length>0);
});
