import assert from 'node:assert/strict';
import test from 'node:test';
import { Game, data } from '../src/shared/game.ts';
import { viewOf } from '../src/shared/view.ts';
import { idleInput, type BossVariant, type Vec } from '../src/shared/protocol.ts';
import { type SignatureContext } from '../src/shared/boss-director.ts';
import { distance } from '../src/shared/geometry.ts';
import {
  LastKnocker,
  type Door,
  doorBonus,
  grip,
  leafAt,
  doorStrike,
  doorHandle,
  wedgeMark,
  boltPosition,
  canWedge,
  canSlam,
  doorRules as r,
} from '../src/shared/last-knocker.ts';
import {
  alongDoor,
  doorAngle,
  doorPart,
  findDoorstep,
  leafArc,
  stopPart,
  wedgeBand,
  wedgeFits,
} from '../src/shared/knocker-floor.ts';
import { runtimeArena } from '../src/shared/arena-layouts.ts';
import { clearCaliperFloor } from '../src/shared/anatomist-floor.ts';
import { sectorIntersectsCircle } from '../src/shared/warden-signature.ts';
import { isBellSound } from '../src/client/bell-sound.ts';
import { knockerFrame } from '../src/client/knocker-presentation.ts';
import { knockerGuide, knockerHint } from '../src/client/knocker-text.ts';
import { finishBossDefeat } from './helpers/boss-defeat.ts';

function actor(id = 'one') {
  return { id, x: 800, y: 700, oldX: 800, oldY: 700, connected: true, privateField: 'unshared' };
}
type Person = ReturnType<typeof actor>;
function place(p: Person, q: Vec) {
  p.oldX = p.x = q.x;
  p.oldY = p.y = q.y;
}
function sample(s: Door, range: number) {
  return alongDoor(s, doorAngle(s, s.stop), range);
}
function fixture(
  phase = 0,
  variant: BossVariant = 'normal',
  actors = [actor()],
  held: string[] = [],
) {
  const k = new LastKnocker(),
    sounds: string[] = [],
    events: { id: string; t: number; n: number }[] = [],
    credits: { owner?: string; n: number }[] = [];
  const p = actors[0];
  let id = 0;
  const c: SignatureContext = {
    tick: 0,
    bossId: 'last-knocker',
    boss: { x: 800, y: 250 },
    phase,
    radius: 58,
    variant,
    brutal: variant !== 'normal',
    bossMaximumHealth: 10000,
    obstacles: [],
    targets: actors,
    interactors: held,
    id: () => ++id,
    damageScale: 1,
    spawnRat() {},
    cueSound: (x) => sounds.push(x),
    damage: (id, n) => events.push({ id, n, t: c.tick }),
    relocateBoss: (q) => Object.assign(c.boss, q),
    hurtBoss: (n, owner) => credits.push({ n, owner }),
  };
  k.cast(c, p);
  const door = () => k.cues()[0];
  const s = door();
  const step = (t: number) => {
    while (c.tick < t) {
      c.tick++;
      k.step(c);
    }
  };
  const stop = (part = 0.58) => {
    const v = door();
    place(p, wedgeMark(v, part));
    c.interactors = [];
    step(v.slot + 2);
    c.interactors = [p.id];
    step(c.tick + 1);
    c.interactors = [];
    assert(v.wedge);
  };
  const run = (runner = p) => {
    const v = door();
    step(v.open);
    const a = v.chain ? v.radius - r.reach : r.hand,
      b = v.chain ? r.hand - 2 : v.radius;
    place(runner, sample(v, a));
    step(c.tick + 1);
    for (let i = 1; i <= 26; i++) {
      const q = sample(v, a + ((b - a) * i) / 26);
      Object.assign(runner, { oldX: runner.x, oldY: runner.y, ...q });
      step(c.tick + 1);
    }
    assert(v.kick);
    return v;
  };
  const next = () => {
    step(k.nextSignatureAt);
    assert(!k.busy);
    place(p, { x: 800, y: 700 });
    k.cast(c, p);
    return door();
  };
  return { k, c, s, p, step, stop, run, next, events, sounds, credits };
}

