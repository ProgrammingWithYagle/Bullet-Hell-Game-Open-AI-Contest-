import assert from 'node:assert/strict';
import test from 'node:test';
import { Game } from '../src/shared/game.ts';
import { HZ, idleInput, type Vec } from '../src/shared/protocol.ts';
import { distance, segmentRect } from '../src/shared/geometry.ts';
import { clearGardenFloor, gardenPlant, gardenerBody } from '../src/shared/garden-floor.ts';
import { gardenRules, PlagueGardener, type GardenCue } from '../src/shared/plague-gardener.ts';
import type { SignatureContext } from '../src/shared/boss-director.ts';
import { serviceBeamContact } from '../src/shared/service-director.ts';
import { gardenFrame } from '../src/client/garden-presentation.ts';
import { gardenGuide, gardenHint } from '../src/client/garden-text.ts';

type Form = 'normal' | 'brutal' | 'crazed';
const fixture = (variant: Form = 'normal', phase = 0) => {
  const garden = new PlagueGardener();
  const a = { id: 'a', x: 840, y: 630, oldX: 840, oldY: 630, connected: true };
  const hit: [string, number][] = [], healed: [string, number][] = [], sounds: string[] = [];
  let sequence = 0;
  const c: SignatureContext = { bossId: 'plague-gardener', tick: 4, phase, variant, brutal: variant !== 'normal',
    boss: { x: 800, y: 250 }, radius: 58, obstacles: [], hazardCircles: [], bounds: { x: 0, y: 0, width: 1600, height: 1000 },
    targets: [a], damageScale: 1, id: () => ++sequence, spawnRat: () => {},
    damage: (id, amount) => hit.push([id, amount]), restore: (id, amount) => healed.push([id, amount]), cueSound: id => sounds.push(id) };
  const next = (point?: Vec) => {
    a.oldX = a.x; a.oldY = a.y;
    if (point) { a.x = point.x; a.y = point.y; }
    c.tick++;
    garden.step(c);
  };
  return { garden, c, a, hit, healed, sounds, cast: () => garden.cast(c), next };
};
const of = <K extends GardenCue['kind']>(f: ReturnType<typeof fixture>, kind: K) =>
  f.garden.cues().filter((cue): cue is Extract<GardenCue, { kind: K }> => cue.kind === kind);
const until = (f: ReturnType<typeof fixture>, predicate: () => boolean, limit = 560) => {
  for (let i = 0; i < limit && !predicate(); i++) f.next();
  assert(predicate());
};
const laneMiddle = (lane: { x1: number; y1: number; x2: number; y2: number }) =>
  ({ x: (lane.x1 + lane.x2) / 2, y: (lane.y1 + lane.y2) / 2 });

test('A marked root keeps its real floor exit and health, then converts only its own row when pruned', () => {
  const f = fixture('brutal'), start = { ...f.a };
  f.c.obstacles.push({ x: 870, y: 692, width: 225, height: 87 });
  f.c.hazardCircles!.push({ x: 705, y: 629, radius: 43 });
  f.cast();
  const [root] = of(f, 'service-garden-root'), [vine] = of(f, 'service-garden-vine');
  assert.equal(root.id, vine.rootId);
  assert.deepEqual([root.x, root.y], [vine.x2, vine.y2]);
  assert.equal(root.health, 70 * 1.55);
  assert.equal(vine.at - vine.bornAt, 48);
  assert(clearGardenFloor(f.c, { x: vine.x1, y: vine.y1 }, root, vine.width / 2 + gardenerBody));
  assert(clearGardenFloor(f.c, start, root, 4));
  assert(clearGardenFloor(f.c, start, vine.escape, gardenerBody - .02));
  assert(!serviceBeamContact(vine.escape, vine.escape, vine, gardenerBody));
  f.next(vine.escape);
  assert.equal(f.garden.hit(root.id, 20, f.c.tick), 20);
  assert.equal(of(f, 'service-garden-vine')[0].pruned, false);
  assert.equal(f.garden.hit(root.id, 999, f.c.tick), root.maxHealth - 20);
  const [pruned] = of(f, 'service-garden-vine');
  assert(pruned.pruned && pruned.cutAt === f.c.tick);
  assert.deepEqual(laneMiddle(pruned), laneMiddle(vine));
  assert.equal(f.garden.hit(root.id, 999, f.c.tick), 0);
  f.next(laneMiddle(pruned));
  f.next(vine.escape); f.next(laneMiddle(pruned));
  assert.deepEqual(f.healed, [['a', gardenRules.heal]]);
  assert.deepEqual(f.hit, []);
  assert(f.sounds.includes('garden-prune'));
  until(f, () => of(f, 'service-garden-root').some(row => row.id !== root.id));
  const other = of(f, 'service-garden-vine').find(lane => lane.rootId !== root.id);
  assert(other && !other.pruned);
});

