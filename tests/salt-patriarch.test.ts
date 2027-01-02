import assert from 'node:assert/strict';
import test from 'node:test';
import { isBellSound, saltSignals } from '../src/client/bell-sound.ts';
import { signatureHelp } from '../src/client/extension-ui.ts';
import { drawSaltCue, saltFrame } from '../src/client/salt-presentation.ts';
import { saltGuide, saltHint } from '../src/client/salt-text.ts';
import { clearCaliperFloor } from '../src/shared/anatomist-floor.ts';
import { runtimeArena } from '../src/shared/arena-layouts.ts';
import type { SignatureContext } from '../src/shared/boss-director.ts';
import { Game, data } from '../src/shared/game.ts';
import { distance, type Rect } from '../src/shared/geometry.ts';
import { saltCourse, saltPoint, saltCrystal, saltBars, saltProcession } from '../src/shared/salt-floor.ts';
import { SaltPatriarch, saltRules, saltContact } from '../src/shared/salt-patriarch.ts';
import { finishBossDefeat } from './helpers/boss-defeat.ts';
import { HZ, idleInput, type BossVariant, type Vec } from '../src/shared/protocol.ts';
import { viewOf } from '../src/shared/view.ts';

const bossId = 'salt-patriarch' as const;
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
  const machine = new SaltPatriarch(),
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

  const gates = () => cues().find((q) => q.kind === 'district-salt-gates')!;
  const crystal = () => cues().find((q) => q.kind === 'district-salt-crystal')!;
  const opening = () => cues().find((q) => q.kind === 'district-salt-open');
  return { machine, first, c, cues, until, cast, gates, crystal, opening, sounds, damage };
}
type Fixture = ReturnType<typeof fixture>;
function walk(f: Fixture, p: Actor, axis: 'x' | 'y', d: number) {
  p.oldX = p.x;
  p.oldY = p.y;
  p[axis] += d;
}
function cross(f: Fixture, pad = 0, sign = 1, offset = 0) {
  const gate = f.gates(),
    q = gate.pads[pad],
    p = f.first;
  move(p, {
    ...q,
    [gate.axis]: q[gate.axis] - sign * 30,
    [gate.axis === 'x' ? 'y' : 'x']: q[gate.axis === 'x' ? 'y' : 'x'] + offset,
  });
  f.c.interactors = [p.id];
  for (let i = 0; i < 10; i++) {
    walk(f, p, gate.axis, sign * 6);
    f.until(f.c.tick + 1);
  }
  move(p, p);
}

test('Each pair of gates moves inward with a separate warning and a true 200 px gap', () => {
  const f = fixture();
  f.cast();
  let gap = Infinity;
  for (const tick of [0, 120, 240]) {
    f.until(tick);
    const q = f.gates();
    assert.equal(q.step, tick / 120 + 1);
    assert.equal(q.at, tick);
    assert.equal(q.strike, tick + 48);
    assert.equal(q.until, tick + 78);
    assert.equal(q.pads.length, 2);
    assert.equal(q.bars.length, 4);
    const delta = Math.abs(q.pads[0][q.axis] - q.pads[1][q.axis]);
    assert(delta < gap && delta >= 120);
    gap = delta;
    for (const i of [0, 2]) assert.equal(distance(q.bars[i].a, q.bars[i + 1].a) - q.bars[i].width, 200);
    f.until(q.strike);
    assert.deepEqual(f.gates(), q);
    f.until(q.until);
    assert(!f.gates());
    assert(f.crystal());
  }
  f.until(360);
  assert(!f.machine.busy());
  assert.deepEqual(f.cues(), []);
});