test('Three separate commitments precede entry even when the target leaves', () => {
  const { k, c, s, p, step, events, sounds } = fixture();
  assert.deepEqual([s.start, s.slot, s.lock, s.at, s.open, s.until], [0, 0, 40, 54, 95, 200]);
  assert.equal(s.progress, 1);
  assert.equal(k.releaseAt, s.at);
  const first = structuredClone(s);
  place(p, s.rear);
  step(19);
  assert.equal(s.progress, 1);
  step(20);
  assert.equal(s.progress, 2);
  step(39);
  assert.equal(s.progress, 2);
  step(40);
  assert.equal(s.progress, 3);
  step(53);
  assert.deepEqual(sounds, ['door-first', 'door-second', 'door-third']);
  assert.deepEqual(c.boss, { x: 800, y: 250 });
  assert.equal(events.length, 0);
  step(54);
  k.step(c);
  assert.deepEqual(c.boss, { x: first.x, y: first.y });
  assert.equal(sounds.filter((q) => q === 'door-enter').length, 1);
  assert.equal(s.angle, first.angle);
});
test('Both extreme edges make contact and each leg hits each person only once', () => {
  const a = actor('a'),
    b = actor('b');
  const { s, events, step } = fixture(1, 'normal', [a, b]);
  for (const [i, p] of [a, b].entries())
    place(p, alongDoor(s, doorAngle(s, i) + ((i ? 1 : -1) * leafArc) / 2, s.radius - 1));
  step(s.shut);
  assert.equal(events.length, 4);
  for (const p of [a, b]) {
    const hits = events.filter((q) => q.id === p.id);
    assert.equal(hits.length, 2);
    assert(hits[0].t >= s.at && hits[0].t <= s.open);
    assert(hits[1].t >= s.close && hits[1].t < s.shut);
    assert(hits.every((q) => q.n === 22));
  }
  assert.equal(leafAt(s, s.open), 1);
  assert.equal(leafAt(s, s.shut - 1), 0);
  assert(!doorStrike(s, s.shut));
  assert(!doorStrike(s, s.at - 1));
});
test('The footprint just beyond the tip clears the entire sweep and the return', () => {
  const { s, p, step, events } = fixture(1);
  place(p, alongDoor(s, s.angle, s.radius + 9.01));
  step(s.shut);
  assert.deepEqual(events, []);
  for (const t of [s.at, s.open, s.close, s.shut - 1]) assert(doorStrike(s, t));
  assert(!doorStrike(s, s.open + 1));
  assert(!doorStrike(s, s.close - 1));
});
test('Holding Interact before the warning cannot spend the party stop', () => {
  const f = fixture(0, 'normal', [actor()], ['one']);
  f.step(19);
  assert(!f.s.wedge);
  f.c.interactors = [];
  f.step(20);
  f.c.interactors = ['one'];
  f.step(21);
  assert(f.s.wedge);
  assert(!canWedge(f.s, 22));
  assert.equal(f.sounds.filter((x) => x === 'door-stop').length, 1);
});
test('The Crazed latch opens on knock two and locks before any input on knock three', () => {
  for (const at of [19, 20, 39, 40]) {
    const f = fixture(0, 'crazed');
    f.step(at - 1);
    f.c.interactors = ['one'];
    f.step(54);
    assert.equal(!!f.s.wedge, at === 20 || at === 39);
    assert.equal(f.s.bolts.length, 1);
  }
});
test('The first eligible contestant plants once and no held button is sent in the cue', () => {
  const actors = ['retinue:8', 'decoy:4', 'away', 'one', 'two'].map(actor);
  actors[2].connected = false;
  const f = fixture(0, 'normal', actors);
  place(actors[3], wedgeMark(f.s, 0.72));
  place(actors[4], wedgeMark(f.s, 0.32));
  f.c.interactors = actors.map((a) => a.id);
  f.step(1);
  const mark = { x: actors[3].x, y: actors[3].y };
  assert.deepEqual(f.s.wedge, mark);
  actors[3].connected = false;
  place(actors[3], f.s.rear);
  f.c.interactors = [];
  f.step(2);
  f.c.interactors = ['two'];
  f.step(32);
  assert.deepEqual(f.s.wedge, mark);
  assert(
    !/"(owner|idOfSetter|privateField|down|inputs?|runners|hits|interactors)"|unshared|one|two|retinue:8/.test(
      JSON.stringify(f.s),
    ),
  );
});
test('The entire legal band clears stationary toes on a short or wide door in either direction', () => {
  const { s } = fixture();
  let checks = 0;
  for (const direction of [-1, 1])
    for (const [radius, width] of [
      [264, 100],
      [126, 32],
      [144, 46],
      [176, 58],
    ]) {
      Object.assign(s, { radius, span: (width * Math.PI) / 180, direction, angle: Math.PI - 0.04 });
      for (const d of [79, radius * 0.67, radius * 0.79]) {
        const { min, max } = wedgeBand(s, d);
        for (const k of [min + 0.001, (min + max) / 2, max - 0.001]) {
          const q = alongDoor(s, doorAngle(s, k), d);
          assert(wedgeFits(s, q));
          assert(Math.abs(doorPart(s, q) - k) < 1e-6);
          s.stop = stopPart(s, q);
          s.open = s.at + Math.ceil(s.stop * 41);
          for (let t = s.at; t <= s.open; t++)
            assert(!sectorIntersectsCircle(doorStrike(s, t)!, q, 9));
          checks++;
        }
        assert(!wedgeFits(s, alongDoor(s, doorAngle(s, min - 0.001), d)));
        assert(!wedgeFits(s, alongDoor(s, doorAngle(s, max + 0.001), d)));
      }
      assert(!wedgeFits(s, s));
      assert(!wedgeFits(s, alongDoor(s, s.angle, 77)));
      assert(!wedgeFits(s, alongDoor(s, s.angle, radius * 0.81)));
    }
  assert.equal(checks, 72);
});
test('A wedge can only shorten the warned sector, including on the way back', () => {
  const f = fixture(1);
  const original = f.s.open;
  f.stop(0.36);
  const late = alongDoor(f.s, doorAngle(f.s, 0.71), 120);
  place(f.p, late);
  assert(f.s.open < original);
  assert.equal(f.s.jam, f.s.open);
  assert.equal(f.s.close, original + r.kickTime);
  f.step(f.s.shut);
  assert.deepEqual(f.events, []);
  assert.equal(f.s.kick, 0);
  assert.equal(f.k.multiplier(f.s.open - 1), 1);
  assert.equal(f.k.multiplier(f.s.open), 1.75);
  assert.equal(f.k.multiplier(f.s.close), 1);
});

