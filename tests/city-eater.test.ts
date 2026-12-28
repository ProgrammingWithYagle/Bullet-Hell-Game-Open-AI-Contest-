import assert from 'node:assert/strict';
import test from 'node:test';
import { cityFrame, cityWallPips, cityShelter } from '../src/client/city-presentation.ts';
import { cityGuide, cityHint } from '../src/client/city-text.ts';
import { isBellSound } from '../src/client/bell-sound.ts';
import { HZ, idleInput, type BossVariant, type Vec } from '../src/shared/protocol.ts';
import { Game, data } from '../src/shared/game.ts';
import { viewOf } from '../src/shared/view.ts';
import { runtimeArena } from '../src/shared/arena-layouts.ts';
import { clearCaliperFloor } from '../src/shared/anatomist-floor.ts';
import { distance, segmentCircle, segmentRect } from '../src/shared/geometry.ts';
import type { SignatureContext } from '../src/shared/boss-director.ts';
import { CityEater, cityRules } from '../src/shared/city-eater.ts';
import {
  cityMouth,
  cityBands,
  cityPress,
  cityStreet,
  cityExit,
  underCityArch,
  toothBetween,
} from '../src/shared/city-floor.ts';
import { serviceBeamContact } from '../src/shared/service-director.ts';
import { finishBossDefeat } from './helpers/boss-defeat.ts';

const actor = (id: string, x = 800, y = 620, radius = 9) => ({
  id,
  x,
  y,
  oldX: x,
  oldY: y,
  radius,
  connected: true,
  secretField: 'never publish',
});
const xy = (p: Vec) => ({ x: p.x, y: p.y });
function fixture(variant: BossVariant = 'normal', phase = 0, players = [actor('one')]) {
  const d = new CityEater(),
    p = players[0];
  const calls: { tick: number; id: string; amount: number }[] = [],
    sounds: string[] = [];
  let n = 0;
  const c: SignatureContext = {
    tick: 0,
    bossId: 'city-eater',
    variant,
    brutal: variant !== 'normal',
    phase,
    radius: 58,
    boss: { x: 800, y: 240 },
    targets: players,
    obstacles: [],
    damageScale: 1,
    id: () => ++n,
    spawnRat() {},
    damage: (id, amount, contact) => {
      assert.equal(contact, 'direct');
      calls.push({ tick: c.tick, id, amount });
    },
    cueSound: (s) => sounds.push(s),
  };
  d.reset(true);
  assert.equal(d.begin(c, p), 13 * HZ);
  const list = () => d.cues(c.tick),
    j = list().find((q) => q.kind === 'raid-jaw')!;
  const wall = (i = 0) => d.weakPoints(c.tick).find((q) => q.role === 'wall' && q.index === i)!;
  const core = () => d.weakPoints(c.tick).find((q) => q.role === 'core');
  const tongues = () => list().filter((q) => q.kind === 'raid-tongue');
  const step = (goal: number) => {
    while (c.tick < goal) {
      c.tick++;
      d.step(c);
      d.step(c);
    }
  };
  const place = (q: Vec) => Object.assign(p, xy(q), { oldX: q.x, oldY: q.y });
  const raise = () => {
    const home = xy(p);
    place({ x: home.x + 96, y: home.y });
    step(26);
    place(home);
    step(j.at);
    assert.equal(j.doors.length, 1);
    assert(j.doors[0].tooth);
  };
  const lead = () => {
    const w = wall(j.first),
      home = j.doors[0],
      f = 88 / distance(home, w);
    place({ x: home.x + (home.x - w.x) * f, y: home.y + (home.y - w.y) * f });
    assert(toothBetween(w, p, home));
    step(126);
  };
  return { c, d, p, j, list, step, place, wall, core, tongues, raise, lead, calls, sounds };
}

test('City Eater takes a full stride and a whole footprint, with one bite at the announced tick', () => {
  for (const [stride, offset, expected] of [
    [95.99, 0, 1],
    [96, 39, 0],
    [96, 39.01, 1],
  ]) {
    const f = fixture(),
      home = xy(f.p);
    assert.equal(f.j.at, 84);
    assert.equal(f.j.axis, 'x');
    f.place({ x: home.x + stride, y: home.y });
    f.step(25);
    f.place({ x: home.x + offset, y: home.y });
    f.step(83);
    assert.equal(f.calls.length, 0);
    f.step(90);
    assert.equal(f.calls.length, expected);
    if (expected) assert.deepEqual(f.calls, [{ tick: 84, id: 'one', amount: 22 }]);
    assert.equal(f.j.doors.length, 1 - expected);
  }
});

