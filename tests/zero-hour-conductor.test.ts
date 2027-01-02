import assert from 'node:assert/strict';
import test from 'node:test';
import { isBellSound, conductorSignals } from '../src/client/bell-sound.ts';
import { regentApproach } from '../src/shared/regent-floor.ts';
import { drawConductorCue, conductorFrame } from '../src/client/conductor-presentation.ts';
import { conductorGuide, conductorHint } from '../src/client/conductor-text.ts';
import { clearCaliperFloor } from '../src/shared/anatomist-floor.ts';
import { runtimeArena } from '../src/shared/arena-layouts.ts';
import type { SignatureContext } from '../src/shared/boss-director.ts';
import { Game, data } from '../src/shared/game.ts';
import { distance, type Rect } from '../src/shared/geometry.ts';
import { keyPoint, keyBox, stampRadius, conductorStage } from '../src/shared/conductor-floor.ts';
import {
  ZeroHourConductor,
  conductorRules,
  conductorHits,
  countStamps,
  batonSpot,
} from '../src/shared/zero-hour-conductor.ts';
import { finishBossDefeat } from './helpers/boss-defeat.ts';
import { HZ, idleInput, type BossVariant, type Vec } from '../src/shared/protocol.ts';
import { viewOf } from '../src/shared/view.ts';

const bossId = 'zero-hour-conductor' as const;
type Actor = SignatureContext['targets'][number] & { connected?: boolean; status?: string };
const point = ({ x, y }: Vec): Vec => ({ x, y });
const actor = (id: string, { x, y }: Vec, connected = true): Actor => ({
  id,
  x,
  y,
  oldX: x,
  oldY: y,
  connected,
  status: 'active',
});
function move(player: Actor, p: Vec) {
  Object.assign(player, point(p), { oldX: p.x, oldY: p.y });
}
function fixture(variant: BossVariant = 'normal', phase = 0, obstacles: Rect[] = []) {
  const machine = new ZeroHourConductor(),
    first = actor('one', { x: 815, y: 610 });
  let serial = 1;
  const damage: { id: string; amount: number; tick: number }[] = [],
    sounds: { id: string; tick: number }[] = [];
  const c: SignatureContext = {
    bossId,
    tick: 0,
    boss: { x: 770, y: 334 },
    radius: 58,
    targets: [first],
    bounds: { x: 0, y: 0, width: 1600, height: 1000 },
    obstacles,
    phase,
    variant,
    brutal: variant !== 'normal',
    damageScale: 1,
    id: () => serial++,
    damage: (id, amount) => damage.push({ id, amount, tick: c.tick }),
    cueSound: (id) => sounds.push({ id, tick: c.tick }),
    spawnRat: () => {},
  };
  const cues = () => machine.cues();
  const until = (n: number) => {
    while (c.tick < n) {
      c.tick++;
      machine.step(c);
    }
  };
  const cast = () => {
    machine.cast(c);
    machine.step(c);
  };

  const count = () => cues().find((q) => q.kind === 'endless-count')!;
  const spot = () => cues().find((q) => q.kind === 'endless-spotlight')!;
  const opening = () => cues().find((q) => q.kind === 'endless-ovation');
  return { machine, first, c, cues, until, cast, count, spot, opening, sounds, damage };
}
type Fixture = ReturnType<typeof fixture>;

function mark(f: Fixture, amount: number) {
  const q = f.count();
  for (const [i, step] of q.order.entries()) {
    const p = { ...step.center };
    if (i >= amount)
      p[q.stage.axis === 'x' ? 'y' : 'x'] +=
        step.center[q.stage.axis === 'x' ? 'y' : 'x'] > q.stage.center[q.stage.axis === 'x' ? 'y' : 'x']
          ? -32
          : 32;
    move(f.first, p);
    f.until(q.first + 27 * i);
  }
}

