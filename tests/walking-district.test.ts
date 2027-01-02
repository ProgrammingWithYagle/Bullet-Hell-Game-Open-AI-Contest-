import assert from 'node:assert/strict';
import test from 'node:test';
import { walkingGuide, walkingHint } from '../src/client/walking-text.ts';
import { drawStreet, walkingFrame } from '../src/client/walking-presentation.ts';
import { isBellSound, districtSignals } from '../src/client/bell-sound.ts';
import { idleInput, type Vec, type BossVariant } from '../src/shared/protocol.ts';
import { Game, data } from '../src/shared/game.ts';
import { runtimeArena } from '../src/shared/arena-layouts.ts';
import { viewOf } from '../src/shared/view.ts';
import { clearCaliperFloor } from '../src/shared/anatomist-floor.ts';
import { distance, moveBody, segmentCircle, segmentRect } from '../src/shared/geometry.ts';
import type { SignatureContext } from '../src/shared/boss-director.ts';
import { endlessSolids, leaveMovingBlocks } from '../src/shared/endless-director.ts';
import { WalkingDistrict, type EndlessProp } from '../src/shared/walking-district.ts';
import { streetPlan, streetMark, streetHit, routeBox } from '../src/shared/walking-floor.ts';
import { finishBossDefeat } from './helpers/boss-defeat.ts';

