import assert from 'node:assert/strict';
import test from 'node:test';
import { foldedStride, foldVolley, clearFoldFloor, reflectedVelocity } from '../src/shared/folded-floor.ts';
import { FoldedMan, foldedRules } from '../src/shared/folded-man.ts';
import type { SignatureContext } from '../src/shared/boss-director.ts';
import { distance } from '../src/shared/geometry.ts';
import { DT, type Shot, type Vec } from '../src/shared/protocol.ts';
import { foldedGuide, foldedHint } from '../src/client/folded-text.ts';
import { foldedFrame } from '../src/client/folded-presentation.ts';
import { isBellSound } from '../src/client/bell-sound.ts';

const origin = { x: 800, y: 400 }, spectator = { x: 800, y: 710 };
const floor = { bounds: { x: 0, y: 0, width: 1600, height: 1000 }, obstacles: [] };
function encounter(variant: 'normal' | 'brutal' | 'crazed' = 'normal', phase = 0) {
  let serial = 0;
  const shots: Shot[] = [], sounds: string[] = [];
  const actor = (id: string) => ({ id, ...spectator, oldX: spectator.x, oldY: spectator.y, connected: true });
  const c: SignatureContext = { ...floor, tick: 0, bossId: 'folded-man', boss: { ...origin }, radius: 58,
    brutal: variant !== 'normal', variant, phase, targets: [actor('solo')], id: () => ++serial,
    damageScale: 1, damage: () => {}, spawnRat: () => {}, cueSound: key => sounds.push(key),
    emitControlled: (point, angle, speed, damage, radius) => {
      const shot: Shot = { ...point, id: ++serial, owner: 'hostile', vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
        expires: c.tick + 400, damage, radius, pierce: 0 };
      shots.push(shot);
      return shot.id;
    } };
  const boss = new FoldedMan();
  const step = (until: number) => { while (c.tick < until) { c.tick++; boss.step(c); } };
  const fan = () => boss.cues().find(cue => cue.style === 'fan');
  const open = () => boss.cues().find(cue => cue.style === 'opening');
  boss.cast(c, c.targets[0]);
  for (let now = 1; !fan() && now <= 50; now++) step(now);
  const first = fan();
  assert(first?.seam);
  return { boss, c, first: { ...first, seam: first.seam }, actor, step, fan, open, shots, sounds };
}

test('A Folded Man seam has an exact rebound direction, a reachable refuge and legal lanes', () => {
  const lava = { x: 1120, y: 383, radius: 43 };
  const terrain = { ...floor, obstacles: [{ x: 892, y: 320, width: 78, height: 74 }], hazardCircles: [lava] };
  const fan = foldVolley(terrain, origin, spectator, 3, .35, 7);
  assert(fan?.seam && fan.paths.length >= 3);
  const { from, to, safe } = fan.seam;
  assert(clearFoldFloor(terrain, from, to, 7));
  assert(clearFoldFloor(terrain, spectator, safe, 9));
  assert(clearFoldFloor(terrain, safe, safe, foldedRules.refuge));
  for (const { angle, bank, end } of fan.paths) {
    assert(bank && clearFoldFloor(terrain, origin, bank, 5) && clearFoldFloor(terrain, bank, end, 5));
    assert(Math.abs((bank.x - from.x) * (to.y - from.y) - (bank.y - from.y) * (to.x - from.x)) < 1e-6);
    const reflected = reflectedVelocity({ x: Math.cos(angle), y: Math.sin(angle) }, fan.seam);
    const reach = distance(bank, end);
    assert(distance({ x: bank.x + reflected.x * reach, y: bank.y + reflected.y * reach }, end) < 1e-6);
  }
});

test('A narrow passage uses a clipped straight volley and a legal sidestep', () => {
  const terrain = { bounds: { x: 0, y: 0, width: 126, height: 700 }, obstacles: [
    { x: 0, y: 323, width: 25, height: 87 }, { x: 91, y: 380, width: 35, height: 45 },
  ], hazardCircles: [{ x: 60, y: 513, radius: 16 }] };
  const from = { x: 61, y: 160 }, target = { x: 61, y: 309 };
  const fan = foldVolley(terrain, from, target, 3, 0, 5);
  assert(fan && !fan.seam && fan.paths.length > 0);
  assert(clearFoldFloor(terrain, target, fan.flank, 9));
  assert(fan.paths.some(path => distance(from, path.end) < 475));
  for (const path of fan.paths) {
    assert(!path.bank && clearFoldFloor(terrain, from, path.end, 5));
  }
});

test('The walking cast fixes the real launch point and completes its old tell across a phase change', () => {
  const f = encounter('brutal');
  assert(distance(f.first.origin, origin) > 60);
  assert.equal(f.first.at - f.first.bornAt, 51);
  f.c.phase = 3;
  f.c.targets[0].x += 21;
  f.step(f.first.at - 1);
  assert.deepEqual(f.fan(), f.first);
  assert.equal(f.shots.length, 0);
  f.step(f.first.at);
  assert.equal(f.shots.length, f.first.paths.length);
  assert(f.shots.every(shot => distance(shot, f.first.origin) === 0));
  f.step(f.first.at + 12);
  assert.equal(f.shots.length, f.first.paths.length);
  for (let now = f.first.at + 13; f.fan()?.beat !== 1 && now < f.first.until + 60; now++) f.step(now);
  const next = f.fan();
  assert(next && next.beat === 1 && next.bornAt >= f.first.until);
  assert.equal(next.at - next.bornAt, 42);
  assert(distance(next.origin, f.first.origin) >= 65);
  const distant = { x: 1350, y: 850 };
  const walls = [{ x: 946, y: 509, width: 106, height: 94 }];
  const pit = { x: 891, y: 459, radius: 20 };
  const ground = { ...f.c, boss: { x: 800, y: 360 }, obstacles: walls, hazardCircles: [pit] };
  const destination = foldedStride(ground, distant, 0, true);
  assert(destination && clearFoldFloor(ground, ground.boss, destination, ground.radius));
  assert(distance(ground.boss, destination) >= 32 && distance(ground.boss, destination) <= 222);
});

