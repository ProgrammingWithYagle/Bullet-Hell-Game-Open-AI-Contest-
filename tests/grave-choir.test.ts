import assert from 'node:assert/strict';
import test from 'node:test';
import { choirNote, choirRayDistance, clearChoirFloor } from '../src/shared/choir-floor.ts';
import { GraveChoir, choirRules } from '../src/shared/grave-choir.ts';
import type { SignatureContext } from '../src/shared/boss-director.ts';
import { distance } from '../src/shared/geometry.ts';
import { choirFrame } from '../src/client/choir-presentation.ts';
import { choirGuide, choirHint } from '../src/client/choir-text.ts';
import { isBellSound } from '../src/client/bell-sound.ts';

const bounds = { x: 100, y: 65, width: 1350, height: 850 };
const initial = { x: 780, y: 322 }, aim = { x: 785, y: 671 };
function encounter(variant: 'normal' | 'brutal' | 'crazed' = 'normal', phase = 0) {
  const choir = new GraveChoir(), sounds: string[] = [], hits: { id: string; amount: number }[] = [];
  let serial = 0;
  const c: SignatureContext = { bossId: 'choir', boss: { ...initial }, radius: 58, bossMaximumHealth: 1000,
    bounds, obstacles: [], hazardCircles: [], tick: 0, phase, brutal: variant !== 'normal', variant,
    damageScale: variant === 'normal' ? 1 : 2, id: () => ++serial, spawnRat: () => {},
    targets: [{ id: 'solo', ...aim, oldX: aim.x, oldY: aim.y }], cueSound: key => sounds.push(key),
    damage: (id, amount) => hits.push({ id, amount }) };
  const step = (until: number) => { while (c.tick < until) { c.tick++; choir.step(c); } };
  const note = () => choir.cues().find(cue => cue.kind === 'service-choir-note');
  const silence = () => choir.cues().find(cue => cue.kind === 'service-choir-silence');
  const voices = () => choir.cues().filter(cue => cue.kind === 'service-choir-voice');
  const untilNote = (after = 0, limit = 400) => {
    for (let t = c.tick + 1; t <= limit; t++) {
      step(t);
      const next = note();
      if (next && next.id !== after) return next;
    }
    assert.fail('The next singer never warned.');
  };
  choir.prepare(c);
  const starting = voices();
  choir.cast(c, c.targets[0]);
  return { choir, c, voices, starting, hits, sounds, step, note, silence, untilNote };
}

test('Each Grave Choir body deploys on legal floor, walks independently and names the actual beam origin', () => {
  const f = encounter();
  const note = f.untilNote();
  assert.equal(f.starting.length, 3);
  assert.equal(f.voices().length, 3);
  assert(f.starting.every(voice => voice.health === 340 && voice.radius === 24 && f.choir.owns(voice.id)));
  assert(f.voices().every(voice => clearChoirFloor(f.c, voice, voice, voice.radius)));
  const moved = f.voices().filter(voice => distance(voice, f.starting.find(prior => prior.id === voice.id)!) > 20);
  assert.equal(moved.length, 1);
  assert.equal(moved[0].id, note.voiceId);
  assert.equal(distance(moved[0], {x: note.rays[0].x1, y: note.rays[0].y1}), 0);
  assert.equal(note.at - note.bornAt, 51);
});

test('An obstructed chord clips both edges and still leaves a body-clear escape', () => {
  const floor = { bounds, obstacles: [{ x: 805, y: 539, width: 111, height: 105 }],
    hazardCircles: [{ x: 648, y: 610, radius: 32 }] };
  const source = { x: 760, y: 374 }, target = { x: 772, y: 610 };
  const plan = choirNote(floor, source, target, 24, true, 1);
  assert(plan && plan.rays.length === 2);
  assert(clearChoirFloor(floor, target, plan.escape, 9));
  for (const line of plan.rays) {
    const end = { x: line.x2, y: line.y2 };
    assert(clearChoirFloor(floor, source, end, line.width / 2));
    assert(choirRayDistance(plan.escape, line) >= line.width / 2 + 17);
  }
  assert(plan.rays.some(line => distance(source, { x: line.x2, y: line.y2 }) < 280));
});

