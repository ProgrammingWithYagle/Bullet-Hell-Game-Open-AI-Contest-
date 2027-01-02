import assert from 'node:assert/strict';
import test from 'node:test';
import { isBellSound } from '../src/client/bell-sound.ts';
import { saintFooting, saintFrame } from '../src/client/saint-presentation.ts';
import { saintGuide, saintHint } from '../src/client/saint-text.ts';
import { Prediction } from '../src/client/prediction.ts';
import { HZ, idleInput, type BossVariant, type Vec } from '../src/shared/protocol.ts';
import type { SignatureContext } from '../src/shared/boss-director.ts';
import { viewOf } from '../src/shared/view.ts';
import { Game, data } from '../src/shared/game.ts';
import { raidMovement } from '../src/shared/raid-director.ts';
import { runtimeArena } from '../src/shared/arena-layouts.ts';
import { clearCaliperFloor } from '../src/shared/anatomist-floor.ts';
import { distance, segmentRect } from '../src/shared/geometry.ts';
import { LastBreathSaint, saintHeadings, saintRules as r } from '../src/shared/last-breath-saint.ts';
import { saintStation, sailContact, offset, bearing } from '../src/shared/saint-floor.ts';
import { finishBossDefeat } from './helpers/boss-defeat.ts';

const player = (id = 'one', x = 800, y = 700) => ({
  id,
  x,
  y,
  oldX: x,
  oldY: y,
  connected: true,
  privateField: 'secret',
});
type Actor = ReturnType<typeof player>;
const put = (p: Actor, q: Vec) => Object.assign(p, { x: q.x, y: q.y, oldX: q.x, oldY: q.y });
const move = (p: Actor, q: Vec) => Object.assign(p, { oldX: p.x, oldY: p.y, x: q.x, y: q.y });
function fixture(phase = 0, variant: BossVariant = 'normal', people = [player()]) {
  const d = new LastBreathSaint(),
    p = people[0],
    sounds: string[] = [];
  const damage: { id: string; t: number; amount: number }[] = [],
    sent: { amount: number; owner?: string }[] = [];
  let serial = 0;
  const shots: { id: number; angle: number; at: number; from: Vec }[] = [],
    dead = new Set<number>(),
    controlled: { id: number; tick: number; x: number; y: number }[] = [];
  const c: SignatureContext = {
    tick: 0,
    phase,
    bossId: 'last-breath-saint',
    boss: { x: 800, y: 250 },
    radius: 58,
    bossMaximumHealth: 10000,
    variant,
    brutal: variant !== 'normal',
    damageScale: 1,
    targets: people,
    obstacles: [],
    id: () => ++serial,
    spawnRat() {},
    damage: (id, amount) => damage.push({ id, t: c.tick, amount }),
    hurtBoss: (amount, owner) => sent.push({ amount, owner }),
    cueSound: (k) => sounds.push(k),
    interactors: [],
    emitHostile: (point, angle, speed, amount, radius) => {
      assert.equal(speed, 90);
      assert.equal(amount, r.damage);
      assert.equal(radius, 5);
      const id = c.id();
      shots.push({ id, angle, at: c.tick, from: { x: point.x, y: point.y } });
      return id;
    },
    controlShot: (id, x, y) => {
      assert(!dead.has(id));
      controlled.push({ id, tick: c.tick, x, y });
      return true;
    },
    removeHostile: (id) => {
      assert(!dead.has(id));
      dead.add(id);
      d.forgetShot(id);
    },
  };
  assert.equal(d.begin(c), 420);
  const cues = () => d.cues(c.tick),
    m = cues().find((q) => q.kind === 'raid-mask')!;
  const pads = cues().filter((q) => q.kind === 'raid-pad'),
    waves = cues()
      .filter((q) => q.kind === 'raid-state')
      .filter((q) => q.style === 'exhale');
  const open = () => cues().find((q) => q.kind === 'raid-airway');
  const cloth = (owner = p.id) =>
    cues()
      .filter((q) => q.kind === 'raid-sail')
      .find((q) => q.owner === owner);
  const step = (t = c.tick + 1) => {
    while (c.tick < t) {
      c.tick++;
      d.step(c);
      d.step(c);
      for (const a of people) put(a, a);
    }
  };
  const rig = (who = p, index = 0) => {
    const pad = pads[index];
    put(who, pad);
    step();
    put(who, pad.tip!);
    step();
    assert.equal(cloth(who.id)?.state, 'rigged');
  };
  const catchWave = (w = 0, owner = p.id) => {
    step(waves[w].at);
    const id = shots.find((q) => q.at === waves[w].at && !dead.has(q.id))!.id,
      s = cloth(owner)!;
    const hit = d.contact(id, s, s, 5, 1);
    assert(hit);
    d.catchShot(id, hit);
    dead.add(id);
    assert(!d.contact(id, s, s, 5, 1));
    return id;
  };
  const send = (who = p) => {
    c.interactors = [who.id];
    step();
    const s = cloth(who.id)!;
    assert.equal(s.state, 'flying');
    assert.equal(s.land - s.sent, 30);
    c.interactors = [];
    step(s.land);
    assert(open());
    return s;
  };
  return {
    p,
    people,
    c,
    d,
    cues,
    m,
    pads,
    waves,
    open,
    step,
    rig,
    cloth,
    catchWave,
    send,
    damage,
    sent,
    sounds,
    shots,
    controlled,
    dead,
  };
}