test('Across either pad in either direction, a walk on the stripe edge breaks the whole step exactly once', () => {
  for (const pad of [0, 1])
    for (const sign of [-1, 1])
      for (const offset of [-78, 0, 78]) {
        const f = fixture();
        f.cast();
        const gates = f.gates();
        cross(f, pad, sign, offset);
        const o = f.opening();
        assert(o);
        assert.equal(o.at, 9);
        assert.equal(o.until, 111);
        assert.equal(o.resume, 138);
        assert.deepEqual(o.pad, gates.pads[pad]);
        assert.equal(f.machine.multiplier(8), 1);
        assert.equal(f.machine.multiplier(9), 1.8);
        assert.equal(f.machine.multiplier(110), 1.8);
        assert.equal(f.machine.multiplier(111), 1);
        assert.equal(f.machine.nextSignatureAt, 420);
        assert(!f.gates());
        f.until(137);
        assert(!f.crystal());
        assert.equal(f.damage.length, 0);
        f.until(138);
        assert.equal(f.crystal().strike, 174);
        f.until(180);
        assert.equal(f.gates().step, 2);
        assert.equal(f.sounds.filter((s) => s.id === 'salt-break').length, 1);
      }
});

test('Each successful crossing holds the next step for two seconds, including the next cast after step three', () => {
  const f = fixture();
  f.cast();
  for (const begin of [0, 180, 360]) {
    f.until(begin);
    assert.equal(f.gates().at, begin);
    cross(f);
    assert.equal(f.opening()?.at, begin + 9);
  }
  assert.equal(f.machine.nextSignatureAt, 540);
  f.until(539);
  assert(f.machine.busy());
  f.until(540);
  assert(!f.machine.busy());
});

test('One player can save the team during an active step and simultaneous crossings do not stack', () => {
  const f = fixture();
  f.cast();
  const g = f.gates();
  const peer = actor('two', g.pads[1]);
  f.c.targets.push(peer);
  f.until(g.strike);
  f.c.interactors = ['one', 'two'];
  for (const [i, p] of [f.first, peer].entries()) move(p, { ...g.pads[i], [g.axis]: g.pads[i][g.axis] - 30 });
  for (let i = 0; i < 9; i++) {
    walk(f, f.first, g.axis, 6);
    walk(f, peer, g.axis, 6);
    f.until(f.c.tick + 1);
  }
  assert.equal(f.opening()?.at, 57);
  assert.equal(f.machine.nextSignatureAt, 420);
  assert.equal(f.sounds.filter((s) => s.id === 'salt-break').length, 1);
  assert(!JSON.stringify(f.cues()).includes('one'));
  assert(!JSON.stringify(f.cues()).includes('two'));
});

test('No credit for loitering, blink movement, changing partners, changing pads or letting go', () => {
  for (const mode of [
    'stay',
    'blink',
    'pass',
    'release',
    'disconnect',
    'side',
    'pad',
    'retinue',
    'decoy',
    'invisible',
    'skip',
  ]) {
    const f = fixture();
    f.cast();
    const g = f.gates(),
      p = f.first,
      axis = g.axis,
      q = g.pads[0];
    if (mode === 'side') {
      cross(f, 0, 1, 79);
      assert(!f.opening());
      continue;
    }
    move(p, { ...q, [axis]: q[axis] - 30 });
    const second = actor('two', p);
    if (mode === 'retinue' || mode === 'decoy') p.id = mode + ':123';
    if (mode === 'invisible') f.c.aimTargets = [];
    for (let i = 0; i < 10; i++) {
      const current = mode === 'pass' && i >= 5 ? second : p;
      if (i === 5 && mode === 'pass') {
        move(second, p);
        f.c.targets = [second];
      }
      if (i === 5 && mode === 'pad') move(p, g.pads[1]);
      if (mode === 'disconnect') p.connected = i !== 4;
      f.c.interactors = mode === 'release' && i === 4 ? [] : [current.id];
      walk(f, current, axis, mode === 'stay' ? 0 : mode === 'blink' ? (i === 1 ? 60 : 0) : 6);
      if (mode === 'skip' && i === 5) f.c.tick++;
      f.until(f.c.tick + 1);
    }
    assert(!f.opening(), mode);
    assert.equal(f.machine.nextSignatureAt, 360);
  }
});