test('A raised arch survives its builder and can catch a tooth for a different survivor', () => {
  const a = actor('leaving'),
    b = actor('staying', 820),
    f = fixture('normal', 0, [a, b, actor('retinue:3'), actor('decoy:7')]);
  assert.equal(f.j.doors.length, 2);
  const hp = f.wall().health;
  assert.equal(hp, 120 * 1.2);
  f.place({ x: 930, y: 620 });
  f.step(28);
  a.connected = false;
  f.c.targets = [b];
  f.step(84);
  assert(!f.calls.length);
  assert.deepEqual(
    f.j.doors.map((d) => [d.owner, d.tooth]),
    [['leaving', true]],
  );
  assert(!JSON.stringify(f.list()).includes('never publish'));
  assert.equal(f.wall().health, hp);
});

test('Retinue use their own circle but cannot build, charge or increase wall health', () => {
  const f = fixture('normal', 0, [
    actor('one'),
    actor('retinue:3', 838, 620, 11),
    actor('retinue:4', 838, 620, 7),
  ]);
  assert.equal(f.wall().health, 120);
  f.place({ x: 960, y: 620 });
  f.step(84);
  assert(!f.j.doors.length);
  assert.equal(f.calls.filter((h) => h.id === 'retinue:3').length, 1);
  assert.equal(f.calls.filter((h) => h.id === 'retinue:4').length, 0);
  assert(!underCityArch({ x: 838, y: 620 }, { x: 800, y: 620 }, 11));
});

test('The bite does not award a tooth for hiding in the open street alone', () => {
  for (const [margin, hits] of [
    [110.9, 0],
    [111, 1],
  ]) {
    const f = fixture();
    f.place({ x: f.j.center + margin, y: f.p.y });
    f.step(84);
    assert.equal(f.calls.length, hits);
    assert(!f.j.doors.length);
  }
});

test('A tongue must pass the tooth before lock. Leaving it behind breaks a wall without shooting', () => {
  const f = fixture();
  f.raise();
  f.step(100);
  assert.equal(f.tongues()[0].caught, -1);
  const w = f.wall();
  f.lead();
  const t = structuredClone(f.tongues()[0]);
  assert.equal(t.caught, 0);
  assert.equal(t.at - t.lockAt, 45);
  f.c.phase = 2;
  f.c.targets = [];
  f.place({ x: 150, y: 150 });
  f.step(t.at - 1);
  assert.deepEqual(f.tongues()[0], t);
  assert(!f.core());
  f.step(t.at);
  assert.equal(w.health, 0);
  assert.equal(f.j.swallowed, 1);
  assert(f.j.doors[0].spent);
  assert(!f.calls.length);
  assert.equal(f.core()?.at, t.at);
  assert.equal(f.d.bodyMultiplier(t.at + 179), 1.5);
  f.step(t.at + 180);
  assert(!f.core());
  assert.equal(f.d.bodyMultiplier(f.c.tick), 1);
  assert(!f.tongues().length);
  assert.equal(f.sounds.filter((s) => s === 'city-crack').length, 1);
});

test('Two simultaneous tongues cannot spend the same tooth and the uncovered tongue still hits', () => {
  const f = fixture('brutal', 2);
  f.raise();
  f.place({ x: 800, y: 708 });
  f.step(126);
  const t = f.tongues();
  assert.equal(t.length, 2);
  assert(t.every((q) => toothBetween({ x: q.x1, y: q.y1 }, f.p, f.j.doors[0])));
  assert.deepEqual(
    t.map((q) => q.caught),
    [0, -1],
  );
  f.step(171);
  assert.equal(f.j.swallowed, 1);
  assert.equal(f.j.cracks, 1);
  assert.equal(f.calls.filter((h) => h.tick === 171).length, 1);
  assert.equal(f.wall(1).health, 240);
});

test('Breaking a wall before contact releases the reserved tooth for another tongue', () => {
  const f = fixture('normal', 1);
  f.raise();
  f.place({ x: 800, y: 708 });
  f.step(126);
  assert.equal(f.tongues()[0].caught, 0);
  const id = f.wall().id;
  assert.equal(f.d.hit(id, 999, 126), 120);
  assert.equal(f.d.hit(id, 999, 126), 0);
  assert(!f.j.doors[0].spent);
  assert(!f.tongues().length);
  assert.equal(f.j.openUntil, 246);
  f.step(210);
  assert.equal(f.tongues()[0].caught, 0);
  f.step(255);
  assert.equal(f.j.swallowed, 1);
  assert.equal(f.j.cracks, 2);
  assert.equal(f.j.openUntil, 435);
  f.step(434);
  assert(f.core());
  f.step(435);
  assert(!f.d.busy);
  assert(!f.list().length);
});

