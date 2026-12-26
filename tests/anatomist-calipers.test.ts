import assert from 'node:assert/strict';
import test from 'node:test';
import { AnatomistCalipers, caliperRules, type AnatomistCue } from '../src/shared/anatomist-calipers.ts';
import { anatomistBody, caliperPrint, clearCaliperFloor } from '../src/shared/anatomist-floor.ts';
import type { SignatureContext } from '../src/shared/boss-director.ts';
import { Game } from '../src/shared/game.ts';
import { distance, segmentCircle } from '../src/shared/geometry.ts';
import { HZ, idleInput } from '../src/shared/protocol.ts';
import { anatomistFrame } from '../src/client/anatomist-presentation.ts';
import { anatomistGuide, anatomistHint } from '../src/client/anatomist-text.ts';

const forms = ['normal', 'brutal', 'crazed'] as const;
const fixture = (variant: typeof forms[number] = 'normal', phase = 0) => {
  const calipers = new AnatomistCalipers();
  const contact: { id: string; damage: number }[] = [], sounds: string[] = [];
  const a = { id: 'a', x: 680, y: 590, oldX: 680, oldY: 590, connected: true };
  const b = { id: 'b', x: 1170, y: 675, oldX: 1170, oldY: 675, connected: true };
  let nextId = 0;
  const c: SignatureContext = {
    bossId: 'anatomist', tick: 1, phase, variant, brutal: variant !== 'normal', radius: 58,
    boss: { x: 800, y: 250 }, bounds: { x: 0, y: 0, width: 1600, height: 1000 },
    obstacles: [], hazardCircles: [], targets: [a, b], damageScale: 1,
    id: () => ++nextId, spawnRat: () => {},
    damage: (id, damage) => contact.push({ id, damage }), cueSound: id => sounds.push(id),
  };
  return { calipers, c, contact, sounds, a, b,
    cast: () => calipers.cast(c), next: () => { c.tick++; calipers.step(c); },
    move: (who: typeof a, point: { x: number; y: number }) => {
      Object.assign(who, { oldX: who.x, oldY: who.y, x: point.x, y: point.y });
    },
  };
};
const cues = <S extends AnatomistCue['style']>(f: ReturnType<typeof fixture>, style: S) =>
  f.calipers.cues().filter((cue): cue is Extract<AnatomistCue, { style: S }> => cue.style === style);
const until = (f: ReturnType<typeof fixture>, check: () => boolean) => {
  for (let step = 0; step < 500 && !check(); step++) f.next();
  assert(check());
};

test('Separated caliper circles keep a complete escape route for both players and lock the actual floor geometry', () => {
  const f = fixture();
  f.c.obstacles.push({ x: 580, y: 510, width: 74, height: 164 });
  f.c.hazardCircles!.push({ x: 815, y: 610, radius: 45 });
  f.cast();
  assert.equal(cues(f, 'mark').length, 2);
  f.move(f.a, { x: 711, y: 602 });
  const lock = cues(f, 'mark')[0].lockAt;
  until(f, () => f.c.tick === lock);
  const marks = cues(f, 'mark');
  assert.equal(marks.length, 2);
  for (const mark of marks) {
    const actor = f.c.targets.find(target => target.id === mark.targetId)!;
    assert(mark.exit);
    assert.equal(mark.at - mark.lockAt, 33);
    assert(distance(actor, mark) < mark.radius - 2.99);
    assert(clearCaliperFloor(f.c, mark, mark, mark.radius));
    assert(clearCaliperFloor(f.c, actor, mark.exit, anatomistBody - .02));
    const other = marks.find(cue => cue.id !== mark.id)!;
    assert.equal(segmentCircle(actor, mark.exit, other, other.radius + anatomistBody), null);
  }
  f.move(f.a, marks[0].exit!);
  f.a.oldX = f.a.x; f.a.oldY = f.a.y;
  f.next();
  assert.deepEqual(cues(f, 'mark'), marks);
  until(f, () => f.c.tick === marks[0].at - 1);
  assert.deepEqual(f.contact, []);
  f.next();
  assert.deepEqual(f.contact, [{ id: 'b', damage: 16 }]);
  until(f, () => cues(f, 'exposed').length === 1);
  const [exposed] = cues(f, 'exposed');
  assert.equal(exposed.multiplier, 1.35);
  assert.equal(exposed.until - exposed.at, Math.ceil(2.8 * HZ));
  assert.equal(f.calipers.multiplier(exposed.until - 1), 1.35);
  assert.equal(f.calipers.multiplier(exposed.until), 1);
  assert.deepEqual(f.contact, [{ id: 'b', damage: 16 }]);
  assert.equal(f.sounds.at(-1), 'caliper-exposed');
});