test('A survivor at the jamb snaps the spring, but the launched bolts still cross', () => {
  const f = fixture(3, 'crazed');
  f.step(40);
  assert(f.s.bolts.every((b) => b.back > 0));
  place(f.p, f.s.rear);
  f.step(f.s.open);
  f.k.step(f.c);
  assert(f.s.braced);
  assert.equal(f.s.close, 0);
  assert.equal(f.s.shut, 0);
  assert.deepEqual(f.credits, [{ owner: 'one', n: 220 }]);
  assert(f.s.bolts.every((b) => b.back === 0));
  const bolt = f.s.bolts[1];
  place(f.p, boltPosition(bolt, bolt.at + 10));
  f.step(f.s.until);
  assert(f.events.some((e) => e.n === 16));
  assert(!f.k.busy);
  assert(f.sounds.includes('door-brace') && !f.sounds.includes('door-close'));
});
test('A helper can brace a wedged leaf and the setter can still finish the run', () => {
  const helper = actor('helper'),
    f = fixture(1, 'normal', [actor(), helper]);
  f.stop();
  place(helper, f.s.rear);
  f.run();
  assert.equal(f.credits.length, 2);
  assert.deepEqual(f.credits[0], { owner: 'helper', n: 140 });
  assert.equal(f.credits[1].owner, 'one');
  assert(f.s.braced && f.s.kick && !f.s.close);
});
test('After a disconnect an ally can run the panel and earn the hit', () => {
  const ally = actor('ally'),
    f = fixture(0, 'normal', [actor(), ally]);
  f.stop();
  f.p.connected = false;
  const s = f.run(ally);
  assert.equal(f.credits.length, 1);
  assert.equal(f.credits[0].owner, 'ally');
  assert.equal(s.tug, 1);
  assert.equal(doorBonus(s, s.kick), 2.25);
  assert.equal(s.until, 230);
  assert(!doorStrike(s, s.kick));
  assert.equal(leafAt(s, s.kick + 9), 0);
  assert.equal(doorBonus(s, s.until), 1);
});
test('Neither camping on the ring nor swapping runners can finish a slam', () => {
  const ally = actor('ally'),
    f = fixture(1, 'normal', [actor(), ally]);
  f.stop();
  place(ally, doorHandle(f.s));
  place(f.p, sample(f.s, 90));
  f.step(f.s.open + 2);
  place(f.p, f.s.rear);
  f.step(f.s.close);
  assert.equal(f.s.kick, 0);
  assert.deepEqual(f.credits, []);
  assert(!canSlam(f.s, f.s.close));
  assert(f.sounds.includes('door-close'));
});
test('Leaving the panel or jumping across it releases a partial grip', () => {
  for (const jump of [false, true]) {
    const f = fixture();
    f.stop();
    place(f.p, sample(f.s, 94));
    f.step(f.s.open + 1);
    if (jump) {
      Object.assign(f.p, doorHandle(f.s));
      assert(distance(f.p, { x: f.p.oldX, y: f.p.oldY }) > 55);
    } else {
      place(f.p, alongDoor(sample(f.s, 110), doorAngle(f.s, f.s.stop) + Math.PI / 2, 35));
      assert(Math.abs(grip(f.s, f.p).across) > r.runWidth);
      f.step(f.c.tick + 1);
      place(f.p, doorHandle(f.s));
    }
    f.step(f.s.at + 95);
    assert.equal(f.s.kick, 0);
    assert(!f.credits.length);
  }
});
test('An outward slam chains only the next door, and its best stop is reversed', () => {
  const power = (part: number) => {
    const f = fixture();
    f.stop(part);
    const first = f.run();
    const next = f.next();
    assert(next.chain);
    f.stop(part);
    f.run();
    assert(f.sounds.includes('door-chain'));
    assert(!f.next().chain);
    assert(Math.abs(first.force - part) < 1e-6);
    assert(Math.abs(next.force + part - 1) < 1e-6);
    return f.credits.map((q) => q.n);
  };
  const short = power(0.34),
    wide = power(0.86);
  assert(wide[0] > short[0]);
  assert(wide[1] < short[1]);
  assert(Math.abs(short[0] + short[1] - 580) < 0.001);
});
test('A second outward run fails against a chain until the runner comes back', () => {
  const f = fixture();
  f.stop();
  f.run();
  const chained = f.next();
  f.stop();
  place(f.p, sample(chained, 80));
  f.step(chained.open + 2);
  place(f.p, doorHandle(chained));
  f.step(chained.open + 12);
  assert(!chained.kick);
  for (let i = 0; i < 24; i++) {
    const d = chained.radius - r.reach - 10 * (i + 1);
    Object.assign(f.p, { oldX: f.p.x, oldY: f.p.y, ...sample(chained, d) });
    f.step(f.c.tick + 1);
  }
  assert(chained.kick);
  assert.equal(f.credits.length, 2);
});
test('Upgrading the phase in mid-count preserves the committed locks and stops', () => {
  const f = fixture();
  f.step(9);
  f.c.phase = 2;
  f.c.brutal = true;
  f.c.variant = 'brutal';
  f.step(190);
  assert.equal(f.s.close, 0);
  assert.equal(f.s.bolts.length, 0);
  const q = f.next();
  f.step(q.lock);
  assert(q.close > 0);
  assert.equal(q.bolts.length, 2);
});
test('Two distinct shadows lock on the living party and remain fixed after it scatters', () => {
  const a = actor(),
    b = actor('two'),
    d = actor('retinue:5'),
    f = fixture(3, 'brutal', [a, b, d]);
  place(b, { x: 340, y: 800 });
  place(d, { x: 60, y: 50 });
  f.step(20);
  const [one] = f.s.bolts,
    saved = structuredClone(one);
  assert(distance(one.from, b) === 192 || Math.abs(distance(one.from, b) - 192) < 1e-5);
  place(a, { x: 800, y: 640 });
  f.step(40);
  const two = f.s.bolts[1];
  assert(Math.abs(distance(two.to, a) - 192) < 1e-5);
  assert.equal(two.at - one.at, 30);
  assert.equal(two.until - two.at, 36);
  assert.equal(one.back, f.s.close);
  assert.equal(two.back, f.s.close);
  place(a, f.s);
  place(b, f.s);
  f.step(f.s.close);
  assert.deepEqual(saved, one);
  assert.deepEqual(boltPosition(one, one.at), one.from);
  assert(distance(boltPosition(two, two.until - 1), two.to) < 0.001);
  assert(distance(boltPosition(one, one.back), one.to) < 0.001);
  assert(distance(boltPosition(one, one.back + 35), one.from) < 0.001);
});
test('A moving actor crossing between bolt endpoints is hit once in each direction', () => {
  const f = fixture(3, 'crazed');
  f.step(f.s.lock);
  const [b] = f.s.bolts;
  const cross = (t: number) => {
    place(f.p, { x: 200, y: 800 });
    f.step(t - 1);
    const q = boltPosition(b, t);
    Object.assign(f.p, { x: q.x, y: q.y + 70, oldX: q.x, oldY: q.y - 70 });
    f.step(t);
    const next = boltPosition(b, t + 1);
    place(f.p, next);
    f.step(t + 1);
  };
  cross(b.at + 4);
  cross(b.back + 4);
  assert.deepEqual(
    f.events.filter((e) => e.n === 16).map((e) => e.t),
    [b.at + 4, b.back + 4],
  );
});
test('Normal, Brutal and Crazed change spring, latch, lock and return rules by phase', () => {
  for (const [variant, locks, returns] of [
    ['normal', [0, 0, 1], [0, 0, 0]],
    ['brutal', [0, 1, 2, 2], [0, 0, 0, 2]],
    ['crazed', [1, 2, 2, 2], [0, 0, 1, 2]],
  ] as const)
    for (const [phase, n] of locks.entries()) {
      const f = fixture(phase, variant);
      f.step(f.s.at);
      assert.equal(f.s.bolts.length, n);
      assert.equal(f.s.bolts.filter((b) => b.back).length, returns[phase]);
      assert.equal(f.s.slot, variant === 'crazed' ? 20 : 0);
      assert.equal(!!f.s.close, variant !== 'normal' || phase > 0);
    }
});
test('An interrupted turn and a fresh encounter cannot share a wedge, damage or chain', () => {
  const f = fixture(3, 'crazed');
  f.stop();
  f.run();
  f.k.interrupt(f.c.tick);
  const n = f.c.tick;
  assert.deepEqual(f.k.cues(), []);
  assert.equal(f.k.multiplier(n), 1);
  assert.equal(f.k.nextSignatureAt, n + 30);
  f.k.reset(true);
  const s = f.next();
  assert(!s.wedge && !s.chain && !s.braced && !s.bolts.length);
  assert.equal(s.progress, 1);
});