const id = 'walking-district' as const;
const xy = ({ x, y }: Vec) => ({ x, y });
const actor = (id: string, x = 800, y = 500) => ({ id, x, y, oldX: x, oldY: y, connected: true });
function fixture(variant: BossVariant = 'normal', phase = 0) {
  const first = actor('private-host'),
    d = new WalkingDistrict();
  let serial = 1;
  const hits: { id: string; amount: number; now: number }[] = [],
    sounds: string[] = [];
  const c: SignatureContext = {
    bossId: id,
    boss: { x: 800, y: 230 },
    phase,
    radius: 58,
    tick: 0,
    variant,
    brutal: variant !== 'normal',
    obstacles: [],
    damageScale: 1,
    targets: [first],
    aimTargets: [first],
    id: () => serial++,
    cueSound: (id) => sounds.push(id),
    spawnRat: () => {},
    relocateBoss: (p) => Object.assign(c.boss, xy(p)),
    damage: (id, amount, contact) => {
      assert.equal(contact, 'direct');
      hits.push({ id, amount, now: c.tick });
    },
  };
  const cast = () => {
    d.cast(c);
    d.step(c);
  };
  const step = (end: number) => {
    while (c.tick < end) {
      c.tick++;
      d.sync(c.tick);
      d.step(c);
    }
  };
  const roofs = () =>
    d.cues().filter((q): q is EndlessProp => q.kind === 'endless-prop' && q.role === 'block');
  const bell = () => d.cues().find((q): q is EndlessProp => q.kind === 'endless-prop' && q.role === 'core')!;
  const mark = () => d.cues().find((q) => q.kind === 'endless-paving');
  return { first, c, d, cast, step, hits, sounds, roofs, bell, mark };
}
const variants = ['normal', 'brutal', 'crazed'] as const;
test('All eleven street sequences keep their order, release ticks and damage through phase changes', () => {
  const patterns = new Set<string>();
  for (const form of variants)
    for (let phase = 0; phase < (form === 'normal' ? 3 : 4); phase++) {
      const a = fixture(form, phase),
        b = fixture(form, phase);
      a.cast();
      b.cast();
      const log: string[] = [];
      for (let tick = 0; tick <= 390; tick++) {
        if (tick === 9) b.c.phase = (phase + 1) % (form === 'normal' ? 3 : 4);
        a.step(tick);
        b.step(tick);
        const q = a.mark();
        assert.deepEqual(q, b.mark());
        if (q?.at === tick) {
          assert.equal(q.strike - tick, form === 'normal' ? 42 : form === 'brutal' ? 39 : 36);
          assert(
            q.source === 0 ||
              a.roofs().some((p) => p.index + 1 === q.source && p.at <= q.at && q.strike < p.until),
          );
          log.push([tick, q.source, q.boxes.length, q.boxes[0].width > q.boxes[0].height].join('/'));
        }
        if (q?.strike === tick) assert.equal(a.hits.at(-1)?.now, tick);
      }
      assert.equal(a.hits.length, log.length);
      assert(log.length >= 4);
      assert.deepEqual(a.hits, b.hits);
      assert(!a.d.busy && !a.d.cues().length);
      patterns.add(log.join(' '));
    }
  assert.equal(patterns.size, 11);
});
test('Ghost foundations cannot take damage. Removing each roof cancels only its strikes and upgrades the shared bell exactly once', () => {
  for (const count of [0, 1, 2]) {
    const f = fixture();
    f.cast();
    const [a, b] = f.roofs(),
      bell = f.bell();
    assert.equal(a.at, 54);
    assert.equal(bell.at, 180);
    assert.equal(f.d.hit(a.id, 500), 0);
    assert.equal(f.d.hit(bell.id, 500), 0);
    f.step(53);
    assert.equal(f.d.weakPoints().length, 0);
    f.step(54);
    assert.equal(f.d.weakPoints().length, 2);
    f.step(75);
    assert.equal(f.mark()?.source, 1);
    if (count) {
      assert.equal(f.d.hit(a.id, 63), 63);
      assert(f.mark());
      assert.equal(f.d.hit(a.id, 100), 1);
      assert.equal(f.d.hit(a.id, 17), 0);
      assert(!f.mark());
      assert.equal(endlessSolids(f.d.cues(), 75).length, 1);
    }
    f.step(128);
    assert.equal(f.hits.length, count ? 1 : 2);
    f.step(129);
    assert.equal(f.mark()?.source, 2);
    if (count === 2) {
      assert.equal(f.d.hit(b.id, 64), 64);
      assert(!f.mark());
    }
    assert.equal(f.d.armor(130), count === 2 ? 1 : 0.6);
    f.step(179);
    assert.equal(f.d.hit(bell.id, 100), 0);
    f.step(180);
    assert.equal(f.hits.length, 3 - count);
    assert.equal(f.d.armor(180), 1);
    assert.equal(f.d.hit(bell.id, 10), 10);
    assert.equal(bell.index, count);
    assert.equal(f.d.multiplier(), 1.5 + 0.5 * count);
    assert.equal(bell.until, 300 + 24 * count);
    f.step(bell.until - 1);
    assert.equal(f.d.hit(bell.id, 10), 10);
    f.step(bell.until);
    assert.equal(f.d.hit(bell.id, 10), 0);
    f.step(390);
    assert.equal(f.hits.length, 4 - count);
  }
});
test('A resolved impact survives a same-tick late break, and a crossed street hits each swept body once', () => {
  const f = fixture('crazed', 3);
  const p = actor('private-friend', 600, 500);
  f.c.targets.push(p);
  f.cast();
  const q = f.mark()!;
  assert.equal(q.boxes.length, 2);
  f.step(q.strike - 1);
  assert.equal(f.hits.length, 0);
  p.x = 1000;
  f.step(q.strike);
  assert.deepEqual(
    f.hits.map((r) => r.id),
    [f.first.id, p.id],
  );
  f.step(54);
  const roof = f.mark()!;
  assert.equal(roof.source, 2);
  f.step(roof.strike);
  f.d.hit(f.roofs()[1].id, 200);
  assert.equal(f.mark()!.id, roof.id);
  f.step(roof.until);
  assert(!f.mark());
});
test('An interrupt ends pending strikes and preserves the earned opening through its original last tick', () => {
  const f = fixture();
  f.cast();
  f.step(76);
  const q = f.bell();
  f.d.hit(f.roofs()[1].id, 100);
  f.d.interrupt(76);
  assert.equal(f.d.cues().length, 1);
  assert.equal(f.bell(), q);
  f.step(q.at);
  assert.equal(f.d.multiplier(), 2);
  assert.equal(f.d.hit(q.id, 10), 10);
  f.step(q.until);
  assert(!f.d.busy);
  assert.equal(f.hits.length, 1);
  f.cast();
  f.d.reset(true);
  assert.deepEqual(f.d.cues(), []);
  const cold = fixture();
  cold.cast();
  cold.d.interrupt(0);
  assert.deepEqual(cold.d.cues(), []);
});
test('Only connected visible survivors draw streets and the locked telegraph cannot reveal or follow its actor', () => {
  const f = fixture();
  f.first.connected = false;
  f.cast();
  assert(!f.d.busy);
  f.first.connected = true;
  f.c.aimTargets = [];
  f.cast();
  assert(!f.d.busy);
  const pet = actor('retinue:17');
  f.c.targets = [pet];
  f.c.aimTargets = [pet];
  f.cast();
  assert(!f.d.busy);
  f.c.targets = [f.first];
  f.c.aimTargets = [f.first];
  f.cast();
  const q = f.mark()!,
    copy = structuredClone(q);
  q.boxes[0].width = 1;
  f.first.x = f.first.oldX = 1310;
  f.first.connected = false;
  const march = f.d.cues().find((q) => q.kind === 'endless-march')!,
    x = march.landing.x;
  march.landing.x = -1;
  f.step(28);
  assert.deepEqual(f.mark(), copy);
  assert.equal(f.d.cues().find((q) => q.kind === 'endless-march')?.landing.x, x);
  assert(!JSON.stringify(f.d.cues()).includes('private-host'));
  f.step(390);
  assert.equal(f.hits.length, 0);
});
test('Two dry routes open on every terrain, including the full 24 px ward and both outer bypasses', () => {
  for (const a of data.arenas)
    for (const level of ['baby', 'normal', 'hard', 'insane', 'hellish']) {
      const arena = runtimeArena(a.id, level),
        c = { ...arena, hazardCircles: arena.lavaPits, radius: 58 };
      for (let i = 0; i < 6; i++) {
        const s = streetPlan(c, arena.playerSpawn, i)!;
        assert(s, a.id + level);
        assert(clearCaliperFloor(c, s.landing, s.finish, 59));
        const rectangles = s.tracks.map(routeBox);
        for (const [j, t] of s.tracks.entries()) {
          const r = rectangles[j];
          assert(r.x >= arena.bounds.x + 200 && r.x + r.width <= arena.bounds.x + arena.bounds.width - 200);
          assert.equal(segmentRect(s.center, s.center, r, 34), null);
          assert.equal(segmentRect(s.landing, s.finish, r, 59), null);
          assert(clearCaliperFloor(c, s.center, t.to, 18));
          assert(!segmentRect(s.center, t.to, rectangles[1 - j], 9));
          for (const wall of c.obstacles)
            assert(
              wall.x > r.x + r.width + 24.1 ||
                r.x > wall.x + wall.width + 24.1 ||
                wall.y > r.y + r.height + 24.1 ||
                r.y > wall.y + wall.height + 24.1,
            );
          for (const h of c.hazardCircles)
            assert(
              Math.hypot(
                Math.max(0, r.x - h.x - 24.1, h.x - r.x - r.width - 24.1),
                Math.max(0, r.y - h.y - 24.1, h.y - r.y - r.height - 24.1),
              ) > h.radius,
            );
          const solids = s.tracks.map((q) => ({
            x: q.from.x - 75,
            y: q.from.y - 65,
            width: 150,
            height: 130,
          }));
          const displaced = leaveMovingBlocks(t.from, solids, c.obstacles, 12);
          assert(clearCaliperFloor(c, t.from, displaced, 12));
          assert(solids.every((b) => !segmentRect(displaced, displaced, b, 12)));
        }
      }
    }
});
test('The shortest crossing warning leaves a dry walking exit even beside a diagonal lava edge', () => {
  for (const a of data.arenas) {
    const arena = runtimeArena(a.id, 'hellish'),
      c = { ...arena, hazardCircles: arena.lavaPits };
    for (const h of c.hazardCircles)
      for (let i = 0; i < 24; i++) {
        const p = {
          x: h.x + Math.cos((i * Math.PI) / 12) * (h.radius + 9.001),
          y: h.y + Math.sin((i * Math.PI) / 12) * (h.radius + 9.001),
        };
        if (!clearCaliperFloor(c, p, p, 9)) continue;
        const q = streetMark(c, p, true, true, 40)!;
        assert(streetHit(q.boxes, p, p));
        assert(distance(p, q.exit) <= 108.01);
        let v = p;
        for (let n = 0; n < 19; n++) {
          const ratio = 6 / Math.max(6, distance(v, q.exit));
          const next = moveBody(
            v,
            { x: (q.exit.x - v.x) * ratio, y: (q.exit.y - v.y) * ratio },
            9,
            c.obstacles,
          );
          assert(clearCaliperFloor(c, v, next, 9));
          v = next;
        }
        assert(!streetHit(q.boxes, v, v, 17));
      }
  }
});