test('The Anatomist drops an unsafe floor mark and a decoy escape never earns team exposure', () => {
  const bad = fixture();
  const narrow = { x: 677, y: 587, radius: 78 };
  bad.c.hazardCircles!.push(narrow);
  assert.equal(caliperPrint(bad.c, bad.a, [], 70), undefined);
  bad.c.targets = [bad.a];
  bad.cast();
  const [mark] = cues(bad, 'mark');
  assert.equal(mark.radius, 0);
  until(bad, () => bad.c.tick === mark.lockAt);
  assert.equal(cues(bad, 'mark').length, 0);
  assert.equal(cues(bad, 'cancelled')[0]?.id, mark.id);
  until(bad, () => !bad.calipers.occupied(bad.c.tick));
  assert.deepEqual(bad.contact, []);
  assert.equal(cues(bad, 'exposed').length, 0);

  const imitation = fixture();
  const decoy = { ...imitation.a, id: 'decoy:19' };
  imitation.c.targets = [imitation.b]; imitation.c.aimTargets = [decoy];
  imitation.cast();
  until(imitation, () => imitation.c.tick === cues(imitation, 'mark')[0].lockAt);
  const [locked] = cues(imitation, 'mark');
  imitation.move(decoy, locked.exit!);
  decoy.oldX = decoy.x; decoy.oldY = decoy.y;
  until(imitation, () => !imitation.calipers.occupied(imitation.c.tick));
  assert.deepEqual(imitation.contact, []);
  assert.equal(cues(imitation, 'exposed').length, 0);
  const wards = fixture(); wards.c.targets = [{ ...wards.a, id: 'retinue:43' }];
  wards.cast();
  const strike = cues(wards, 'mark')[0].at;
  until(wards, () => wards.c.tick === strike);
  assert.deepEqual(wards.contact, [{ id: 'retinue:43', damage: 16 }]);
});

test('A ruled strike uses a legal bounded capsule from the saved mark and strikes swept bodies only once', () => {
  const f = fixture('normal', 1);
  f.c.targets = [f.a];
  f.c.obstacles.push({ x: 625, y: 290, width: 85, height: 144 }, { x: 660, y: 841, width: 180, height: 60 });
  f.c.hazardCircles!.push({ x: 830, y: 540, radius: 49 });
  f.cast();
  until(f, () => f.c.tick === cues(f, 'mark')[0].lockAt);
  const [mark] = cues(f, 'mark');
  f.move(f.a, mark.exit!); f.a.oldX = f.a.x; f.a.oldY = f.a.y;
  until(f, () => cues(f, 'ruling').length > 0);
  const [ruling] = cues(f, 'ruling');
  assert.equal(ruling.at - ruling.bornAt, 42);
  assert.equal(segmentCircle(ruling.from, ruling.to, mark, .025) !== null, true);
  assert(clearCaliperFloor(f.c, ruling.from, ruling.to, ruling.width / 2 + anatomistBody));
  const opposite = { x: mark.x * 2 - ruling.exit.x, y: mark.y * 2 - ruling.exit.y };
  until(f, () => f.c.tick === ruling.at - 1);
  assert.deepEqual(f.contact, []);
  Object.assign(f.a, { ...ruling.exit, oldX: opposite.x, oldY: opposite.y });
  f.next(); f.next();
  assert.deepEqual(f.contact, [{ id: 'a', damage: 14 }]);
  until(f, () => !f.calipers.occupied(f.c.tick));
  assert.equal(f.contact.length, 1);
  assert.equal(cues(f, 'exposed').length, 0);
});

test('Later forms commit different warning orders that survive a phase boundary', () => {
  const sample = (form: typeof forms[number], phase: number) => {
    const f = fixture(form, phase), seen = new Set<number>(), sequence: string[] = [];
    f.c.targets = [f.a];
    const before = { ...f.c.boss };
    f.cast();
    f.c.phase = 3;
    for (let step = 0; step < 400 && f.calipers.occupied(f.c.tick); step++) {
      for (const cue of f.calipers.cues()) {
        if ((cue.style !== 'mark' && cue.style !== 'ruling') || seen.has(cue.id)) continue;
        sequence.push(cue.style === 'ruling' && cue.reverse ? 'recut' : cue.style);
        seen.add(cue.id);
      }
      f.next();
    }
    assert(distance(before, f.c.boss) > 20);
    assert.equal(cues(f, 'exposed').length, 0);
    return sequence;
  };
  assert.deepEqual(sample('normal', 0), ['mark']);
  assert.deepEqual(sample('normal', 2), ['mark', 'recut']);
  assert.deepEqual(sample('brutal', 0), ['mark', 'mark']);
  assert.deepEqual(sample('brutal', 1), ['mark', 'ruling', 'mark']);
  assert.deepEqual(sample('crazed', 1), ['mark', 'ruling', 'mark', 'recut']);
});