test('A live wall checks the swept body and only charges once per actor even across several wings', () => {
  const f = fixture();
  f.cast();
  const g = f.gates();
  const p = f.first,
    q = g.bars[0].a,
    axis = g.axis;
  move(p, { ...q, [axis]: q[axis] - 45 });
  f.until(47);
  assert(!f.damage.length);
  walk(f, p, axis, 90);
  f.until(48);
  assert.equal(f.damage.length, 1);
  move(p, g.bars[3].a);
  f.c.targets.push(actor('peer', p));
  f.until(77);
  assert.deepEqual(
    f.damage.map((d) => [d.id, d.amount]),
    [
      ['one', 18],
      ['peer', 18],
    ],
  );
});
test('A crystal stays at the warned point, deals one hit across four axes and locks a fresh repeat', () => {
  const f = fixture('crazed', 3);
  f.cast();
  f.until(78);
  const first = f.crystal();
  assert(!first.repeat);
  assert.equal(first.bars.length, 4);
  assert.equal(first.at, 78);
  assert.equal(first.strike, 114);
  assert.equal(first.until, 120);
  const peer = actor('two', first.center);
  f.c.targets.push(peer);
  move(f.first, { x: 280, y: 810 });
  f.until(113);
  assert.deepEqual(f.crystal(), first);
  f.until(119);
  assert.deepEqual(
    f.damage.filter((d) => d.tick >= 78),
    [{ id: 'two', amount: 22, tick: 114 }],
  );
  move(peer, { x: 320, y: 705 });
  f.until(120);
  const repeat = f.crystal();
  assert(repeat.repeat);
  assert.equal(repeat.strike, 156);
  assert.deepEqual(repeat.center, point(peer));
  assert.notDeepEqual(repeat.center, first.center);
  f.until(162);
  assert.equal(f.gates().step, 2);
});

test('Committed warning clocks, movement and the selected score survive phase changes and detached view mutation', () => {
  const f = fixture();
  f.cast();
  const cues = f.cues();
  const pillar = cues.find((q) => q.kind === 'district-salt-pillar')!;
  const gate = f.gates();
  gate.pads[0].x = -1;
  gate.bars[0].a.x = -1;
  f.c.phase = 3;
  f.c.variant = 'crazed';
  f.c.brutal = true;
  f.until(26);
  assert.deepEqual(f.cues(), cues);
  f.until(27);
  assert.deepEqual(f.c.boss, pillar.landing);
  f.until(75);
  assert.deepEqual(f.c.boss, pillar.end);
  f.until(78);
  assert.equal(f.crystal().bars.length, 1);
  f.until(120);
  assert.equal(f.gates().step, 2);
  f.until(360);
  f.cast();
  f.until(438);
  assert.equal(f.crystal().bars.length, 4);
});

test('Normal, Brutal and Crazed have eleven distinct scores with fully warned repeats', () => {
  const scores = new Set<string>();
  for (const variant of ['normal', 'brutal', 'crazed'] as const)
    for (let i = 0; i < (variant === 'normal' ? 3 : 4); i++) {
      const f = fixture(variant, i),
        rows: string[] = [];
      f.cast();
      const until = f.machine.nextSignatureAt;
      for (let t = 0; t < until; t++) {
        f.until(t);
        const q = f.crystal();
        if (q && q.at === t) {
          assert.equal(q.strike - t, 36);
          rows.push((q.repeat ? '+' : '-') + q.bars.length);
        }
      }
      assert.equal(rows.filter((x) => x[0] === '-').length, 3);
      assert.equal(until, 360 + 42 * (rows.length - 3));
      scores.add(rows.join(''));
    }
  assert.equal(scores.size, 11);
});