test('Staying inside a newly cut strip grants no heal or opening until a real survivor crosses the boundary', () => {
  const f = fixture();
  f.cast();
  const [root] = of(f, 'service-garden-root'), [row] = of(f, 'service-garden-vine');
  f.next(laneMiddle(row));
  f.garden.hit(root.id, 999, f.c.tick);
  for (let i = 0; i < 6; i++) f.next();
  assert.deepEqual(f.healed, []);
  assert.equal(of(f, 'service-garden-bloom').length, 0);
  f.next(row.escape); f.next(laneMiddle(row));
  assert.deepEqual(f.healed, [['a', 10]]);
  until(f, () => of(f, 'service-garden-bloom').length > 0);
  const [bloom] = of(f, 'service-garden-bloom');
  assert.equal(bloom.until - bloom.at, Math.ceil(HZ * gardenRules.bloomSeconds));
  assert.equal(f.garden.multiplier(bloom.at), 1.35);
  assert.equal(f.garden.multiplier(bloom.until), 1);
  const still = { ...f.c.boss };
  until(f, () => f.c.tick >= bloom.until);
  assert.deepEqual(f.c.boss, still);
});

test('A natural opening heals once and a fake target cannot earn the shared damage window', () => {
  const normal = fixture();
  normal.cast();
  const [strip] = of(normal, 'service-garden-vine');
  normal.next(strip.escape);
  until(normal, () => normal.c.tick === strip.cutAt);
  normal.next(laneMiddle(strip));
  assert.deepEqual(normal.healed, [['a', 10]]);
  assert.equal(of(normal, 'service-garden-bloom').length, 0);
  const ward = fixture();
  ward.a.id = 'retinue:28';
  ward.cast();
  const first = of(ward, 'service-garden-vine')[0], root = ward.garden.weakPoints()[0];
  ward.next(first.escape);
  ward.garden.hit(root.id, 999, ward.c.tick);
  ward.next(laneMiddle(first));
  until(ward, () => !ward.garden.occupied(ward.c.tick));
  assert.deepEqual(ward.healed, []);
  assert.equal(of(ward, 'service-garden-bloom').length, 0);
});

test('A warned row deals one swept hit and a failed terrain plan can fall back to a safe pod or skip cleanly', () => {
  const f = fixture();
  f.cast();
  const [row] = of(f, 'service-garden-vine'), mid = laneMiddle(row);
  const other = { x: mid.x + (mid.x - row.escape.x) * 2, y: mid.y + (mid.y - row.escape.y) * 2 };
  f.next(other);
  until(f, () => f.c.tick === row.at - 1);
  assert.deepEqual(f.hit, []);
  f.next(row.escape); f.next(other);
  assert.deepEqual(f.hit, [['a', 13]]);
  const blocked = fixture();
  blocked.c.hazardCircles!.push({ x: 840, y: 630, radius: 90 });
  assert.equal(gardenPlant(blocked.c, blocked.a, 1.5, []), undefined);
  blocked.cast(); blocked.next();
  assert.equal(of(blocked, 'service-garden-vine').length, 0);
  assert.equal(blocked.garden.weakPoints().length, 0);
  assert.deepEqual(blocked.hit, []);
});

