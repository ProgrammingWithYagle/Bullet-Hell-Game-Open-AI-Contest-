import assert from 'node:assert/strict';
import test from 'node:test';
import type { SignatureContext } from '../src/shared/boss-director.ts';
import { distance, segmentCircle } from '../src/shared/geometry.ts';
import { Pallbearer, pallbearerRules } from '../src/shared/pallbearer.ts';
import { alongCoffin, clearPallbearerFloor, coffinContact, coffinDistance, coffinLane, coffinRay,
  coffinShape, legalCoffinPose, legalCoffinTurn, pallbearerRoute } from '../src/shared/pallbearer-floor.ts';
import type { Vec } from '../src/shared/protocol.ts';
import { isBellSound } from '../src/client/bell-sound.ts';
import { pallbearerFrame } from '../src/client/pallbearer-presentation.ts';
import { pallbearerGuide, pallbearerHint } from '../src/client/pallbearer-text.ts';

const bounds = { x: 70, y: 60, width: 1460, height: 880 };
const origin = { x: 800, y: 261 }, target = { x: 802, y: 614 };
const body = (id: string) => ({ id, ...target, oldX: target.x, oldY: target.y, connected: true });
const place = (player: ReturnType<typeof body>, to: Vec, from = to) =>
  Object.assign(player, { ...to, oldX: from.x, oldY: from.y });

function fight(variant: 'normal' | 'brutal' | 'crazed' = 'normal', phase = 0) {
  const boss = new Pallbearer(), player = body('survivor'), hits: { id: string; amount: number }[] = [], sounds: string[] = [];
  const shots: { from: Vec; angle: number; speed: number; damage: number; radius: number; length?: number; at: number }[] = [];
  let id = 0;
  const c: SignatureContext = { bossId: 'pallbearer', boss: { ...origin }, tick: 0, phase, variant, brutal: variant !== 'normal',
    bounds, obstacles: [], hazardCircles: [], radius: 58, damageScale: 1, targets: [player],
    id: () => ++id, damage: (id, amount) => hits.push({ id, amount }), spawnRat: () => {}, cueSound: key => sounds.push(key),
    emitHostile: (from, angle, speed, damage, radius, length) => shots.push({ from, angle, speed, damage, radius, length, at: c.tick }) };
  const step = (until: number) => { while (c.tick < until) { c.tick++; boss.step(c); } };
  const nextCharge = (after = 0) => {
    for (let t = 0; t < 400; t++) {
      const mark = boss.cues().find(cue => cue.kind === 'district-coffin-charge' && cue.id !== after);
      if (mark?.kind === 'district-coffin-charge' && c.tick < mark.at) return mark;
      step(c.tick + 1);
    }
    assert.fail('No announced charge.');
  };
  const nextFan = () => {
    for (let t = 0; t < 550; t++) {
      const fan = boss.cues().find(cue => cue.kind === 'district-coffin-fan');
      if (fan) return fan;
      step(c.tick + 1);
    }
    assert.fail('No announced fan.');
  };
  const opening = () => boss.cues().find(cue => cue.kind === 'district-coffin-open');
  boss.cast(c, player);
  return { boss, c, player, hits, sounds, shots, step, nextCharge, nextFan, opening };
}

test('A legal pair of coffin poses can still have a blocked sweep between them', () => {
  const boss = { x: 800, y: 453 }, floor = { bounds, obstacles: [{ x: 902, y: 434, width: 65, height: 42 }] };
  assert(legalCoffinPose(floor, boss, -1.18) && legalCoffinPose(floor, boss, 1.18));
  assert(!legalCoffinTurn(floor, boss, -1.18, 1.18));
  assert(legalCoffinTurn(floor, boss, -1.18, -1.45));
});

test('The rotating rectangular coffin uses its real footprint and swept translations', () => {
  const cover = { x: 720, y: 520, oldX: 708, oldY: 511, angle: Math.PI / 2, oldAngle: Math.PI / 2,
    width: coffinShape.depth, height: coffinShape.span };
  assert(coffinDistance({ x: 738, y: 517 }, cover) === 0);
  assert(coffinDistance({ x: 719, y: 555 }, cover) > 15);
  assert(coffinContact({ x: 665, y: 520 }, { x: 786, y: 520 }, cover, 0) !== null);
  assert.equal(coffinContact({ x: 665, y: 554 }, { x: 786, y: 554 }, cover, 2), null);
  const rotating = { ...cover, oldAngle: 0, oldX: cover.x, oldY: cover.y };
  assert(coffinContact({ x: 736, y: 541 }, { x: 755, y: 530 }, rotating, 1) !== null);
});

test('A blocked approach chooses a legal sidestep route, and an announced fan stops before lava', () => {
  const f = fight();
  f.c.obstacles = [{ x: 775, y: 480, width: 52, height: 58 }];
  f.c.hazardCircles = [{ x: 772, y: 443, radius: 27 }];
  const route = pallbearerRoute(f.c, f.player, Math.PI / 2, true, true, 1);
  assert(route && route.exits?.length);
  assert(clearPallbearerFloor(f.c, f.c.boss, route.to, f.c.radius));
  for (const exit of route.exits) assert(clearPallbearerFloor(f.c, exit.from, exit.to, 9.1));
  const ray = coffinRay(f.c, f.c.boss, Math.PI / 2 + .18, 416, 5);
  assert(ray.range > 40 && ray.range < 426);
  assert(clearPallbearerFloor(f.c, f.c.boss, ray.to, 5));
});