test('Interruption cancels pending salt and preserves an earned opening only up to its original expiry', () => {
  const f = fixture();
  f.cast();
  f.machine.interrupt(0);
  assert.deepEqual(f.cues(), []);
  f.cast();
  cross(f);
  const opening = f.opening()!;
  assert(opening);
  f.machine.interrupt(f.c.tick);
  assert.deepEqual(f.cues(), [opening]);
  f.until(opening.until);
  assert(!f.machine.busy());
  assert.equal(f.machine.multiplier(f.c.tick), 1);
  f.cast();
  cross(f);
  f.machine.reset(true);
  assert.deepEqual(f.cues(), []);
});

test('Baby cover, Hellish lava and the factory chicane leave two crossable gates, a full stride and a dry crystal escape', () => {
  for (const a of data.arenas)
    for (const d of ['baby', 'normal', 'hellish'] as const) {
      const arena = runtimeArena(a.id, d);
      const f = { ...arena, hazardCircles: arena.lavaPits, boss: arena.bossSpawn, radius: 58 };
      const pair = saltCourse(f, arena.playerSpawn, 1);
      assert(pair);
      for (const t of pair)
        for (const i of [0, 1, 2]) {
          const bars = saltBars(f, t, i);
          for (const b of bars) assert(clearCaliperFloor(f, b.a, b.b, b.width / 2));
          for (let side = -78; side <= 78; side += 3) {
            const start = saltPoint(t, i, -34, side),
              end = saltPoint(t, i, 34, side);
            assert(clearCaliperFloor(f, start, end, 9));
            assert(!saltContact(start, end, bars));
          }
          const p = saltPoint(t, i);
          const plan = saltProcession(f, p, i + 1);
          assert(plan);
          assert(clearCaliperFloor(f, plan.landing, plan.end, 59));
          assert(distance(plan.landing, plan.end) >= 40);
          const burst = saltCrystal(f, p, 4, 0);
          assert(burst);
          assert(saltContact(p, p, burst.bars));
          assert(clearCaliperFloor(f, p, burst.exit, 9));
          assert(!saltContact(burst.exit, burst.exit, burst.bars));
        }
    }
});

test('Localized instructions identify the crossing, the danger and the team window separately', () => {
  const f = fixture(),
    other = fixture();
  f.cast();
  other.cast();
  other.until(78);
  const gates = f.cues();
  cross(f);
  const opened = f.cues(),
    hazard = other.cues();
  const locales = data.locales.map((l) => l.id);
  assert.equal(new Set(locales.map(saltGuide)).size, 15);
  for (const locale of locales) {
    assert(!/[{}]|undefined/.test(saltGuide(locale)));
    const danger = saltHint(locale, 78, hazard, other.first);
    const open = saltHint(locale, 10, opened);
    assert.equal(saltHint(locale, 78, [...opened, ...hazard], other.first), danger);
    assert.equal(new Set([saltHint(locale, 0, gates), danger, open, saltHint(locale, 120, [])]).size, 4);
  }
  assert.equal(saltGuide('__proto__'), saltGuide('en'));
});

test('Distinct shipped effects, motion-safe pose selection and both physical thresholds remain available', () => {
  const f = fixture();
  f.cast();
  const frames = new Set([saltFrame([], 0, false)]);
  for (const t of [0, 24, 39, 48, 57, 78, 114]) {
    f.until(t);
    frames.add(saltFrame(f.cues(), t, false));
    assert.equal(saltFrame(f.cues(), t, true), 0);
  }
  const g = fixture();
  g.cast();
  const gate = g.gates();
  cross(g);
  frames.add(saltFrame(g.cues(), 10, false));
  assert.deepEqual([...frames].sort(), [0, 1, 2, 3, 4, 5, 6]);
  const signals = new Set([...f.sounds, ...g.sounds].map((s) => s.id));
  assert.equal(signals.size, 6);
  assert([...signals].every(isBellSound));
  assert.equal(new Set(Object.values(saltSignals)).size, 6);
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
      for (const q of [gate, ...f.cues(), ...g.cues()])
        drawSaltCue(pen as never, pen as never, q, q.at + 2, reduced, true, contrast, g.c.boss);
      for (const p of gate.pads)
        for (const sign of [-1, 1]) {
          const k = gate.axis === 'x' ? 1 : 2,
            other = 3 - k;
          assert(
            rows.some(
              (r) =>
                r[0] === 'lineBetween' &&
                r[k] === p[gate.axis] + sign * saltRules.across &&
                Math.abs(Number(r[other]) - Number(r[other + 2])) === 2 * saltRules.halfPad,
            ),
          );
        }
      assert(!rows.flat().some((x) => typeof x === 'number' && !Number.isFinite(x)));
    }
});