test('Both spools, their pennants, an open lane and a complete quarter turn fit on all issued floors', () => {
  const base = fixture().c;
  for (const a of data.arenas)
    for (const { id } of data.difficulties) {
      const world = runtimeArena(a.id, id),
        c = { ...world, boss: world.bossSpawn, radius: 58, hazardCircles: world.lavaPits };
      const site = saintStation({ ...base, ...c, id: base.id }, world.playerSpawn);
      assert.equal(site.pumps.length, 2);
      for (const pad of site.pumps) {
        assert(clearCaliperFloor(c, pad, pad, pad.radius));
        assert(clearCaliperFloor(c, pad, pad.tip, 9));
        assert(distance(pad, site.body) <= 288.001 && distance(pad, pad.tip) > 144);
        assert(world.obstacles.every((w) => !segmentRect(site.body, pad, w, 6)));
        assert(world.obstacles.every((w) => !segmentRect(site.body, pad.tip, w, 20)));
      }
      assert(clearCaliperFloor(c, site.body, offset(site.body, site.gap, 164), 8.98));
      assert(world.lavaPits.every((p) => distance(p, site.body) > p.radius + 149));
      assert(
        Array.from({ length: 32 }, (_, i) => i).some((i) =>
          Array.from({ length: 10 }, (_, j) => j).every((j) =>
            clearCaliperFloor(c, site.body, offset(site.body, ((i + j) * Math.PI) / 16, 90), 10),
          ),
        ),
      );
    }
});

test('Only walking or entering a shelter fills the air gauge during the pull', () => {
  const stationary = player(),
    walking = player('walk'),
    under = player('under'),
    off = player('gone'),
    pet = player('retinue:5');
  off.connected = false;
  const f = fixture(0, 'normal', [stationary, walking, under, off, pet]);
  assert.deepEqual(
    f.m.lungs.map((q) => q.owner),
    ['one', 'walk', 'under'],
  );
  assert(!JSON.stringify(f.cues()).includes('secret'));
  // Starting just upstream of a spool would carry idle feet onto it.
  // Keep both movement samples well away from either shelter.
  put(stationary, { x: f.m.x, y: f.m.y + 600 });
  put(walking, { x: f.m.x - 250, y: f.m.y + 600 });
  put(under, f.pads[0]);
  for (let t = 1; t < 144; t++) {
    if (t <= 24) move(walking, { x: walking.x + 5, y: walking.y });
    if (t >= 54) move(stationary, { x: stationary.x, y: stationary.y - 1.5 });
    f.step();
  }
  assert.deepEqual(
    f.m.lungs.map((q) => q.air),
    [0, 120, 120],
  );
  assert(!f.cloth('walk') && !f.cloth('one'));
  assert.deepEqual(f.damage, []);
  f.step(205);
  assert.deepEqual(f.damage, [{ id: 'one', t: 144, amount: 20 }]);
  assert(!f.cloth('under'));
});