test('Eleven patterns stay locked through phase changes with adjacent steps and a separate moving podium', () => {
  const shapes = new Set<string>();
  for (const variant of ['normal', 'brutal', 'crazed'] as const)
    for (let phase = 0; phase < (variant === 'normal' ? 3 : 4); phase++) {
      const f = fixture(variant, phase);
      f.cast();
      const q = f.count();
      assert(q.first >= 54 && q.arrive === 27);
      assert.equal(q.first + 276, f.machine.nextSignatureAt);
      const axis = q.stage.axis === 'x' ? 'y' : 'x';
      shapes.add(
        JSON.stringify(
          q.order.map((s) => [s.lane, Math.round((s.center[axis] - q.stage.center[axis]) * q.stage.side)]),
        ),
      );
      for (const [i, step] of q.order.entries()) {
        assert(!conductorHits(q.stage, step.lane, step.center, step.center));
        if (i) {
          assert.equal(Math.abs(step.lane - q.order[i - 1].lane), 1);
          assert(distance(step.center, q.order[i - 1].center) <= 90);
        }
      }
      f.c.phase = 0;
      f.c.variant = 'normal';
      f.c.brutal = false;
      f.c.tick = 1;
      f.cast();
      f.until(q.arrive);
      assert.deepEqual(point(f.c.boss), q.landing);
      for (const [i, step] of q.order.entries()) {
        move(f.first, step.center);
        f.until(q.first + i * 27 - 1);
        assert.equal(f.count().index, i);
        f.until(q.first + i * 27);
        assert.equal(f.count().index, i + 1);
        assert.deepEqual(f.count().order, q.order);
      }
      assert(distance(q.finish, f.c.boss) < 1e-7);
      assert(f.opening()?.perfect);
      assert.equal(f.damage.length, 0);
    }
  assert.equal(shapes.size, 11);
});

test('Four clean beats grant one extra 1.2 s and three still cancel all drops', () => {
  for (const n of [3, 4]) {
    const f = fixture();
    f.cast();
    const q = f.count();
    mark(f, n);
    const open = f.opening();
    assert(open);
    assert.equal(open.at, q.first + 81);
    assert.equal(open.until - open.at, n === 3 ? 108 : 144);
    assert.equal(countStamps(f.count().mask), n);
    assert.equal(open.perfect, n === 4);
    assert.equal(f.machine.multiplier(open.at - 1), 1);
    assert.equal(f.machine.multiplier(open.at), 1.9);
    f.until(open.until - 1);
    assert.equal(f.machine.multiplier(f.c.tick), 1.9);
    f.until(open.until);
    assert.equal(f.machine.multiplier(f.c.tick), 1);
    f.until(q.first + 276);
    assert(!f.machine.busy);
    assert.equal(f.sounds.filter((s) => s.id === 'conductor-rest').length, 1);
    assert(!f.sounds.some((s) => s.id === 'conductor-point'));
  }
});

test('The party shares one bit per beat, even when its members trade places or stamp together', () => {
  const f = fixture(),
    b = actor('two', f.first);
  f.c.targets.push(b);
  f.cast();
  const q = f.count();
  f.c.aimTargets = [];
  for (const [i, s] of q.order.entries()) {
    move(f.first, i === 1 ? q.landing : s.center);
    move(b, i === 2 ? q.landing : s.center);
    f.until(q.first + i * 27);
    assert.equal(f.count().mask, (1 << (i + 1)) - 1);
  }
  assert(f.opening()?.perfect);
  assert.equal(f.sounds.filter((s) => s.id === 'conductor-stamp').length, 4);
});

test('Only connected survivors can earn credit, and only visible survivors can draw the stage or a spotlight', () => {
  const f = fixture(),
    absent = actor('two', f.first, false);
  const others = [absent, actor('decoy:8', f.first), actor('retinue:2', f.first)];
  f.c.targets.push(...others);
  f.c.aimTargets = others;
  f.cast();
  assert(!f.machine.busy);
  f.c.aimTargets = [f.first];
  f.cast();
  const q = f.count();
  move(f.first, q.landing);
  for (const [i, s] of q.order.entries()) {
    for (const p of others) move(p, s.center);
    f.until(q.first + 27 * i);
  }
  assert.equal(f.count().mask, 0);
  assert(!f.opening());
  f.c.aimTargets = [];
  f.until(q.first + 276);
  assert(!f.sounds.some((s) => s.id === 'conductor-point'));
  assert(!f.machine.busy);
});