test('Wrong-body damage leaves a warned note intact while accumulated damage to its owning singer cuts it', () => {
  const f = encounter();
  const note = f.untilNote(), backup = f.voices().find(p => p.id !== note.voiceId)!;
  f.choir.hit(backup.id, 70, f.c.tick);
  assert.deepEqual(f.note(), note);
  assert.equal(f.choir.hit(note.voiceId, 20, f.c.tick), 20);
  assert.equal(f.note()!.interrupted, 20);
  assert(!f.note()!.cutAt);
  f.step(f.c.tick + 1);
  f.choir.hit(note.voiceId, 22, f.c.tick);
  assert.equal(f.note()!.cutAt, f.c.tick);
  const answer = f.untilNote(note.id);
  assert.notEqual(answer.voiceId, note.voiceId);
  assert(!answer.lead && !answer.cutAt && answer.at - answer.bornAt === 44);
  assert.equal(f.voices().find(p => p.id === note.voiceId)!.health, 298);
});

test('One Crazed chord applies one swept hit to each touched actor through a phase transition', () => {
  const f = encounter('crazed');
  const note = f.untilNote();
  assert.equal(note.rays.length, 2);
  const { x1, y1, x2, y2 } = note.rays[0], u = .14;
  const center = { x: x1 + (x2 - x1) * u, y: y1 + (y2 - y1) * u };
  f.c.phase = 2;
  f.step(note.at - 1);
  assert.deepEqual(f.note(), note);
  assert.deepEqual(f.hits, []);
  const n = Math.atan2(y2 - y1, x2 - x1) + Math.PI / 2;
  const actor = f.c.targets[0];
  Object.assign(actor, { x: center.x + 42 * Math.cos(n), y: center.y + 42 * Math.sin(n),
    oldX: center.x - 42 * Math.cos(n), oldY: center.y - 42 * Math.sin(n) });
  f.step(note.until - 1);
  assert.deepEqual(f.hits, [{ id: actor.id, amount: choirRules.chordDamage * 2 }]);
});

test('Only a stopped lead earns silence, and the real capped damage is applied to the remaining voice once', () => {
  const f = encounter(), lead = f.untilNote();
  f.choir.hit(lead.voiceId, lead.threshold, f.c.tick);
  const reply = f.untilNote(lead.id), last = f.untilNote(reply.id);
  assert.notEqual(reply.voiceId, last.voiceId);
  assert(!f.silence());
  f.step(last.until + 12);
  const silence = f.silence();
  assert(silence && silence.until - silence.at === 87 && silence.multiplier === 1.35);
  const id = reply.voiceId, prior = f.voices().find(row => row.id === id)!.health;
  assert.equal(f.choir.hit(id, 20, f.c.tick), 27);
  assert.equal(f.voices().find(row => row.id === id)!.health, prior - 27);
  f.step(silence.until);
  assert.equal(f.choir.hit(id, 20, f.c.tick), 20);
  const other = encounter(), normalLead = other.untilNote(), ordinaryAnswer = other.untilNote(normalLead.id);
  other.choir.hit(ordinaryAnswer.voiceId, ordinaryAnswer.threshold, other.c.tick);
  const ending = other.untilNote(ordinaryAnswer.id);
  other.step(ending.until + 12);
  assert.equal(other.silence(), undefined);
});

test('Silenced performers do not respawn, and resizing a roster prorates the same wounds and owned IDs', () => {
  const f = encounter('brutal'), note = f.untilNote();
  f.choir.hit(note.voiceId, 1000, f.c.tick);
  const survivor = f.voices().find(row => row.id !== note.voiceId)!;
  f.choir.hit(survivor.id, 63, f.c.tick);
  f.choir.rescale(1500);
  f.choir.reset(false);
  assert(!f.note() && !f.silence());
  assert.equal(f.choir.weakPoints().length, 2);
  const after = f.voices().find(row => row.id === survivor.id)!;
  assert.equal(after.maxHealth, 510);
  assert.equal(after.health, (340 - 63) * 1.5);
  assert(f.voices().some(row => row.id === note.voiceId && row.health === 0));
  f.choir.reset(true);
  assert.equal(f.voices().length, 0);
});

test('Meaningful Grave Choir guidance survives reduced motion and uses registered effects', () => {
  const f = encounter(), note = f.untilNote();
  const voice = f.voices().find(row => row.id === note.voiceId)!;
  assert.equal(choirFrame(voice, f.choir.cues(), note.at - 1, true), 0);
  assert.equal(choirFrame(voice, f.choir.cues(), note.at - 1, false), 4);
  assert.match(choirHint('en', note.at - 1, f.choir.cues()), /lead singer/);
  const all = ['en','ar','bn','de','es','fr','hi','id','ja','ko','pt-BR','ru','ur','zh-Hans','zh-Hant'];
  assert.equal(new Set(all.map(choirGuide)).size, 15);
  for (const sound of ['choir-move','choir-cast','choir-silence']) assert(isBellSound(sound));
});