test('The pull can carry feet into a genuine shelter and stops inside its rim', () => {
  const f = fixture();
  const pad = f.pads[0];
  put(f.p, offset(pad, bearing(f.m, pad), pad.radius + 20));
  f.step(53);
  for (let t = 54; t < 144; t++) {
    const force = raidMovement(f.cues(), f.p, t);
    move(f.p, { x: f.p.x + force.x / HZ, y: f.p.y + force.y / HZ });
    f.step();
  }
  assert(f.cloth());
  assert(distance(f.p, pad) + 9 <= pad.radius);
  assert.deepEqual(raidMovement(f.cues(), f.p, 143), { x: 0, y: 0 });
  f.step(144);
  assert.equal(f.damage.length, 0);
});

test('Pull respects the whole shelter, the anchored cloth and the first lava contact', () => {
  const f = fixture(),
    p = f.pads[0];
  f.rig();
  f.step(54);
  assert.deepEqual(raidMovement(f.cues(), { x: p.x + 90.99, y: p.y }, 54), { x: 0, y: 0 });
  const sail = f.cloth()!;
  assert.deepEqual(raidMovement(f.cues(), sail.end, 54), { x: 0, y: 0 });
  const mid = { x: (sail.x + sail.end.x) / 2, y: (sail.y + sail.end.y) / 2 };
  const angleOut = bearing(sail, sail.end);
  const beyond = offset(sail.end, angleOut, 29);
  assert.deepEqual(saintFooting([sail], beyond, 'one', 54), mid);
  assert.equal(saintFooting([sail], beyond, 'other', 54), undefined);
  assert.equal(saintFooting([sail], mid, 'other', 54), 'under');
  assert.equal(saintFooting([sail], offset(mid, angleOut + Math.PI / 2, 14), 'one', 54), 'under');
  assert.equal(saintFooting([sail], offset(mid, angleOut + Math.PI / 2, 15.1), 'one', 54), undefined);
  assert.equal(saintFooting([sail], mid, 'one', sail.until), undefined);
  assert.equal(saintFooting([{ ...sail, state: 'flying' }], mid, 'one', 54), undefined);
  const q = { x: 800, y: 700 },
    angle = bearing(q, f.m),
    pit = { ...offset(q, angle, 20), radius: 10 };
  const force = raidMovement(f.cues(), q, 54);
  assert(Math.abs(Math.hypot(force.x, force.y) - 45) < 1e-6);
  assert.deepEqual(raidMovement(f.cues(), q, 54, [pit]), { x: 0, y: 0 });
  assert.deepEqual(raidMovement(f.cues(), q, 144), { x: 0, y: 0 });
});

test('Pinning needs the full length of cloth and an unobstructed path', () => {
  const f = fixture(),
    p = f.pads[0];
  put(f.p, p);
  f.step();
  put(f.p, { x: p.x + 143.99, y: p.y });
  f.step();
  assert.equal(f.cloth()?.state, 'drawing');
  f.c.obstacles.push({ x: p.x + 110, y: p.y - 10, width: 8, height: 20 });
  put(f.p, { x: p.x + 145, y: p.y });
  f.step();
  assert.equal(f.cloth()?.state, 'drawing');
  f.c.obstacles.length = 0;
  f.step();
  assert.equal(f.cloth()?.state, 'rigged');
  assert(Math.abs(distance(f.cloth()!, f.cloth()!.end) - 144) < 0.001);
});