test('The ring edge counts, the rest of the safe lane does not, and crossing a live edge hurts once', () => {
  const f = fixture();
  f.cast();
  const q = f.count(),
    along = q.stage.axis === 'x' ? 'y' : 'x';
  const [a, b, d, e] = q.order.map((s) => s.center);
  move(f.first, { ...a, [along]: a[along] + stampRadius });
  f.until(q.first);
  assert.equal(f.count().mask, 1);
  move(f.first, { ...b, [along]: b[along] + stampRadius + 0.01 });
  f.until(q.first + 27);
  assert.equal(f.count().mask, 1);
  move(f.first, d);
  const start = keyPoint(q.stage, q.order[2].lane === 0 ? 3 : 0);
  f.first.oldX = start.x;
  f.first.oldY = start.y;
  f.until(q.first + 54);
  assert.equal(f.count().mask, 1);
  move(f.first, e);
  f.until(q.first + 81);
  assert.equal(f.count().mask, 9);
  assert.deepEqual(f.damage, [{ id: 'one', tick: q.first + 54, amount: 14 }]);
});

test('Each miss below three earns a new, individually warned strike that never follows after locking', () => {
  for (const n of [0, 1, 2]) {
    const f = fixture('crazed');
    f.cast();
    const q = f.count();
    mark(f, n);
    assert(!f.opening());
    assert(!f.damage.length);
    for (let k = 0; k < 4 - n; k++) {
      f.until(q.until + 45 * k);
      const spot = f.spot();
      assert.equal(spot.remaining, 3 - n - k);
      assert.equal(spot.strike - spot.at, 36);
      assert(distance(spot.center, f.first) <= spot.radius);
      move(f.first, { x: spot.center.x + 130, y: spot.center.y });
      f.until(spot.strike - 1);
      assert.deepEqual(f.spot(), spot);
      f.first.oldX = spot.center.x - 130;
      f.until(spot.strike);
      assert.equal(f.damage.length, k + 1);
      move(f.first, spot.center);
      f.until(spot.until - 1);
      assert.equal(f.damage.length, k + 1);
    }
    assert(f.damage.every((a) => a.amount === 22));
    assert.equal(f.machine.multiplier(f.c.tick), 1);
    f.until(q.first + 276);
    assert(!f.machine.busy);
  }
});

test('Snapshots detach nested positions, show no player identity, and keep score private until the strike', () => {
  const f = fixture();
  f.cast();
  const before = f.count(),
    copy = f.count();
  copy.stage.center.x += 300;
  copy.order[0].center.x = 0;
  copy.landing.y = 0;
  copy.finish.x = 0;
  copy.mask = 15;
  assert.deepEqual(f.count(), before);
  move(f.first, before.order[0].center);
  f.until(before.first - 1);
  assert.equal(f.count().mask, 0);
  f.until(before.first);
  assert.equal(f.count().mask, 1);
  for (const p of [before.landing, before.finish, before.stage.center, ...before.order.map((s) => s.center)])
    assert.deepEqual(Object.keys(p).sort(), ['x', 'y']);
  assert(!JSON.stringify(f.cues()).includes('"one"'));
  f.until(before.until);
  const spot = f.spot();
  assert(spot);
  spot.center.y = -1;
  assert(f.spot().center.y > 0);
});

test('Interruption clears warnings and queued drops, keeps earned time, and encounter reset clears both', () => {
  for (const at of ['count', 'drop', 'reward']) {
    const f = fixture();
    f.cast();
    const q = f.count();
    if (at === 'drop') {
      mark(f, 0);
      f.until(q.until);
    }
    if (at === 'reward') mark(f, 3);
    const reward = f.opening();
    f.machine.interrupt(f.c.tick);
    assert.deepEqual(f.cues(), reward ? [reward] : []);
    if (reward) {
      assert.equal(f.machine.multiplier(f.c.tick), 1.9);
      assert.equal(f.machine.multiplier(reward.until), 1);
    }
    f.until(q.first + 276);
    assert(!f.machine.busy && !f.damage.length);
    f.cast();
    assert(f.machine.busy);
    f.machine.reset(true);
    assert(!f.machine.busy && !f.cues().length);
  }
});

