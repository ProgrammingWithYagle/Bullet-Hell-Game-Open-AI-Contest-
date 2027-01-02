import assert from 'node:assert/strict';
import test from 'node:test';
import { clearJudgeFloor, crossedVerdict, judgeSide, judgeStrikeContact, judgeVerdict } from '../src/shared/judge-floor.ts';
import { VesperJudge, judgeRules } from '../src/shared/vesper-judge.ts';
import type { SignatureContext } from '../src/shared/boss-director.ts';
import { distance } from '../src/shared/geometry.ts';
import type { Vec } from '../src/shared/protocol.ts';
import { judgeFrame } from '../src/client/judge-presentation.ts';
import { judgeGuide, judgeHint } from '../src/client/judge-text.ts';
import { isBellSound } from '../src/client/bell-sound.ts';

const bounds = { x: 80, y: 65, width: 1440, height: 875 };
const origin = { x: 800, y: 320 }, target = { x: 805, y: 706 };
const actor = (id: string) => ({ id, ...target, oldX: target.x, oldY: target.y, connected: true });
function fight(variant: 'normal' | 'brutal' | 'crazed' = 'normal') {
  const judge = new VesperJudge(), p = actor('human'), hits: { id: string; amount: number }[] = [], notes: string[] = [];
  let serial = 0;
  const c: SignatureContext = { boss: { ...origin }, bossId: 'vesper-judge', radius: 58, tick: 0, phase: 0, variant,
    brutal: variant !== 'normal', damageScale: 1, targets: [p], bounds, obstacles: [], hazardCircles: [],
    id: () => ++serial, damage: (id, amount) => hits.push({ id, amount }), spawnRat: () => {}, cueSound: key => notes.push(key) };
  const step = (until: number) => { while (c.tick < until) { c.tick++; judge.step(c); } };
  const mark = () => judge.cues().find(cue => cue.kind === 'service-judge-verdict');
  const opening = () => judge.cues().find(cue => cue.kind === 'service-judge-open');
  const next = (old = 0) => {
    for (let time = 0; time < 170; time++) {
      step(c.tick + 1);
      const cue = mark();
      if (cue && cue.id !== old) return cue;
    }
    assert.fail('No new verdict warning.');
  };
  judge.cast(c, p);
  return { judge, c, p, hits, notes, step, mark, opening, next };
}
const position = (p: ReturnType<typeof actor>, from: Vec, to = from) => Object.assign(p, { ...to, oldX: from.x, oldY: from.y });

test('A blocked preferred boundary rotates to offer a direct legal marked crossing', () => {
  const floor = { bounds, obstacles: [{ x: 728, y: 631, width: 37, height: 186 }],
    hazardCircles: [{ x: 775, y: 567, radius: 40 }] };
  const plan = judgeVerdict(floor, target, 0);
  assert(plan && plan.outline.length >= 3);
  assert(judgeSide(plan.escape.from, plan) >= 38 && judgeSide(plan.escape.to, plan) <= -58 + .000001);
  assert(clearJudgeFloor(floor, target, plan.escape.from, 9));
  assert(clearJudgeFloor(floor, plan.escape.from, plan.escape.to, plan.escape.width / 2));
  assert(crossedVerdict(plan.escape.from, plan.escape.to, plan));
});

test('Verdict outline and swept contact agree at an oblique edge and end away from the player', () => {
  const plan = judgeVerdict({ bounds, obstacles: [] }, target, .72);
  assert(plan && plan.outline.length >= 4);
  const beyond = { x: plan.line.x + plan.normal.x * (plan.depth + 29), y: plan.line.y + plan.normal.y * (plan.depth + 29) };
  assert(!judgeStrikeContact(beyond, beyond, plan));
  assert(!judgeStrikeContact(plan.escape.to, plan.escape.to, plan));
  assert(judgeStrikeContact(plan.escape.to, plan.escape.from, plan));
  const offset = plan.span + 25;
  const upperFrom = { x: plan.escape.from.x - plan.normal.y * offset, y: plan.escape.from.y + plan.normal.x * offset };
  const upperTo = { x: plan.escape.to.x - plan.normal.y * offset, y: plan.escape.to.y + plan.normal.x * offset };
  assert(!judgeStrikeContact(upperFrom, upperTo, plan));
  assert(!crossedVerdict(upperFrom, upperTo, plan));
});