test('Each form locks its gaps, headings, pump shots and turns through a phase change', () => {
  for (const form of ['normal', 'brutal', 'crazed'] as const)
    for (let phase = 0; phase < (form === 'normal' ? 3 : 4); phase++) {
      const f = fixture(phase, form),
        count = form === 'normal' ? 16 : form === 'brutal' ? 40 : 120;
      const warnings = structuredClone(f.waves);
      f.c.phase = 3 - phase;
      assert.equal(f.d.begin(f.c), 420);
      f.step(143);
      assert.equal(f.shots.length, 0);
      f.step(419);
      for (const [i, w] of warnings.entries()) {
        const actual = f.shots.filter((s) => s.at === 144 + i * 36);
        assert.equal(actual.length, count);
        assert.deepEqual(
          actual.map((s) => s.angle),
          saintHeadings(w, f.pads),
        );
        assert(
          actual.every(
            (s) =>
              distance(s.from, w) < 0.001 && Math.cos(s.angle - w.gap) <= Math.cos(r.gap / 2) + 1e-8,
          ),
        );
        for (const p of f.pads)
          assert(actual.some((s) => Math.cos(s.angle - bearing(w, p)) > 0.999999));
        const back =
          (i === 1 && phase >= 1) ||
          (form === 'crazed' && i !== 1) ||
          (form !== 'normal' && i === 0 && phase >= 3);
        assert.equal(!!w.reverse, back);
        const moves = f.controlled.filter((q) => q.id === actual[0].id);
        assert.equal(moves.length, !back ? 0 : phase === 3 ? 2 : 1);
        if (back) {
          const last = moves.at(-1)!;
          assert.equal(last.tick, w.reverse);
          assert(Math.abs(last.x + 90 * Math.cos(actual[0].angle)) < 1e-7);
          if (phase === 3) assert.equal(Math.hypot(moves[0].x, moves[0].y), 0);
        }
      }
      f.step(420);
      assert(!f.d.busy);
      assert.equal(f.dead.size, 3 * count);
      assert.deepEqual(f.cues(), []);
    }
});
test('A sail catches only its own beads, with nearest contact and two round ends', () => {
  const f = fixture();
  f.rig();
  f.step(144);
  const a = f.cloth()!,
    b = a.end,
    mid = offset(a, bearing(a, b), 72);
  const x = offset(mid, bearing(a, b) + Math.PI / 2, 40);
  const t = sailContact(x, mid, a, b, 29);
  assert(t !== null && Math.abs(t - 0.275) < 1e-8);
  assert.equal(sailContact(a, a, a, b, 29), 0);
  const u = offset(b, bearing(a, b), 20);
  assert.equal(sailContact(u, u, a, b, 29), 0);
  const lineEnd = offset(b, bearing(a, b), 31);
  assert.equal(sailContact(lineEnd, lineEnd, a, b, 29), Infinity);
  assert(!f.d.contact(f.shots[0].id, x, mid, 5, 0.2));
  assert(!f.d.contact(-1, x, mid, 5, 1));
  const id = f.catchWave();
  f.catchWave();
  assert.equal(a.charge, 1);
  assert.equal(a.caught, 2);
  f.step(179);
  assert.equal(f.controlled.filter((q) => q.id === id).length, 0);
  f.catchWave(1);
  f.catchWave(2);
  assert.equal(a.charge, 3);
  assert.equal(a.caught, 4);
  assert.equal(f.d.bodyMultiplier(242), 1);
  f.step(420);
  assert.deepEqual(f.cues(), []);
});

test('Hold to revive without losing the sail. A new press sends only the owner’s loaded cloth', () => {
  const second = player('two'),
    f = fixture(2, 'normal', [player(), second]);
  f.rig();
  f.rig(second, 1);
  f.c.interactors = ['one'];
  f.step(144);
  f.catchWave();
  f.step(226);
  assert.equal(f.cloth()?.state, 'rigged');
  f.c.interactors = ['two'];
  f.step(239);
  assert.equal(f.cloth()?.state, 'rigged');
  const sail = f.send();
  assert.equal(sail.sent, 240);
  assert.equal(sail.land, 270);
  assert(f.m.rescued);
  assert.equal(f.open()?.until, 390);
  assert.equal(f.d.bodyMultiplier(270), 1.6);
  assert.equal(f.cloth('two')?.state, 'rigged');
  f.step(325);
  assert.equal(f.damage.length, 0);
  f.step(389);
  assert.equal(f.d.bodyMultiplier(389), 1.6);
  f.step(390);
  assert.equal(f.d.bodyMultiplier(390), 1);
});

test('The second gasp checks real steps again and spares arrivals and absent players', () => {
  const p = player(),
    other = player('two'),
    f = fixture(2, 'normal', [p, other]);
  f.rig();
  put(other, f.pads[1]);
  f.step(230);
  f.c.targets.push(player('new'));
  f.step(240);
  for (let i = 0; i < 16; i++) {
    move(other, { x: other.x + 6, y: other.y });
    f.step();
  }
  f.step(333);
  assert.deepEqual(f.damage, [{ id: 'one', amount: 20, t: 324 }]);
  assert.deepEqual(
    f.m.lungs.map((q) => q.gasp),
    [0, 96],
  );
});