test('Only one owned shot changes direction at its bank and finishes at its advertised endpoint', () => {
  const f = encounter();
  f.step(f.first.at);
  const index = f.first.paths.findIndex(path => !!path.bank);
  const path = f.first.paths[index], shot = { ...f.shots[index] };
  assert(path.bank);
  const from = { x: shot.x, y: shot.y };
  const candidate = { x: shot.x + 2 * (path.bank.x - shot.x), y: shot.y + 2 * (path.bank.y - shot.y) };
  assert(!f.boss.limitShot({ ...shot, id: -1 }, from, candidate));
  assert(!f.boss.limitShot({ ...shot, owner: 'solo' }, from, candidate));
  assert.equal(f.boss.limitShot(shot, from, { x: from.x + shot.vx * DT, y: from.y + shot.vy * DT }), undefined);
  const bank = f.boss.limitShot(shot, from, candidate);
  assert(bank?.velocity && !bank.end);
  assert.deepEqual(candidate, path.bank);
  assert(Math.abs(Math.hypot(bank.velocity.x, bank.velocity.y) - foldedRules.launchSpeed) < 1e-7);
  const end = { x: path.end.x + bank.velocity.x * DT, y: path.end.y + bank.velocity.y * DT };
  assert.deepEqual(f.boss.limitShot(shot, path.bank, end), { end: true });
  assert.deepEqual(end, path.end);
  f.boss.forgetShot(shot.id);
  assert.equal(f.boss.limitShot(shot, path.bank, end), undefined);
});

test('Interruptions cancel unreleased folds and preserve the warned geometry of a shot already in flight', () => {
  const uncast = encounter();
  uncast.boss.interrupt(uncast.c.tick);
  uncast.step(uncast.first.at + 1);
  assert.equal(uncast.shots.length, 0);
  assert.equal(uncast.fan(), undefined);
  const f = encounter();
  f.step(f.first.at);
  f.boss.interrupt(f.c.tick);
  assert.deepEqual(f.fan(), f.first);
  const index = f.first.paths.findIndex(path => !!path.bank);
  const shot = f.shots[index], bank = f.first.paths[index].bank!;
  const next = { x: bank.x + shot.vx * DT, y: bank.y + shot.vy * DT };
  assert(f.boss.limitShot(shot, shot, next)?.velocity);
  assert.deepEqual(next, bank);
  f.step(f.first.until + 1);
  assert.equal(f.fan(), undefined);
  assert.equal(f.open(), undefined);
});

test('Only a living human holding refuge continuously earns the short team opening', () => {
  const results: { tick: number; multiplier: number }[] = [];
  for (const mode of ['hold', 'split', 'retinue', 'left'] as const) {
    const f = encounter();
    const player = f.c.targets[0], inside = { ...f.first.seam.safe };
    if (mode === 'retinue') {
      const companion = f.actor('retinue:52');
      f.c.targets.push(Object.assign(companion, inside));
    } else Object.assign(player, inside);
    if (mode === 'split') {
      f.step(f.first.at + 6);
      f.c.targets = [];
      f.step(f.first.at + 7);
      f.c.targets = [player];
      f.step(f.first.at + foldedRules.holdTicks + 1);
      Object.assign(player, spectator);
    } else if (mode === 'left') {
      f.step(f.first.at + foldedRules.holdTicks);
      Object.assign(player, { connected: false });
    }
    f.step(f.first.until + 10);
    const open = f.open();
    if (mode !== 'hold') { assert.equal(open, undefined, mode); continue; }
    assert(open && open.until - open.at === 81);
    assert.equal(f.boss.multiplier(open.at), 1.35);
    assert.deepEqual({ x: open.x, y: open.y }, f.c.boss);
    assert.equal(f.boss.multiplier(open.until), 1);
    assert(f.boss.nextSignatureAt > open.until);
    results.push({ tick: open.at, multiplier: open.multiplier });
  }
  assert.equal(results.length, 1);
});

test('Fold presentation keeps timed guidance, static reduced-motion poses and three distinct registered sounds', () => {
  const f = encounter();
  assert.equal(foldedFrame(f.boss.cues(), f.first.at, true), 0);
  assert.equal(foldedFrame(f.boss.cues(), f.first.at - 1, false), 4);
  assert.equal(foldedFrame(f.boss.cues(), f.first.at, false), 5);
  assert.match(foldedHint('en', f.first.at - 1, f.boss.cues()), /refuge/);
  assert.match(foldedHint('en', f.first.bornAt - 1, f.boss.cues()), /dashed/);
  const guides = ['en','ar','bn','de','es','fr','hi','id','ja','ko','pt-BR','ru','ur','zh-Hans','zh-Hant'].map(foldedGuide);
  assert.equal(new Set(guides).size, 15);
  assert(guides.every(guide => guide.length > 30));
  for (const sound of ['fold-mark', 'fold-return', 'fold-open']) assert(isBellSound(sound));
});