test('The Judge walks before warning and leaves a committed verdict fixed through a phase change', () => {
  const f = fight('brutal'), cue = f.next();
  assert(distance(cue.origin, origin) > 45 && distance(cue.origin, f.c.boss) === 0);
  assert.equal(cue.at - cue.bornAt, 54);
  f.c.phase = 3;
  position(f.p, cue.escape.to);
  f.step(cue.at - 1);
  assert.deepEqual(f.mark(), cue);
  assert.equal(f.hits.length, 0);
  f.step(cue.until);
  const next = f.next(cue.id);
  assert.equal(next.at - next.bornAt, 45);
  assert(next.bornAt > cue.until);
  assert(distance(cue.normal, next.normal) > .1 && distance(cue.origin, next.origin) > 25);
});

test('One verdict hits a swept crossing once while a survivor already across stays safe', () => {
  const f = fight(), cue = f.next(), other = actor('safe');
  position(other, cue.escape.to);
  f.c.targets.push(other);
  f.step(cue.at - 1);
  position(f.p, cue.escape.from, cue.escape.to);
  f.step(cue.at);
  f.step(cue.until - 1);
  assert.deepEqual(f.hits, [{ id: f.p.id, amount: judgeRules.standardDamage }]);
});

test('Only a legal warned crossing by a living survivor earns reprieve after the sequence', () => {
  for (const mode of ['legal', 'pent', 'early', 'late', 'returned', 'reentered', 'retinue', 'disconnected'] as const) {
    const f = fight();
    const retinue = actor('retinue:15');
    if (mode === 'retinue') f.c.targets.push(retinue);
    const mark = f.next(), mover = mode === 'retinue' ? retinue : f.p;
    if (mode === 'early') position(mover, mark.escape.to);
    if (mode === 'pent') f.c.obstacles = [{ x: mark.line.x - 7, y: mark.line.y - 30, width: 14, height: 60 }];
    f.step(mark.at - (mode === 'late' ? 1 : 4));
    if (mode !== 'early') position(mover, mark.escape.from, mark.escape.to);
    f.step(f.c.tick + 1);
    position(mover, mode === 'returned' ? mark.escape.from : mark.escape.to);
    if (mode === 'reentered') {
      f.step(mark.at + 2);
      position(mover, mark.escape.to, mark.escape.from);
      f.step(f.c.tick + 1);
      position(mover, mark.escape.to);
    }
    if (mode === 'disconnected') mover.connected = false;
    f.step(mark.until + 16);
    const opening = f.opening();
    if (mode !== 'legal') { assert.equal(opening, undefined, mode); continue; }
    assert(opening && opening.until - opening.at === 84 && distance(opening, f.c.boss) < .001);
    assert.equal(f.judge.multiplier(opening.at), 1.4);
    assert.equal(f.judge.multiplier(opening.until), 1);
    assert(f.notes.includes('judge-reprieve'));
  }
});

test('Crazed opens on an angle and Brutal opens across a side on unobstructed floor', () => {
  const cunning = fight('crazed').next(), heavy = fight('brutal').next();
  assert(Math.abs(heavy.normal.y) < 1e-8);
  assert(Math.abs(cunning.normal.y) > .4);
});

test('Vesper Judge warning remains readable with reduced motion and registered sound effects', () => {
  const f = fight(), cue = f.next();
  assert.match(judgeHint('en', cue.at - 1, f.judge.cues()), /Cross through the arrows/);
  assert.equal(judgeFrame(f.judge.cues(), cue.at, true), 0);
  assert.equal(judgeFrame(f.judge.cues(), cue.at, false), 5);
  const locales = ['en','ar','bn','de','es','fr','hi','id','ja','ko','pt-BR','ru','ur','zh-Hans','zh-Hant'];
  assert.equal(new Set(locales.map(judgeGuide)).size, 15);
  for (const key of ['judge-warning','judge-strike','judge-reprieve']) assert(isBellSound(key));
});