test('Map bounds, hazards and masonry leave a continuous path to the brass even on short doors', () => {
  let samples = 0,
    short = 0;
  for (const map of data.arenas)
    for (const level of data.difficulties) {
      const arena = runtimeArena(map.id, level.id);
      const world = { ...arena, boss: arena.bossSpawn, hazardCircles: arena.lavaPits, radius: 58 };
      const g = new Game({
        mode: 'endless',
        seed: 5610,
        maxPlayers: 1,
        arenaSelection: 'fixed',
        difficulty: level.id,
        openingArenaId: map.id,
        freePlay: {
          openingBossId: 'last-knocker',
          variant: level.id === 'hellish' ? 'crazed' : 'normal',
        },
      });
      const p = g.addPlayer('solo', 'Reader', 'soldier');
      assert(g.start());
      const s = findDoorstep({ ...world, boss: g.boss }, p, 0);
      assert(s);
      assert(clearCaliperFloor(world, s, s, 58));
      assert(clearCaliperFloor(world, s, s.rear, 14));
      assert(wedgeFits(s, alongDoor(s, s.angle, Math.max(90, 0.6 * s.radius))));
      assert(sectorIntersectsCircle({ ...s, aim: s.angle, arc: s.span + leafArc }, p, 9));
      for (let i = -40; i <= 40; i++) {
        const a = s.angle + ((s.span + leafArc) * i) / 80;
        assert(clearCaliperFloor(world, s, alongDoor(s, a, s.radius), 13));
      }
      samples++;
      if (s.span < 1) short++;
    }
  assert.equal(samples, 36);
  assert(short > 0);
});
test('An open floor grants a different entrance even when the survivor stands still', () => {
  const f = fixture();
  const old = f.s;
  f.step(f.s.until);
  const next = f.next();
  assert(distance(old, next) >= 66);
  assert.equal(old.direction, -next.direction);
  assert.deepEqual({ x: next.endX, y: next.endY }, f.c.boss);
});
test('An impossible site stays quiet and retries instead of striking blind', () => {
  const f = fixture();
  f.k.reset(true);
  f.c.obstacles = [{ x: 0, y: 0, width: 1600, height: 1000 }];
  f.k.cast(f.c, f.p);
  assert(!f.k.busy);
  assert.equal(f.k.nextSignatureAt, 30);
  assert.equal(f.sounds.length, 1);
  f.step(30);
  f.c.obstacles = [];
  f.k.cast(f.c, f.p);
  assert(f.k.busy);
});
test('Locked and open states select the appropriate native poses and sound effects', () => {
  const f = fixture(1),
    cues = [f.s];
  assert.equal(knockerFrame([], 0, false), 0);
  for (const [t, frame] of [
    [0, 1],
    [20, 2],
    [40, 3],
    [54, 4],
    [64, 5],
    [95, 6],
    [149, 5],
    [185, 0],
  ]) {
    f.step(t);
    assert.equal(knockerFrame(cues, t, false), frame);
    if (t < 54) assert.equal(knockerFrame(cues, t, true), 2);
  }
  for (const k of [
    'first',
    'second',
    'third',
    'stop',
    'enter',
    'catch',
    'open',
    'bolt',
    'close',
    'brace',
    'slam',
    'chain',
  ])
    assert(isBellSound('door-' + k));
});
test('Fifteen guides honor a remapped binding only during the latch interval', () => {
  const f = fixture(2, 'crazed'),
    s = f.s;
  const guides = new Set<string>(),
    action = 'F8 $& / Pad 7';
  for (const locale of [
    'en',
    'es',
    'fr',
    'de',
    'pt-BR',
    'ru',
    'ja',
    'ko',
    'zh-Hans',
    'zh-Hant',
    'id',
    'ar',
    'hi',
    'bn',
    'ur',
  ]) {
    guides.add(knockerGuide(locale));
    const msg = (t: number, door = s) => knockerHint(locale, t, [door], action, f.p);
    assert(!msg(19).includes(action));
    assert(msg(20).includes(action));
    assert(!msg(40).includes(action));
    assert.notEqual(msg(21), msg(21, { ...s, chain: true }));
    assert(!knockerHint(locale, 21, [s], action, s.rear).includes(action));
    assert.notEqual(msg(55, { ...s, wedge: f.p }), msg(55, { ...s, wedge: f.p, chain: true }));
    assert(!msg(22).includes('{key}'));
  }
  assert.equal(guides.size, 15);
  assert.equal(knockerGuide('constructor'), knockerGuide('en'));
});
test('Phase assistance leaves the same threshold in play, then victory retires its hazards', () => {
  const g = new Game({
    mode: 'endless',
    difficulty: 'hellish',
    arenaSelection: 'fixed',
    openingArenaId: 'gatehouse',
    maxPlayers: 2,
    seed: 5610,
    freePlay: { openingBossId: 'last-knocker', variant: 'crazed' },
  });
  const p = g.addPlayer('one', 'Reader', 'soldier');
  g.addPlayer('two', 'Visitor', 'engineer');
  assert(g.start());
  const advance = (t: number) => {
    while (g.combatTick < t) {
      assert.equal(g.phase, 'combat');
      assert(g.submitInput(p.id, { ...idleInput(), sequence: p.ack + 1, clientTick: g.combatTick }));
      g.step();
    }
  };
  advance(81);
  const first = structuredClone(g.director.endless.knocker.cues()[0]);
  assert(first && first.bolts.length === 1);
  g.boss.health = g.boss.maxHealth * 0.36;
  advance(101);
  assert(g.boss.phase > 0);
  const s = g.director.endless.knocker.cues()[0];
  assert.equal(first.id, s.id);
  assert.deepEqual(s.bolts, first.bolts);
  assert.equal(s.progress, 3);
  assert.deepEqual(viewOf(g, 'one').bossCues, viewOf(g, 'two').bossCues);
  assert(!g.warnings.length);
  assert(!g.bossCues().some((q) => q.kind === 'variant-pressure' || q.kind === 'brutal-echo'));
  advance(s.at);
  assert(distance(g.boss, s) < 0.001);
  g.boss.health = 0;
  g.step();
  finishBossDefeat(g);
  assert(!g.bossCues().some((q) => q.kind === 'endless-state'));
});