test('Crazed folds two warned lips onto the old flanks and leaves the former danger line hollow', () => {
  const f = fixture('crazed');
  f.step(126);
  const out = structuredClone(f.tongues()[0]);
  assert(!out.returning);
  const home = xy(f.p);
  f.step(171);
  const t = f.tongues().find((t) => t.returning)!;
  assert.equal(t.lockAt, 171);
  assert.equal(t.at, 216);
  assert.deepEqual([t.x1, t.y1, t.x2, t.y2], [out.x2, out.y2, out.x1, out.y1]);
  const bands = cityBands(t);
  assert.equal(bands.length, 2);
  assert.equal(
    distance({ x: bands[0].x1, y: bands[0].y1 }, { x: bands[1].x1, y: bands[1].y1 }).toFixed(3),
    (t.width + 96).toFixed(3),
  );
  assert(bands.every((b) => !serviceBeamContact(home, home, b)));
  const dx = bands[0].x1 - t.x1,
    dy = bands[0].y1 - t.y1;
  f.place({ x: home.x + dx, y: home.y + dy });
  f.step(215);
  assert(!f.calls.some((h) => h.tick > 171));
  f.p.oldX = home.x - dx;
  f.p.oldY = home.y - dy;
  f.step(216);
  assert.deepEqual(
    f.calls.filter((h) => h.tick === 216),
    [{ id: 'one', amount: 19, tick: 216 }],
  );
  const saved = fixture('crazed');
  saved.step(171);
  saved.d.hit(saved.wall().id, 240, 171);
  assert(!saved.tongues().some((q) => q.returning));
  saved.step(216);
  assert(!saved.calls.some((q) => q.tick === 216));
});

test('Phase entry keeps the issued sequence, whereas a true stagger removes all pending contacts', () => {
  const forms: BossVariant[] = ['normal', 'brutal', 'crazed'];
  for (const variant of forms)
    for (let phase = 0; phase < (variant === 'normal' ? 3 : 4); phase++) {
      const f = fixture(variant, phase),
        history = new Map<number, number>(),
        presses = new Map<number, number>();
      f.step(21);
      f.c.phase = (phase + 1) % 3;
      for (let now = 22; now < 390; now++) {
        f.step(now);
        for (const q of f.list()) {
          if (q.kind === 'raid-tongue' && q.lockAt === now) history.set(q.id, q.at);
          if (q.kind === 'raid-crush') {
            assert.equal(q.at - q.warnAt, 54);
            presses.set(q.id, q.boxes.length);
          }
        }
      }
      assert.equal(history.size, variant === 'crazed' ? 4 : phase || variant !== 'normal' ? 2 : 1);
      assert.equal(presses.size, phase === 3 ? 2 : 1);
      assert.equal([...presses.values()][0], phase >= (variant === 'normal' ? 2 : 1) ? 2 : 1);
      f.step(390);
      assert(!f.list().length);
      const stop = fixture(variant, phase);
      stop.step(140);
      const count = stop.calls.length;
      stop.d.reset(false);
      stop.step(390);
      assert.equal(stop.calls.length, count);
      assert(!stop.list().length);
      assert(!stop.d.weakPoints(390).length);
    }
});

test('An Ossuary survivor can walk clear of the closing jaw without crossing the bottom barricade', () => {
  const arena = runtimeArena('ossuary-works', 'normal'),
    f = { ...arena, hazardCircles: arena.lavaPits };
  for (const p of [
    { x: 1185.866, y: 901.668 },
    { x: 980.86, y: 926.712 },
    { x: 975.885, y: 933.127 },
  ]) {
    const boxes = cityPress(f, [p], p, 'y', 182);
    assert(boxes.length);
    assert(boxes.some((b) => segmentRect(p, p, b, 9)));
    const out = cityExit(f, p, (q) => boxes.every((b) => segmentRect(q, q, b, 23) === null));
    assert(out && distance(p, out) <= 216);
    assert(clearCaliperFloor(f, p, out, 9));
    assert(boxes.every((b) => !segmentRect(out, out, b, 9)));
  }
});