test('Charge warning follows a march, stays fixed through phase change and hits a survivor once', () => {
  const f = fight(), charge = f.nextCharge();
  assert(distance(origin, charge.from) > 45 && distance(charge.from, f.c.boss) === 0);
  assert.equal(charge.at - charge.bornAt, 49);
  assert(charge.exits.length);
  for (const exit of charge.exits) assert.deepEqual(Object.keys(exit.from), ['x', 'y']);
  assert(segmentCircle(charge.from, charge.to, f.player, charge.radius + 9) !== null);
  f.c.phase = 2;
  f.step(charge.at - 1);
  assert.deepEqual(f.boss.cues().find(cue => cue.id === charge.id), charge);
  assert(!f.hits.length);
  f.step(charge.until + 2);
  assert.deepEqual(f.hits, [{ id: f.player.id, amount: 18 }]);
  assert(distance(f.c.boss, charge.to) < .001);
  assert.equal(f.opening()?.multiplier, pallbearerRules.recoveryMultiplier);
});

test('The longer recovery requires a survivor to step sideways during the marked charge and avoid it', () => {
  for (const mode of ['sidestep', 'late', 'ahead', 'return', 'disconnected', 'unit'] as const) {
    const f = fight(), charge = f.nextCharge(), mover = mode === 'unit' ? body('retinue:18') : f.player;
    if (mode === 'unit') f.c.targets.push(mover);
    const target = charge.exits[0].to, early = charge.at - 4;
    const exit = coffinLane(target, charge.from, charge.to);
    assert(Math.abs(exit.y) > charge.radius + 10 && exit.x > 0);
    f.step(mode === 'late' ? charge.at - 1 : early);
    place(mover, mode === 'ahead' ? alongCoffin(charge.to, Math.atan2(charge.to.y - charge.from.y, charge.to.x - charge.from.x), 110) : target);
    f.step(f.c.tick + 1);
    if (mode === 'return') place(mover, charge.exits[0].from);
    if (mode === 'disconnected') mover.connected = false;
    f.step(charge.until + 1);
    const opening = f.opening();
    assert(opening);
    assert.equal(opening.earned, mode === 'sidestep', mode);
    assert.equal(opening.until - opening.at, mode === 'sidestep' ? 72 : 47, mode);
    assert.equal(f.boss.bodyMultiplier(origin, f.c.boss, opening.at + 1), opening.multiplier);
  }
});
test('The fixed fan has an actual protected shadow until the single coffin is broken', () => {
  const f = fight('crazed'), fan = f.nextFan(), [cover] = f.boss.weakPoints();
  const shadowed = fan.rays.filter(ray => ray.shadow), open = fan.rays.filter(ray => !ray.shadow);
  assert(shadowed.length > 0 && open.length > 0);
  assert(shadowed.every(ray => f.boss.coverContact(fan, ray.to, ray.radius) !== null));
  assert(open.every(ray => f.boss.coverContact(fan, ray.to, ray.radius) === null));
  assert.equal(f.boss.bodyMultiplier(alongCoffin(fan, cover.angle, 220), fan, f.c.tick), .5);
  assert.equal(f.boss.hit(cover.id, 300), 180);
  assert.equal(f.boss.hit(cover.id, 20), 0);
  assert(shadowed.every(ray => f.boss.coverContact(fan, ray.to, ray.radius) === null));
  f.step(fan.at);
  assert.equal(f.shots.length, fan.rays.length);
  assert.deepEqual(f.shots.map(shot => shot.at), fan.rays.map(() => fan.at));
  assert(f.shots.every((shot, index) => Math.abs((shot.length ?? 0) - fan.rays[index].range) < .001));
  f.boss.reset(false);
  f.boss.cast(f.c, f.player);
  assert.deepEqual(f.boss.weakPoints(), []);
});

test('Crazed chains two separately warned charges in later phases and supplies readable reduced-motion hints', () => {
  const f = fight('crazed', 1), first = f.nextCharge();
  const second = f.nextCharge(first.id);
  assert(first.until < second.bornAt && distance(first.from, second.from) > 25);
  assert.match(pallbearerHint('en', second.at - 1, [second]), /step out to the side/);
  assert.equal(pallbearerFrame([second], second.at, true), 0);
  assert.equal(pallbearerFrame([second], second.at, false), 5);
  const locales = ['en','ar','bn','de','es','fr','hi','id','ja','ko','pt-BR','ru','ur','zh-Hans','zh-Hant'];
  assert.equal(new Set(locales.map(pallbearerGuide)).size, 15);
  assert(['pallbearer-call','pallbearer-cover','pallbearer-charge','pallbearer-fan','pallbearer-open'].every(isBellSound));
});