test('A secondary fan emits its warned rays from a single locked origin before another mark can start', () => {
  const f = fixture('crazed');
  f.c.obstacles.push({ x: 668, y: 423, width: 225, height: 78 });
  const releases: { angle: number; range: number | undefined }[] = [];
  f.c.emitHostile = (origin, angle, speed, damage, radius, range) => {
    assert.deepEqual([origin.x, origin.y, speed, damage, radius], [800, 250, 150, 10, 5]);
    releases.push({ angle, range });
  };
  assert(f.calipers.castFan(f.c, f.a, 150));
  const [fan] = cues(f, 'fan');
  assert.equal(fan.at - fan.bornAt, 36);
  assert.equal(fan.spokes.length, 5);
  assert(fan.spokes.every(shot => clearCaliperFloor(f.c, fan, shot.to, 5)));
  assert(fan.spokes.some(shot => distance(fan, shot.to) < 200));
  f.cast();
  assert.equal(cues(f, 'mark').length, 0);
  until(f, () => f.c.tick === fan.at - 1);
  assert.equal(releases.length, 0);
  f.next(); f.next();
  assert.deepEqual(releases, fan.spokes.map(shot => ({ angle: shot.angle, range: distance(fan, shot.to) })));
  until(f, () => f.c.tick === fan.until);
  assert(!f.calipers.occupied(f.c.tick));
});

test('Ordinary Solo authority applies the exposure to a real primary shot after a walked escape', () => {
  const game = new Game({ mode: 'endless', difficulty: 'normal', openingArenaId: 'gatehouse', arenaSelection: 'fixed',
    maxPlayers: 1, seed: 461, freePlay: { openingBossId: 'anatomist', variant: 'normal' } });
  const actor = game.addPlayer('solo', 'Student', 'soldier');
  assert(game.start());
  const action = (fire: boolean, x = 0, y = 0) => {
    const aim = Math.atan2(game.boss.y - actor.y, game.boss.x - actor.x);
    assert(game.submitInput(actor.id, { ...idleInput(), sequence: actor.ack + 1, clientTick: game.combatTick,
      aim, fire, moveX: x, moveY: y }));
    game.step();
    return game.drainEvents();
  };
  let baseline = 0;
  for (let i = 0; i < 450 && !baseline; i++) {
    const start = game.boss.health;
    action(i < 14);
    if (game.boss.health < start) baseline = start - game.boss.health;
    if (i >= 55) break;
  }
  assert(baseline > 0);
  let sawExit = false, sawExposure = false, extra = 0;
  const startHealth = actor.health;
  for (let tick = 0; tick < 320 && !extra; tick++) {
    const mark = game.bossCues().find(cue => cue.kind === 'service-anatomist' && cue.style === 'mark' &&
      cue.targetId === actor.id && cue.lockAt <= game.combatTick);
    const before = game.boss.health;
    if (mark?.kind === 'service-anatomist' && mark.style === 'mark' && mark.exit) {
      sawExit = true;
      const d = distance(actor, mark.exit);
      if (d > 2) action(false, (mark.exit.x - actor.x) / d * Math.min(1, d / 5), (mark.exit.y - actor.y) / d * Math.min(1, d / 5));
      else action(false);
    } else {
      const window = game.bossCues().some(cue => cue.kind === 'service-anatomist' && cue.style === 'exposed');
      sawExposure ||= window;
      action(window);
      if (window && game.boss.health < before) extra = before - game.boss.health;
    }
  }
  assert(sawExit && sawExposure);
  assert.equal(actor.health, startHealth);
  assert(Math.abs(extra - baseline * caliperRules.normalMultiplier) < .001, JSON.stringify({ extra, baseline }));
});

test('Caliper help and existing action frames follow the same shared danger and recovery cues', () => {
  const locales = ['en', 'ar', 'bn', 'de', 'es', 'fr', 'hi', 'id', 'ja', 'ko', 'pt-BR', 'ru', 'ur', 'zh-Hans', 'zh-Hant'];
  assert.equal(new Set(locales.map(anatomistGuide)).size, locales.length);
  const f = fixture(); f.cast();
  const [mark] = cues(f, 'mark');
  assert(anatomistHint('en', 0, 'normal', f.c.tick, [mark]).includes('circle'));
  const exposed: AnatomistCue = { kind: 'service-anatomist', style: 'exposed', id: 300, x: 800, y: 250, at: 90, until: 174, multiplier: 1.35 };
  assert(anatomistHint('en', 0, 'normal', 100, [exposed]).includes('more damage'));
  assert.equal(anatomistFrame([mark], mark.at, false), 5);
  assert.equal(anatomistFrame([mark], mark.at, true), 0);
  assert.equal(anatomistFrame([exposed], 130, false), 6);
});