test('Real movement and primary fire earn a team opening on every starting floor', () => {
  for (const a of data.arenas) {
    const g = new Game({
      mode: 'long',
      maxPlayers: 1,
      arenaSelection: 'fixed',
      openingArenaId: a.id,
      freePlay: { openingBossId: bossId, variant: 'normal' },
    });
    const p = g.addPlayer('solo', 'Pilgrim', 'soldier');
    assert(g.start());
    let breaks = 0,
      damage = 0;
    let entry: Vec | undefined,
      end: Vec | undefined,
      walking = false;
    for (let n = 1; n <= 6 * HZ && g.phase === 'combat'; n++) {
      const v = viewOf(g, 'solo'),
        q = v.bossCues.find((c) => c.kind === 'district-salt-gates');
      if (q && q.kind === 'district-salt-gates') {
        if (!entry) {
          const pad = q.pads[0],
            axis = q.axis,
            s = p[axis] < pad[axis] ? -1 : 1;
          entry = { ...pad, [axis]: pad[axis] + 33 * s };
          end = { ...pad, [axis]: pad[axis] - 33 * s };
        }
        if (distance(entry, p) < 7) walking = true;
        assert.equal(signatureHelp(v, 'en', p.id), saltHint('en', v.combatTick, v.bossCues, p));
      }
      const goal = walking ? end : entry;
      const d = goal ? Math.max(distance(p, goal), 12) : 1;
      const aim = Math.atan2(g.boss.y - p.y, g.boss.x - p.x);
      assert(
        g.submitInput(p.id, {
          ...idleInput(),
          sequence: n,
          clientTick: g.combatTick,
          moveX: goal ? (goal.x - p.x) / d : 0,
          moveY: goal ? (goal.y - p.y) / d : 0,
          interact: !!q,
          aim,
          fire: true,
        }),
      );
      const hp = g.boss.health;
      g.step();
      if (g.director.district.salt.multiplier(g.combatTick) > 1) damage += hp - g.boss.health;
      for (const event of g.drainEvents()) if (event.type === 'sound' && event.id === 'salt-break') breaks++;
    }
    assert.deepEqual([breaks, p.damageTaken], [1, 0], a.id);
    assert(damage > 0, a.id);
  }
});

test('Normal and advanced forms own the attack schedule and retire every cue at victory', () => {
  for (const variant of ['normal', 'brutal', 'crazed'] as const) {
    const g = new Game({ mode: 'long', maxPlayers: 1, freePlay: { openingBossId: bossId, variant } });
    const p = g.addPlayer('solo', 'Reader', 'soldier');
    assert(g.start());
    let gates = 0,
      repeat = 0;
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
        if (q.kind === 'district-salt-gates' && q.at === v.combatTick) gates++;
        if (q.kind === 'district-salt-crystal' && q.at === v.combatTick && q.repeat) repeat++;
        if (q.kind === 'district-salt-pillar' && q.arrive === v.combatTick)
          assert.deepEqual(point(v.boss), q.landing);
      }
    }
    assert.equal(gates, 3);
    assert.equal(repeat > 0, variant !== 'normal');
    g.boss.health = 0;
    g.step();
    finishBossDefeat(g);
    assert(!g.director.district.salt.busy());
    assert(!g.director.district.salt.cues().length);
  }
});