test('Obstructed and flush-wall starts cannot draw unavoidable attacks, and dry approaches are budgeted at Tank speed', () => {
  const block = { x: 200, y: 260, width: 32, height: 100 },
    f = fixture('normal', 0, [block]);
  const p = { x: 191, y: 321 };
  assert(!conductorStage(f.c, p, 0, 1, 0));
  assert(!batonSpot(f.c, p, 66));
  const mobile = { ...p, x: 190.9994 };
  assert(batonSpot(f.c, mobile, 66));
  for (const a of data.arenas)
    for (const difficulty of ['baby', 'normal', 'hellish']) {
      const map = runtimeArena(a.id, difficulty),
        floor = { ...map, hazardCircles: map.lavaPits };
      const route = conductorStage({ ...floor, boss: map.bossSpawn, radius: 58 }, map.playerSpawn, 1, 0, 18);
      assert(route);
      assert(clearCaliperFloor(floor, route.arrival, route.finish, 59));
      for (let i = 0; i < 4; i++)
        assert(
          clearCaliperFloor(floor, keyPoint(route.stage, i, -18), keyPoint(route.stage, i, 18), stampRadius),
        );
      const spot = batonSpot(floor, map.playerSpawn, 80);
      assert(spot);
      assert(distance(spot, spot.exit) > spot.radius + 9 && distance(map.playerSpawn, spot.exit) <= 114.001);
    }
});

test('The local guide and active prompts distinguish entering, holding, dodging and the two team rewards', () => {
  const f = fixture(),
    g = fixture(),
    bad = fixture();
  f.cast();
  g.cast();
  bad.cast();
  const start = f.cues(),
    q = f.count();
  mark(f, 4);
  mark(g, 3);
  mark(bad, 0);
  bad.until(bad.count().until);
  const spot = bad.spot();
  const locales = data.locales.map((l) => l.id);
  assert.equal(new Set(locales.map(conductorGuide)).size, 15);
  for (const locale of locales) {
    assert(!/[{}]|undefined/.test(conductorGuide(locale)));
    const normal = conductorHint(locale, 0, []);
    assert.equal(conductorHint(locale, spot.strike, bad.cues(), spot.center), normal);
    assert.equal(conductorHint(locale, spot.at, bad.cues(), { x: -200, y: -200 }), normal);
    const hints = [
      normal,
      conductorHint(locale, 0, start),
      conductorHint(locale, 0, start, q.order[0].center),
      conductorHint(locale, spot.at, bad.cues(), spot.center),
      conductorHint(locale, f.c.tick, f.cues()),
      conductorHint(locale, g.c.tick, g.cues()),
    ];
    assert.equal(new Set(hints).size, 6, locale);
  }
  assert.equal(conductorGuide('__proto__'), conductorGuide('en'));
});

test('All six signals and motion poses resolve, and both display modes outline the true four lanes and one target', () => {
  const f = fixture();
  f.cast();
  const q = f.count(),
    frames = new Set([conductorFrame([], 0, false)]);
  const g = fixture();
  g.cast();
  mark(g, 4);
  for (let t = 0; t <= q.until + 42; t++) {
    f.until(t);
    frames.add(conductorFrame(f.cues(), t, false));
    assert.equal(conductorFrame(f.cues(), t, true), 0);
  }
  frames.add(conductorFrame(g.cues(), g.c.tick, false));
  assert.deepEqual([...frames].sort(), [0, 1, 2, 3, 4, 5, 6]);
  const signals = new Set([...f.sounds, ...g.sounds].map((s) => s.id));
  assert.equal(signals.size, 6);
  assert([...signals].every(isBellSound));
  assert.equal(new Set(Object.values(conductorSignals)).size, 6);
  for (const reduced of [true, false])
    for (const contrast of [true, false]) {
      const rows: unknown[][] = [];
      const pen: object = new Proxy(
        {},
        {
          get:
            (_, key) =>
            (...args: unknown[]) => {
              rows.push([key, ...args]);
              return pen;
            },
        },
      );
      drawConductorCue(pen as never, pen as never, q, 2, reduced, true, contrast, g.c.boss);
      const boxes = rows.filter((r) => r[0] === 'fillRect').map((r) => r.slice(1));
      assert.deepEqual(
        boxes,
        [0, 1, 2, 3].map((i) => Object.values(keyBox(q.stage, i))),
      );
      const a = q.order[0].center;
      assert(
        rows.some((r) => r[0] === 'strokeCircle' && r[1] === a.x && r[2] === a.y && r[3] === stampRadius),
      );
      const spot = f.spot();
      drawConductorCue(pen as never, pen as never, spot, spot.at + 2, reduced, true, contrast, f.c.boss);
      assert(
        rows.some(
          (r) =>
            r[0] === 'fillCircle' && r[1] === spot.center.x && r[2] === spot.center.y && r[3] === spot.radius,
        ),
      );
      assert(!rows.flat().some((x) => typeof x === 'number' && !Number.isFinite(x)));
    }
});