test('City Eater keeps cheeks and heart in reach on all six arenas and difficulties', () => {
  for (const { id } of data.arenas)
    for (const { id: difficulty } of data.difficulties) {
      const a = runtimeArena(id, difficulty),
        p = actor('one', a.playerSpawn.x - 105, a.playerSpawn.y);
      const c = {
        ...fixture().c,
        boss: a.bossSpawn,
        bounds: a.bounds,
        obstacles: a.obstacles,
        hazardCircles: a.lavaPits,
      };
      const { body, core, walls } = cityMouth(c, p);
      assert(clearCaliperFloor(c, body, body, 58));
      for (const target of [core, ...walls]) {
        assert(clearCaliperFloor(c, target, target, target === core ? 26 : 34));
        assert(!c.obstacles.some((b) => segmentRect(p, target, b, 5)));
        assert.equal(segmentCircle(p, target, body, 63), null);
        assert(
          ![core, ...walls].some(
            (q) => q !== target && segmentCircle(p, target, q, q === core ? 31 : 39) !== null,
          ),
        );
      }
      for (const axis of ['x', 'y'] as const)
        for (const side of [-1, 1]) {
          const mid = cityStreet(c, p, axis, side);
          const z = cityExit(c, p, (q) => Math.abs(q[axis] - mid) < 110);
          assert(z && distance(z, p) <= 216);
        }
    }
});

function play(variant: BossVariant = 'normal', classId: 'soldier' | 'swordsman' = 'soldier') {
  const g = new Game({
    mode: 'raid',
    seed: 4110,
    arenaSelection: 'fixed',
    openingArenaId: 'gatehouse',
    maxPlayers: 1,
    freePlay: { openingBossId: 'city-eater', variant },
  });
  const p = g.addPlayer('solo', 'Witness', classId);
  assert(g.start());
  return { g, p };
}
test('An ordinary Soldier makes and spends a tooth, then fires into the exposed heart', () => {
  const { g, p } = play(),
    home = xy(p);
  let spring = 0,
    shots = 0,
    hit = 0;
  const effects: string[] = [];
  while (g.combatTick < 310) {
    const v = viewOf(g, p.id),
      now = v.combatTick,
      j = v.bossCues.find((q) => q.kind === 'raid-jaw');
    const w = v.bossCues.find((q) => q.kind === 'raid-prop' && q.role === 'wall' && q.index === 0);
    const core = v.bossCues.find((q) => q.kind === 'raid-prop' && q.role === 'core');
    let to = home,
      fire = false,
      aim = 0;
    if (j?.kind === 'raid-jaw' && w?.kind === 'raid-prop') {
      const factor = (now < j.start + 32 ? 110 : 87) / distance(home, w);
      if (now >= j.start + 6 && (now < j.start + 32 || now > j.at + 3))
        to = { x: home.x + (home.x - w.x) * factor, y: home.y + (home.y - w.y) * factor };
    }
    if (core?.kind === 'raid-prop') {
      spring ||= now;
      fire = true;
      aim = Math.atan2(core.y - p.y, core.x - p.x);
      shots++;
    }
    const k = 1 / Math.max(11, distance(to, p));
    assert(
      g.submitInput('solo', {
        ...idleInput(),
        sequence: p.ack + 1,
        clientTick: now,
        moveX: (to.x - p.x) * k,
        moveY: (to.y - p.y) * k,
        fire,
        aim,
      }),
    );
    const hp = g.boss.health;
    g.step();
    hit += hp - g.boss.health;
    for (const e of g.drainEvents()) if (e.type === 'sound' && e.id.startsWith('city-')) effects.push(e.id);
  }
  assert.equal(spring, 231);
  assert(shots > 0 && hit > 0);
  assert.equal(p.damageTaken, 0);
  assert(effects.includes('city-door') && effects.includes('city-crack'));
  assert(effects.every(isBellSound));
});
test('A blade and a carbine can break the same cheek, and real cover blocks each delivery', () => {
  for (const id of ['swordsman', 'soldier'] as const)
    for (const closed of [false, true]) {
      const { g, p } = play('normal', id);
      while (g.combatTick < 61) g.step();
      const w = g.director.raids.weakPoints().find((q) => q.role === 'wall')!;
      Object.assign(p, { x: w.x, y: w.y + 82, oldX: w.x, oldY: w.y + 82 });
      if (closed)
        Object.defineProperty(g, 'arena', {
          value: {
            ...g.arena,
            obstacles: [...g.arena.obstacles, { x: p.x - 16, y: p.y - 27, width: 32, height: 7 }],
          },
        });
      const before = w.health;
      for (let i = 1; i <= 10; i++) {
        assert(
          g.submitInput(p.id, {
            ...idleInput(),
            sequence: i,
            clientTick: g.combatTick,
            aim: -Math.PI / 2,
            fire: i === 1,
          }),
        );
        g.step();
      }
      assert.equal(w.health < before, !closed, id);
    }
});
test('All forms use authored pressure only and retire the jaw on victory', () => {
  for (const variant of ['normal', 'brutal', 'crazed'] as const) {
    const { g, p } = play(variant);
    p.invulnerableUntil = 10000;
    const seen = new Set<string>();
    for (let t = 0; t < 430; t++) {
      g.step();
      const v = viewOf(g, p.id);
      assert(!v.warnings.length);
      assert(!g.brutalVolley.queuedProjectiles);
      for (const q of v.bossCues) {
        assert(!['variant-pressure', 'brutal-echo'].includes(q.kind));
        seen.add(q.kind);
      }
    }
    assert(['raid-jaw', 'raid-crush', 'raid-tongue'].every((k) => seen.has(k)));
    g.boss.health = 0;
    g.step();
    finishBossDefeat(g);
    assert(!g.director.raids.city.busy);
    assert(!g.bossCues().some((q) => q.kind.startsWith('raid-')));
  }
});