function encounter(
  arenaId = 'gatehouse',
  variant: BossVariant = 'normal',
  hero: 'soldier' | 'swordsman' | 'summoner' = 'soldier',
  difficulty = 'normal',
) {
  const g = new Game({
    mode: 'endless',
    difficulty,
    arenaSelection: 'fixed',
    openingArenaId: arenaId,
    maxPlayers: 1,
    freePlay: { openingBossId: id, variant },
  });
  const p = g.addPlayer('one', 'Builder', hero);
  assert(g.start());
  const advance = (t: number) => {
    while (g.combatTick < t) g.step();
  };
  return { g, p, advance };
}
test('Six historically unsafe starting tiles never get pushed through lava during a full Hellish cycle', () => {
  const samples = [
    ['gatehouse', 522.08, 411],
    ['triage-yard', 525.32, 438.9],
    ['ossuary-works', 521, 405],
    ['sunken-chapel', 537.2, 421.8],
    ['bell-foundry', 530, 440.25],
    ['crown-crypt', 540.8, 423],
  ] as const;
  for (const [arena, x, y] of samples) {
    const { g, p, advance } = encounter(arena, 'crazed', 'soldier', 'hellish');
    p.health = p.maxHealth = 10000;
    advance(113);
    p.x = x;
    p.y = y;
    for (let n = 114; n <= 360; n++) {
      const from = xy(p);
      g.step();
      for (const pit of g.arena.lavaPits)
        assert.equal(segmentCircle(from, p, pit, pit.radius + 9), null, arena);
    }
    assert.equal(g.combatTick, 360);
    assert(p.damageTaken > 0);
  }
});
test('A real sword swing reaches a facade at first contact, while intervening cover still blocks it', () => {
  for (const obstruction of [true, false])
    for (const i of [0, 1]) {
      const { g, p, advance } = encounter('gatehouse', 'normal', 'swordsman');
      advance(120);
      const building = g.director.endless.weakPoints()[i];
      const hp = g.boss.health,
        old = building.health;
      p.x = building.x;
      p.y = building.y - 83;
      if (obstruction)
        Object.defineProperty(g, 'arena', {
          value: {
            ...g.arena,
            obstacles: [...g.arena.obstacles, { x: p.x - 2, y: p.y + 10, width: 4, height: 4 }],
          },
        });
      for (let n = 1; n <= 5; n++) {
        assert(
          g.submitInput(p.id, {
            ...idleInput(),
            sequence: n,
            clientTick: g.combatTick,
            aim: Math.PI / 2,
            fire: n === 1,
          }),
        );
        g.step();
        if (n < 4) assert.equal(building.health, old);
      }
      assert.equal(building.health < old, !obstruction);
      assert.equal(g.boss.health, hp);
    }
});
test('Ordinary movement and primary fire can silence both roofs and transfer the actual boosted bell damage', () => {
  const { g, p } = encounter();
  const effects: string[] = [];
  let transferred = 0,
    walk = 0;
  for (let n = 1; n <= 300; n++) {
    const now = g.combatTick,
      v = viewOf(g, p.id);
    const props = v.bossCues.filter((q): q is EndlessProp => q.kind === 'endless-prop');
    const wall = props.find((q) => q.role === 'block' && q.at <= now && q.health > 0);
    const bell = props.find((q) => q.role === 'core');
    const goal = bell ?? p;
    const ratio = 1 / Math.max(distance(p, goal), 12);
    const target = wall ?? goal;
    const origin = xy(p);
    const hitBell = !!bell && now >= bell.at;
    assert(
      g.submitInput(p.id, {
        ...idleInput(),
        sequence: n,
        clientTick: now,
        moveX: (goal.x - p.x) * ratio,
        moveY: (goal.y - p.y) * ratio,
        aim: Math.atan2(target.y - p.y, target.x - p.x),
        fire: !!wall || hitBell,
      }),
    );
    const before = g.boss.health;
    g.step();
    walk += distance(origin, p);
    if (hitBell && bell.index === 2) {
      const current = g.director.endless.weakPoints().find((q) => q.role === 'core')!;
      const delta = bell.health - current.health;
      if (delta > 0) {
        assert(Math.abs(before - g.boss.health - delta * 2.5) < 1e-5);
        transferred += delta;
      }
    }
    for (const event of g.drainEvents()) if (event.type === 'sound') effects.push(event.id);
  }
  assert(walk > 10);
  assert.equal(effects.filter((q) => q === 'district-crack').length, 2);
  assert.equal(effects.filter((q) => q === 'district-bell').length, 1);
  assert(transferred > 0);
  assert.equal(g.director.endless.walking.multiplier(), 2.5);
  assert.equal(p.status, 'active');
});
test('All forms own combat pressure and retire pending streets on victory', () => {
  for (const variant of variants) {
    const { g, p } = encounter('crown-crypt', variant);
    p.invulnerableUntil = 10000;
    const calls = new Set<number>();
    for (let t = 0; t < 340; t++) {
      g.step();
      const v = viewOf(g, p.id);
      assert.equal(g.brutalVolley.queuedProjectiles, 0);
      assert(!v.warnings.length);
      for (const cue of v.bossCues) {
        assert(cue.kind !== 'variant-pressure' && cue.kind !== 'brutal-echo');
        if (cue.kind === 'endless-paving') calls.add(cue.id);
      }
    }
    assert(calls.size >= 3);
    g.boss.health = 0;
    g.step();
    finishBossDefeat(g);
    assert(!g.director.endless.walking.busy);
    assert(!g.director.endless.walking.cues().length);
  }
});
test('Every locale distinguishes foundations, danger, source, bypass and the team damage multiplier', () => {
  const f = fixture();
  f.cast();
  f.step(50);
  const pending = structuredClone(f.d.cues()),
    a = xy(f.roofs()[0]),
    away = { x: 1100, y: 760 };
  f.step(60);
  const clear = structuredClone(f.d.cues());
  f.step(75);
  const warning = structuredClone(f.d.cues());
  for (const b of f.roofs()) f.d.hit(b.id, b.health);
  f.step(180);
  const locales = data.locales.map((l) => l.id);
  assert.equal(new Set(locales.map(walkingGuide)).size, 15);
  for (const lang of locales) {
    const guide = walkingGuide(lang);
    assert(!/[{}]|undefined/.test(guide));
    const n = new Intl.NumberFormat(lang).format;
    for (const value of [1.5, 4, 0.5, 0.8]) assert(guide.includes(n(value)));
    const hints = [
      walkingHint(lang, 0, []),
      walkingHint(lang, 50, pending, a),
      walkingHint(lang, 60, clear),
      walkingHint(lang, 76, warning, away),
      walkingHint(lang, 76, warning, f.first),
      walkingHint(lang, 180, f.d.cues()),
    ];
    assert.equal(new Set(hints).size, 6, lang);
    assert(hints.at(-1)!.includes(n(2.5)));
  }
  assert.equal(walkingGuide('constructor'), walkingGuide('en'));
});
test('Street art, shapes, poses and signals retain their identity with reduced motion or high contrast', () => {
  const f = fixture();
  f.cast();
  const styles = new Set<string>(),
    frames = new Set<number>([walkingFrame([], 0, false)]);
  let calls = 0;
  const p: Parameters<typeof drawStreet>[0] = new Proxy(
    {},
    {
      get:
        () =>
        (...args: unknown[]) => {
          assert(args.every((x) => typeof x !== 'number' || Number.isFinite(x)));
          calls++;
          return p;
        },
    },
  ) as Parameters<typeof drawStreet>[0];
  for (let t = 0; t <= 390; t++) {
    f.step(t);
    const cues = f.d.cues();
    frames.add(walkingFrame(cues, t, false));
    assert.equal(walkingFrame(cues, t, true), 0);
    for (const reduced of [true, false])
      for (const contrast of [true, false]) {
        for (const q of cues)
          drawStreet(p, p, q, t, reduced, true, contrast, (_id, key, x, y, w, h) => {
            assert(Number.isFinite(x + y + w + h));
            assert(q.kind === 'endless-prop' && q.at <= t);
            styles.add(key);
          });
      }
  }
  assert(calls > 1000);
  assert.deepEqual(
    [...styles].sort(),
    [0, 1, 2].map((i) => 'endless-prop-' + i),
  );
  assert.deepEqual([...frames].sort(), [0, 1, 2, 3, 4, 5, 6]);
  assert.equal(new Set(Object.values(districtSignals)).size, 6);
  assert([...f.sounds, 'district-crack'].every(isBellSound));
  assert.deepEqual(new Set([...f.sounds, 'district-crack']), new Set(Object.keys(districtSignals)));
});

