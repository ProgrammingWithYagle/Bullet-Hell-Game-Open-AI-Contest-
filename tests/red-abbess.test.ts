import assert from 'node:assert/strict';
import test from 'node:test';
import { abbessArcIsClear, abbessRefuges, abbessRingContact, clearAbbessFloor, ringRadius } from '../src/shared/abbess-floor.ts';
import { RedAbbess, abbessRules, refugeCenter } from '../src/shared/red-abbess.ts';
import type { SignatureContext } from '../src/shared/boss-director.ts';
import { distance, segmentCircle } from '../src/shared/geometry.ts';
import { abbessFrame } from '../src/client/abbess-presentation.ts';
import { abbessGuide, abbessHint } from '../src/client/abbess-text.ts';
import { isBellSound } from '../src/client/bell-sound.ts';

const bounds = { x: 80, y: 60, width: 1440, height: 880 };
const origin = { x: 800, y: 304 }, target = { x: 795, y: 680 };
const standing = (id: string) => ({ id, ...target, oldX: target.x, oldY: target.y, connected: true });
function fight(variant: 'normal' | 'brutal' | 'crazed' = 'normal', phase = 0) {
  let id = 0;
  const abbess = new RedAbbess(), hurt: { target: string; amount: number }[] = [], sounds: string[] = [];
  const actor = standing('human');
  const c: SignatureContext = { bounds, boss: { ...origin }, bossId: 'red-abbess', radius: 58, tick: 0, phase,
    damageScale: 1, variant, brutal: variant !== 'normal', targets: [actor], obstacles: [], hazardCircles: [], interactors: [],
    damage: (target, amount) => hurt.push({ target, amount }), spawnRat: () => {}, id: () => ++id, cueSound: key => sounds.push(key) };
  const step = (until: number) => { while (c.tick < until) { c.tick++; abbess.step(c); } };
  const wave = () => abbess.cues().find(cue => cue.kind === 'service-abbess-wave');
  const sites = () => abbess.cues().filter(cue => cue.kind === 'service-abbess-refuge');
  const open = () => abbess.cues().find(cue => cue.kind === 'service-abbess-open');
  function waitWave(previous = 0) {
    for (let n = 0; n < 220; n++) {
      step(c.tick + 1);
      const cue = wave();
      if (cue && cue.id !== previous) return cue;
    }
    assert.fail('The next Abbess wave did not warn.');
  }
  abbess.cast(c, actor);
  return { c, abbess, actor, step, wave, sites, open, hurt, sounds, waitWave };
}

test('Both sanctuary bodies have a reachable route outside masonry and lava and never cross one another', () => {
  const floor = { bounds, obstacles: [{ x: 711, y: 532, width: 60, height: 70 }],
    hazardCircles: [{ x: 938, y: 680, radius: 31 }] };
  const all = abbessRefuges(floor, origin, target, 1, true);
  assert.deepEqual(all.map(site => site.role), ['mercy', 'vigil']);
  const [mercy, vigil] = all;
  assert.equal(mercy.radius, 52);
  assert.equal(vigil.radius, 43);
  for (const site of all) {
    assert(clearAbbessFloor(floor, site.from, site.to, site.radius));
    assert(clearAbbessFloor(floor, target, site.to, 9));
  }
  assert(distance(vigil.from, vigil.to) > 30);
  assert.equal(segmentCircle({ x: vigil.from.x - mercy.from.x, y: vigil.from.y - mercy.from.y },
    { x: vigil.to.x - mercy.to.x, y: vigil.to.y - mercy.to.y }, { x: 0, y: 0 }, mercy.radius + vigil.radius), null);
});

test('A walked warning locks the damage origin and both refuges before the first inward wave', () => {
  const f = fight();
  const wave = f.waitWave();
  assert(wave.inner && wave.start > wave.end && wave.at - wave.bornAt === 54);
  assert(distance(f.c.boss, origin) > 55 && distance(wave, f.c.boss) === 0);
  const [site] = f.sites();
  f.step(wave.at - 1);
  assert(f.hurt.length === 0 && f.sites()[0].id === site.id);
  const moving = f.sites()[0];
  assert.deepEqual({ x: moving.x, y: moving.y }, refugeCenter(site, wave.at - 1));
  f.step(wave.at);
  assert.deepEqual(f.wave(), wave);
  for (const current of f.sites()) assert.deepEqual({ x: current.x, y: current.y }, current.to);
  assert.equal(ringRadius(wave, wave.fullAt), wave.end);
});