test('Tied catches charge both sails. A disconnected wall stays and cannot be taken by another player', () => {
  const second = player('two'),
    f = fixture(0, 'normal', [player(), second]);
  f.rig();
  f.rig(second);
  f.p.connected = false;
  f.catchWave();
  assert.equal(f.cloth('two')?.charge, 1);
  assert.equal(f.cloth()?.charge, 1);
  f.c.interactors = ['one', 'two'];
  f.step();
  assert.equal(f.cloth()?.state, 'rigged');
  assert.equal(f.cloth('two')?.state, 'flying');
  f.c.interactors = [];
  f.p.connected = true;
  f.step();
  f.send();
  assert.equal(f.open()?.at, 175);
  assert.equal(f.open()?.until, 297);
});

test('Crazed seizes a sail after two different waves. The flight sweeps up beads between snapshots', () => {
  const f = fixture(0, 'crazed');
  f.rig();
  f.catchWave();
  f.catchWave();
  f.step(179);
  assert.equal(f.cloth()?.state, 'rigged');
  f.catchWave(1);
  f.step();
  const s = f.cloth()!;
  assert.equal(s.state, 'flying');
  assert.equal(s.sent, 181);
  const start = { x: s.x, y: s.y };
  f.step(182);
  const leading = bearing(start, s),
    front = offset(s, leading, 28.99);
  const id = f.shots.find((q) => !f.dead.has(q.id))!.id;
  assert(distance(start, front) > 29);
  assert(f.d.contact(id, front, front, 5, 1));
  f.step(211);
  assert.equal(f.open()?.charge, 2);
  assert.equal(f.open()?.until, 361);
  assert(!f.m.rescued);
  f.step(330);
  assert.equal(f.damage.at(-1)?.t, 324);
});

function turn(f: ReturnType<typeof fixture>, actor: Actor, start: number, sweep: number) {
  const at = (angle: number) => offset(f.m, angle, 95);
  put(actor, at(start));
  f.step();
  for (let i = 1; i <= 10; i++) {
    move(actor, at(start + (sweep * i) / 10));
    f.step();
  }
}
test('Either direction turns the valve across the angle seam. One vent per breath, shared across the party', () => {
  for (const sign of [1, -1]) {
    const helper = player('two'),
      f = fixture(2, 'normal', [player(), helper]);
    f.rig();
    f.rig(helper, 1);
    f.catchWave();
    f.catchWave(1);
    f.catchWave(2);
    f.catchWave(2, 'two');
    f.send();
    turn(f, helper, sign * 2.5, (sign * Math.PI) / 2);
    assert.deepEqual(f.sent, [{ owner: 'two', amount: 180 }]);
    assert(f.open()?.vented);
    assert(f.m.rescued);
    assert.equal(f.dead.size, 48);
    assert.equal(f.sounds.filter((k) => k === 'saint-vent').length, 1);
    f.send(helper);
    turn(f, f.p, 0, Math.PI / 2);
    assert.equal(f.sent.length, 1);
  }
});

test('Rocking in place, running through the center and leaving the ring do not turn the valve', () => {
  const f = fixture();
  f.rig();
  f.catchWave();
  f.send();
  for (const angle of [0, 0.6, 0, 0.6, 0]) turn(f, f.p, 0, angle);
  assert(!f.open()?.vented);
  move(f.p, offset(f.m, Math.PI, 95));
  f.step();
  assert.equal(f.open()?.grips[0].turn, 0);
  turn(f, f.p, Math.PI, 1.25);
  move(f.p, offset(f.m, 4.39, 144));
  f.step();
  assert.equal(f.open()?.grips.length, 0);
  turn(f, f.p, 4.39, 0.56);
  assert.deepEqual(f.sent, []);
});

test('A late return retains its full opening and a continuous grip through the next windup', () => {
  const f = fixture();
  f.rig();
  f.catchWave();
  f.step(f.m.lastSend - 1);
  f.send();
  assert.equal(f.c.tick, 419);
  assert.equal(f.open()?.until, 539);
  put(f.p, offset(f.m, 0, 93));
  f.step(420);
  assert(!f.d.busy);
  for (let i = 1; i <= 10; i++) {
    move(f.p, offset(f.m, (Math.PI * i) / 20, 93));
    if (i === 1) {
      f.c.tick++;
      f.d.begin(f.c);
      f.d.step(f.c);
      put(f.p, f.p);
    } else f.step();
  }
  assert.equal(f.sent.length, 1);
  assert(f.d.busy && f.open()?.vented);
  f.d.interrupt(f.c);
  assert.deepEqual(f.cues(), []);
  assert.equal(f.d.bodyMultiplier(f.c.tick), 1);
});