test('Short wall-side warnings still pair a foreground source seal with a separate cross, and an occupied bell keeps its seal', () => {
  type Pen = Parameters<typeof drawStreet>[0];
  const calls: { name: string; args: number[] }[] = [];
  const pen = (keep: boolean): Pen => {
    const p: Pen = new Proxy(
      {},
      {
        get:
          (_, method) =>
          (...args: number[]) => {
            if (keep) calls.push({ name: String(method), args });
            return p;
          },
      },
    ) as Pen;
    return p;
  };
  const fg = pen(true),
    bg = pen(false);
  const seal = () => calls.filter((op) => op.name === 'strokeCircle' && op.args[2] === 12);
  for (const source of [0, 1, 2] as const)
    for (const vertical of [false, true])
      for (const contrast of [false, true]) {
        calls.length = 0;
        const r = { x: 100, y: 300, width: vertical ? 50 : 64, height: vertical ? 64 : 50 };
        drawStreet(
          bg,
          fg,
          { kind: 'endless-paving', id: 1, at: 0, strike: 42, until: 48, boxes: [r], source },
          25,
          true,
          false,
          contrast,
          () => assert.fail(),
        );
        assert.equal(seal().length, 1);
        const [x, y] = seal()[0].args;
        assert.deepEqual([x, y], vertical ? [125, 316] : [116, 325]);
        const mark = calls.find(
          (c) => c.name === 'lineBetween' && c.args[2] > c.args[0] && c.args[3] > c.args[1],
        );
        assert(mark);
        const [u, v, w, h] = mark.args;
        assert(Math.hypot(x - (u + w) / 2, y - (v + h) / 2) >= 30);
      }
  const boxes = [
    { x: 0, y: 76, width: 232, height: 80 },
    { x: 76, y: 0, width: 80, height: 232 },
  ];
  calls.length = 0;
  drawStreet(
    bg,
    fg,
    { kind: 'endless-paving', id: 2, at: 0, strike: 36, until: 42, boxes, source: 0 },
    29,
    true,
    false,
    true,
    () => assert.fail(),
  );
  const stamps = calls.filter(
    (c) => c.name === 'lineBetween' && c.args[2] > c.args[0] && c.args[3] > c.args[1],
  );
  const centers = new Set(stamps.map(({ args: [x, y, u, v] }) => [(x + u) / 2, (y + v) / 2].join(',')));
  assert.equal(centers.size, 5);
  assert(centers.has('116,116'));
  const f = fixture();
  f.cast();
  f.step(180);
  const b = f.bell();
  calls.length = 0;
  drawStreet(bg, fg, b, 180, true, false, false, () => {});
  assert.equal(seal().length, 1);
  assert.deepEqual(seal()[0].args, [b.x + b.radius, b.y - b.radius, 12]);
});