test('Crossing into a later phase preserves the warned root and gives each new fork or pod its complete tell', () => {
  const f = fixture('crazed', 1);
  f.cast();
  const [first] = of(f, 'service-garden-vine'), [firstRoot] = f.garden.weakPoints();
  const openedAt = f.c.tick;
  f.c.phase = 3;
  for (let tick = 0; tick < 10; tick++) f.next(first.escape);
  f.cast();
  assert.equal(f.c.tick, openedAt + 10);
  assert.deepEqual(f.garden.weakPoints().map(root => root.id), [firstRoot.id]);
  assert.deepEqual(of(f, 'service-garden-vine'), [first]);
  const sequence = new Map<number, string>();
  for (let tick = 0; tick < 440 && f.garden.occupied(f.c.tick); tick++) {
    for (const cue of f.garden.cues()) {
      if (cue.kind === 'service-garden-spore') {
        assert.equal(cue.at - cue.bornAt, 51);
        sequence.set(cue.id, 'pod');
      } else if (cue.kind === 'service-garden-vine') {
        assert.equal(cue.at - cue.bornAt, cue.style === 'row' ? 48 : 44);
        sequence.set(cue.id, cue.style);
      }
    }
    f.next();
  }
  assert.deepEqual([...sequence.values()], ['row', 'fork', 'row', 'pod', 'return']);
  assert.equal(f.garden.weakPoints().length, 0);
  f.garden.reset(true);
  assert.deepEqual(f.garden.cues(), []);
});

test('An ordinary primary weapon prunes a root and a paid damage opening follows a walked crossing', () => {
  const game = new Game({ mode: 'endless', difficulty: 'normal', openingArenaId: 'gatehouse', arenaSelection: 'fixed',
    maxPlayers: 1, seed: 563, freePlay: { openingBossId: 'plague-gardener', variant: 'normal' } });
  const actor = game.addPlayer('solo', 'Pruner', 'soldier');
  assert(game.start());
  let actionTaken = false, entered = false, damage = 0, chosen = 0, retreated = false;
  for (let frame = 0; frame < 360 && !damage; frame++) {
    const cues = game.bossCues(), before = game.boss.health;
    const row = cues.find((cue): cue is Extract<GardenCue, { kind: 'service-garden-vine' }> =>
      cue.kind === 'service-garden-vine' && (chosen === 0 || cue.rootId === chosen));
    const root = cues.find(cue => cue.kind === 'service-garden-root' && cue.health > 0 && row?.rootId === cue.id);
    const bloom = cues.find(cue => cue.kind === 'service-garden-bloom');
    let aimAt:Vec = game.boss, moveTo:Vec | undefined, fire = Boolean(bloom);
    if (row && row.kind === 'service-garden-vine') {
      if (root && root.kind === 'service-garden-root') {
        chosen = root.id;
        fire = true;
        aimAt = root;
      } else if (row.pruned && !entered) {
        actionTaken = true;
        retreated ||= !serviceBeamContact(actor, actor, row, 0);
        moveTo = retreated ? laneMiddle(row) : row.escape;
        entered ||= retreated && serviceBeamContact(actor, actor, row, 0);
      }
    }
    const step = moveTo ? distance(actor, moveTo) : 0;
    const input = { ...idleInput(), sequence: actor.ack + 1, clientTick: game.combatTick, fire,
      aim: Math.atan2(aimAt.y - actor.y, aimAt.x - actor.x),
      moveX: step && moveTo ? (moveTo.x - actor.x) / Math.max(6, step) : 0,
      moveY: step && moveTo ? (moveTo.y - actor.y) / Math.max(6, step) : 0 };
    if (fire) assert(!game.obstacles.some(wall => segmentRect(actor, aimAt, wall, 3) !== null));
    assert(game.submitInput(actor.id, input));
    game.step();
    game.drainEvents();
    if (bloom && game.boss.health < before) damage = before - game.boss.health;
  }
  assert(chosen && actionTaken && entered && damage > 0);
});

test('Garden guidance and existing action frames share the same encounter cue clock in fifteen languages', () => {
  const locales = ['en', 'ar', 'bn', 'de', 'es', 'fr', 'hi', 'id', 'ja', 'ko', 'pt-BR', 'ru', 'ur', 'zh-Hans', 'zh-Hant'];
  assert.equal(new Set(locales.map(gardenGuide)).size, 15);
  const f = fixture(); f.cast();
  const [row] = of(f, 'service-garden-vine');
  assert(gardenHint('en', row.bornAt, [row]).includes('Shoot the root'));
  assert.equal(gardenFrame([row], row.at, true), 0);
  assert.equal(gardenFrame([row], row.at, false), 5);
  assert(gardenHint('en', row.cutAt, [row]).includes('heal'));
});