test('The body and guide share radial cover and fast crossings cannot pass an open arc for free', () => {
  const floor = { bounds, obstacles: [{ x: 900, y: 274, width: 60, height: 110 }], hazardCircles: [] };
  const wave = { x: 800, y: 320, at: 10, fullAt: 40, start: 60, end: 360, width: 24 };
  const behind = { x: 1000, y: 320 }, unguarded = { x: 600, y: 320 };
  assert(!abbessArcIsClear(floor, wave, behind, 12));
  assert(abbessArcIsClear(floor, wave, unguarded, 12));
  assert(!abbessRingContact(floor, wave, behind, behind, 24, () => false));
  assert(abbessRingContact(floor, wave, { x: 575, y: 320 }, { x: 626, y: 320 }, 24, () => false));
  assert(!abbessRingContact(floor, wave, unguarded, unguarded, 24, () => true));
  const nearEdge = { x: 989, y: 364 };
  assert(!abbessRingContact(floor, wave, nearEdge, nearEdge, 23, () => false));
});

test('The mercy circle shelters its occupants while the wave can still hit another living target once', () => {
  const f = fight(), wave = f.waitWave(), mercy = f.sites().find(site => site.role === 'mercy')!;
  const other = standing('elsewhere');
  const dx = target.x - wave.x, dy = target.y - wave.y, len = Math.hypot(dx, dy);
  Object.assign(other, { x: wave.x - dx / len * 160, y: wave.y - dy / len * 160 });
  other.oldX = other.x; other.oldY = other.y;
  Object.assign(f.actor, { ...mercy.to, oldX: mercy.to.x, oldY: mercy.to.y });
  f.c.targets.push(other);
  f.step(wave.fullAt + 17);
  assert.deepEqual(f.hurt, [{ target: other.id, amount: abbessRules.normalDamage }]);
  assert.equal(f.open(), undefined);
});

test('Vigil progress requires one uninterrupted living human and earns a finite team opening', () => {
  for (const mode of ['human', 'retinue', 'shared', 'departed', 'idle', 'firing'] as const) {
    const f = fight(), wave = f.waitWave(), vigil = f.sites().find(site => site.role === 'vigil')!;
    const first = mode === 'retinue' ? standing('retinue:9') : f.actor;
    const second = standing('second');
    if (mode === 'retinue' || mode === 'shared') f.c.targets.push(mode === 'retinue' ? first : second);
    for (const actor of [first, second]) Object.assign(actor, { ...vigil.to, oldX: vigil.to.x, oldY: vigil.to.y });
    if (mode === 'firing') Object.assign(first, { input: { fire: true } });
    f.c.interactors = mode === 'idle' ? [] : [first.id];
    f.step(wave.at - 1);
    assert.equal(f.sites().find(site => site.role === 'vigil')!.progress, 0);
    if (mode === 'shared') {
      f.step(wave.at + 14);
      f.c.interactors = [second.id];
      f.step(wave.at + 29);
      f.c.interactors = [];
    }
    if (mode === 'departed') { f.step(wave.at + 30); first.connected = false; }
    f.step(wave.fullAt + 20);
    const opening = f.open();
    if (mode !== 'human') { assert.equal(opening, undefined, mode); continue; }
    assert(opening && opening.until - opening.at === 93);
    assert.equal(f.abbess.multiplier(opening.at), 1.4);
    assert.equal(f.abbess.multiplier(opening.until), 1);
    assert.equal(distance(opening, f.c.boss), 0);
    assert(f.sounds.includes('abbess-vigil'));
  }
});

test('Brutal and Crazed lock different first wave directions and let committed tells finish across phases', () => {
  for (const variant of ['brutal', 'crazed'] as const) {
    const f = fight(variant), first = f.waitWave();
    assert.equal(first.inner, variant === 'brutal');
    f.c.phase = 3;
    f.step(first.at - 1);
    assert.deepEqual(f.wave(), first);
    f.step(first.until);
    const another = f.waitWave(first.id);
    assert.notEqual(another.inner, first.inner);
    assert.equal(another.at - another.bornAt, 45);
    assert(another.bornAt > first.until && distance(first, another) > 22);
  }
});

test('Presentation retains the refuge and warning help with reduced motion and registered wave cues', () => {
  const f = fight(), wave = f.waitWave();
  assert.match(abbessHint('en', wave.at, f.abbess.cues(), 'K / Gamepad 3'), /Interact.*K \/ Gamepad 3/);
  assert.equal(abbessFrame(f.abbess.cues(), wave.at, true), 0);
  assert.equal(abbessFrame(f.abbess.cues(), wave.at, false), 5);
  const all = ['en','ar','bn','de','es','fr','hi','id','ja','ko','pt-BR','ru','ur','zh-Hans','zh-Hant'];
  assert.equal(new Set(all.map(abbessGuide)).size, 15);
  for (const cue of ['abbess-gather','abbess-wave','abbess-vigil']) assert(isBellSound(cue));
});