test('All fifteen optional guides and owner hints distinguish an arch, a tooth and a locked strike', () => {
  const f = fixture();
  const before = structuredClone(f.list()),
    home = structuredClone(f.p);
  f.raise();
  f.step(100);
  const bait = structuredClone(f.list());
  f.lead();
  const hold = structuredClone(f.list());
  assert.equal(new Set(data.locales.map((l) => cityGuide(l.id))).size, 15);
  for (const { id } of data.locales) {
    const states = [
      cityHint(id, 0, before, home),
      cityHint(id, 100, bait, home),
      cityHint(id, 125, hold, f.p),
    ];
    assert(states.every(Boolean));
    assert.equal(new Set(states).size, 3);
    assert.notEqual(cityHint(id, 125, hold, actor('other')), states[2]);
    assert.equal(cityHint(id, 500, hold, home), '');
  }
  assert.equal(cityGuide('__proto__'), cityGuide('en'));
  assert.equal(cityFrame(before, 0, false), 1);
  assert.equal(cityFrame(before, 0, true), 2);
  assert.equal(cityFrame(before, 83, false), 3);
  assert.equal(cityFrame(before, 84, true), 4);
  assert.equal(cityFrame(bait, 100, false), 5);
  assert.equal(cityRules.escapeWidthPx, 240);
});

test('The bite previews only scheduled tongues and retires the marks when the attack begins', () => {
  for (const [form, phase, second] of [
    ['normal', 0, 0],
    ['normal', 1, 2],
    ['brutal', 0, 2],
    ['brutal', 2, 1],
    ['crazed', 3, 1],
  ] as const) {
    const f = fixture(form, phase);
    const { j } = f;
    assert.equal(cityWallPips(j, j.first, j.start), 1);
    assert.equal(cityWallPips(j, 1 - j.first, j.at - 1), second);
    for (const i of [0, 1]) assert.equal(cityWallPips(j, i, j.at), 0);
    f.step(90);
    assert.equal(f.tongues().length, second === 1 ? 2 : 1);
    f.step(180);
    if (second === 2) assert(f.tongues().some((t) => t.wall !== j.first));
    if (second === 0) assert(!f.tongues().some((t) => t.wall !== j.first));
  }
});

test('Overlapping arches draw only real shelter, including narrow seams and an uncapped 50-player crowd', () => {
  const group = Array.from({ length: 50 }, (_, i) => ({
    x: 7 + 29 * (i % 8),
    y: 12 + 27 * Math.floor(i / 8),
  }));
  for (const doors of [
    [actor('a', 45, 45), actor('b', 125, 45)],
    [actor('a', 45, 45), actor('b', 45, 45)],
    [
      { x: 45, y: 48 },
      { x: 106.4, y: 94.75 },
      { x: 130, y: 130 },
    ],
    group,
  ]) {
    const { tiles, edges } = cityShelter(doors);
    const inside = (p: Vec) => doors.some((d) => underCityArch(p, d));
    for (let y = -40.2; y < 256; y += 3) {
      for (let x = -40.2; x < 295; x += 2) {
        const filled = tiles.filter((t) => x >= t.x && y >= t.y && x <= t.x + t.width && y <= t.y + t.height);
        assert.equal(filled.length, inside({ x, y }) ? 1 : 0);
      }
    }
    for (const [a, b] of edges) {
      const dx = a.x === b.x ? 0.001 : 0,
        dy = a.y === b.y ? 0.001 : 0;
      for (const f of [0.031, 0.214, 0.485, 0.915]) {
        const x = a.x + (b.x - a.x) * f,
          y = a.y + (b.y - a.y) * f;
        assert.notEqual(inside({ x: x - dx, y: y - dy }), inside({ x: x + dx, y: y + dy }));
      }
    }
    if (doors === group) assert(edges.length <= 8);
  }
});