test('Walking and firing through the normal input path earns real damage on every arena', () => {
  for (const a of data.arenas) {
    const g = new Game({
      mode: 'endless',
      arenaSelection: 'fixed',
      openingArenaId: a.id,
      maxPlayers: 1,
      freePlay: { openingBossId: bossId, variant: 'normal' },
    });
    const p = g.addPlayer('solo', 'Dancer', 'soldier');
    assert(g.start());
    const floor = { ...g.arena, hazardCircles: g.arena.lavaPits };
    let damage = 0,
      rests = 0;
    for (let n = 1; n <= 9 * HZ; n++) {
      const v = viewOf(g, p.id),
        q = v.bossCues.find((c) => c.kind === 'endless-count');
      const center = q?.order[q.index]?.center;
      const step = center && regentApproach(floor, p, center, 710)?.via;
      const target = step ?? center;
      const d = target ? Math.max(distance(p, target), 10) : 1;
      const aim = Math.atan2(v.boss.y - p.y, v.boss.x - p.x);
      assert(
        g.submitInput(p.id, {
          ...idleInput(),
          sequence: n,
          clientTick: g.combatTick,
          moveX: target ? (target.x - p.x) / d : 0,
          moveY: target ? (target.y - p.y) / d : 0,
          aim,
          fire: true,
        }),
      );
      const hp = g.boss.health;
      g.step();
      if (g.director.endless.conductor.multiplier(g.combatTick) === conductorRules.multiplier)
        damage += hp - g.boss.health;
      for (const event of g.drainEvents())
        if (event.type === 'sound' && event.id === 'conductor-rest') rests++;
    }
    assert.deepEqual([rests, p.damageTaken], [1, 0], a.id);
    assert(damage > 0, a.id);
  }
});

test('The three forms own their warnings and retire live cues at victory', () => {
  for (const variant of ['normal', 'brutal', 'crazed'] as const) {
    const g = new Game({ mode: 'endless', maxPlayers: 1, freePlay: { openingBossId: bossId, variant } });
    const p = g.addPlayer('solo', 'Reader', 'soldier');
    assert(g.start());
    let counts = 0,
      spots = 0;
    for (let n = 0; n < 14 * HZ; n++) {
      p.invulnerableUntil = g.combatTick + 2;
      g.step();
      const v = viewOf(g, p.id);
      assert(
        !v.warnings.length &&
          !v.bossCues.some((q) => q.kind === 'variant-pressure' || q.kind === 'brutal-echo'),
      );
      assert.equal(g.brutalVolley.queuedProjectiles, 0);
      for (const q of v.bossCues) {
        if (q.kind === 'endless-count' && q.at === v.combatTick) counts++;
        if (q.kind === 'endless-spotlight' && q.at === v.combatTick) spots++;
        if (q.kind === 'endless-count' && q.arrive === v.combatTick)
          assert.deepEqual(point(v.boss), q.landing);
      }
    }
    assert(counts >= 1 && spots >= 2);
    g.boss.health = 0;
    g.step();
    finishBossDefeat(g);
    assert(!g.director.endless.conductor.busy);
    assert(!g.director.endless.conductor.cues().length);
  }
});