test('The last sweep counts on impact, and interrupting removes every surviving bead', () => {
  const f = fixture();
  f.rig();
  f.catchWave();
  f.step(179);
  const s = f.send();
  const id = f.shots.find((q) => q.at === 180)!.id;
  const hit = f.d.contact(id, f.m, f.m, 5, 1);
  assert(hit);
  f.d.catchShot(id, hit);
  f.dead.add(id);
  assert.equal(s.charge, 2);
  assert.equal(f.open()?.until, 360);
  assert.equal(f.open()?.charge, 2);
  f.d.interrupt(f.c);
  assert.equal(f.dead.size, 32);
  assert(!f.d.busy);
  assert.equal(f.d.releaseAt, 0);
  assert.deepEqual(f.cues(), []);
  assert.equal(f.d.bodyMultiplier(211), 1);
});

test('The fifteen guides follow the local owner, the configured action and the live mask', () => {
  const f = fixture(2);
  f.rig();
  f.catchWave();
  f.step(244);
  const locales = [
    'en',
    'fr',
    'es',
    'de',
    'pt-BR',
    'ru',
    'ar',
    'ja',
    'ko',
    'id',
    'zh-Hans',
    'zh-Hant',
    'hi',
    'bn',
    'ur',
  ];
  const guides = new Set<string>(),
    hints = new Set<string>();
  for (const locale of locales) {
    const guide = saintGuide(locale),
      hint = saintHint(locale, 244, f.cues(), 'Key % $& / 8', 'one');
    assert(guide.length > 80 && !guide.includes('{key}'));
    assert(hint.includes('Key % $& / 8'));
    assert(!saintHint(locale, 244, f.cues(), 'Key % $& / 8', 'other').includes('Key % $& / 8'));
    guides.add(guide);
    hints.add(hint);
  }
  assert.equal(guides.size, 15);
  assert.equal(hints.size, 15);
  assert.equal(saintGuide('constructor'), saintGuide('en'));
  assert.equal(saintHint('en', 0, [], 'F', 'one'), '');
  f.send();
  turn(f, f.p, 0, Math.PI / 2);
  for (const tone of new Set(f.sounds)) assert(isBellSound(tone), tone);
});

test('The mask uses the painted inhale, wave, reach and release poses with stable reduced motion', () => {
  const f = fixture();
  f.rig();
  for (const [at, expected, reduced] of [
    [5, 1, 2],
    [61, 2, 2],
    [125, 3, 2],
    [144, 4, 4],
  ]) {
    f.step(at);
    assert.equal(saintFrame(f.cues(), at, false), expected);
    assert.equal(saintFrame(f.cues(), at, true), reduced);
  }
  f.catchWave();
  f.c.interactors = ['one'];
  f.step(161);
  assert.equal(saintFrame(f.cues(), 161, false), 5);
  f.step(175);
  assert.equal(saintFrame(f.cues(), 175, false), 6);
  f.step(230);
  assert.equal(saintFrame(f.cues(), 230, true), 7);
});

test('Prediction follows the real pull on Hellish and defeat retires the attack', () => {
  const g = new Game({
    mode: 'endless',
    maxPlayers: 1,
    seed: 4110,
    difficulty: 'hellish',
    arenaSelection: 'fixed',
    openingArenaId: 'gatehouse',
    freePlay: { variant: 'crazed', openingBossId: 'last-breath-saint' },
  });
  const p = g.addPlayer('solo', 'Reader', 'tank');
  assert(g.start());
  const predicted = new Prediction();
  for (let t = 0; t < 8 * HZ; t++) {
    const view = viewOf(g, 'solo'),
      input = { ...idleInput(), sequence: p.ack + 1, clientTick: t };
    predicted.acknowledge(view, p.id);
    predicted.submit(input, view);
    assert(g.submitInput(p.id, input));
    g.step();
    assert(predicted.player && distance(p, predicted.player) < 0.001);
  }
  assert(g.bossCues().some((q) => q.kind === 'raid-mask'));
  assert([...g.shots.values()].some((q) => q.owner === 'hostile'));
  g.boss.health = 0;
  g.step();
  finishBossDefeat(g);
  assert(!g.bossCues().some((q) => q.kind.startsWith('raid-')));
  assert(![...g.shots.values()].some((q) => q.owner === 'hostile'));
});
