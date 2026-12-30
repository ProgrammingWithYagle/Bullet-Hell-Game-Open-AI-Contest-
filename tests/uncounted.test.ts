import { test } from 'node:test';
import assert from 'node:assert/strict';
import { type SignatureContext } from '../src/shared/boss-director.ts';
import { Game, data } from '../src/shared/game.ts';
import { type Vec, type BossVariant, HZ, idleInput } from '../src/shared/protocol.ts';
import { viewOf, personalView } from '../src/shared/view.ts';
import { validFreePlay } from '../src/shared/free-play.ts';
import { BOSS_DEFEAT_TICKS, showingBossDefeat } from '../src/shared/boss-defeat-flow.ts';
import { finishBossDefeat } from './helpers/boss-defeat.ts';
import { clearCaliperFloor } from '../src/shared/anatomist-floor.ts';
import { runtimeArena } from '../src/shared/arena-layouts.ts';
import { bossFloorPosition } from '../src/shared/boss-body-bounds.ts';
import { distance } from '../src/shared/geometry.ts';
import { findPage, direction, offset } from '../src/shared/uncounted-floor.ts';
import { enclosed, begin, trace } from '../src/shared/paper-cutout.ts';
import {
  Uncounted,
  handPoint,
  type Page,
  type PageSound,
  paperRules as r,
  pageBonus,
  paperWave,
  rescued,
  sheltered,
  pairCut,
} from '../src/shared/uncounted.ts';
import { pageFrame } from '../src/client/uncounted-presentation.ts';
import { writing, pageHint, pageGuide } from '../src/client/uncounted-text.ts';
import { isBellSound, bellSoundSpecs } from '../src/client/bell-sound.ts';

function actor(i: number) {
  const x = 580 + 12 * i,
    y = 690;
  return { x, y, oldX: x, oldY: y, connected: true, id: 'visitor-' + i, name: 'unshared' };
}
type Person = ReturnType<typeof actor>;
function place(p: Person, q: Vec) {
  p.x = p.oldX = q.x;
  p.y = p.oldY = q.y;
}
function move(p: Person, q: Vec) {
  p.oldX = p.x;
  p.oldY = p.y;
  p.x = q.x;
  p.y = q.y;
}
function lab(variant: BossVariant = 'normal', phase = 0, count = 1) {
  let serial = 0;
  const people = Array.from({ length: count }, (_, i) => actor(i)),
    boss = { x: 800, y: 310 };
  const hits: { tick: number; id: string; amount: number; contact?: string }[] = [],
    payments: { id?: string; amount: number }[] = [],
    sounds: PageSound[] = [];
  const ledger = new Uncounted();
  const c: SignatureContext = {
    tick: 100,
    bossId: 'uncounted',
    boss,
    targets: people,
    bossMaximumHealth: 10000,
    radius: 58,
    variant,
    damageScale: variant === 'normal' ? 1 : 2,
    phase,
    brutal: variant !== 'normal',
    interactors: [],
    obstacles: [],
    id: () => ++serial,
    spawnOrdinary: () => assert.fail(),
    spawnRat: () => assert.fail(),
    emitHostile: () => assert.fail(),
    relocateBoss: (q) => Object.assign(boss, q),
    damage: (id, amount, contact) => hits.push({ id, amount, contact, tick: c.tick }),
    hurtBoss: (amount, id) => payments.push({ id, amount }),
    cueSound: (id) => sounds.push(id as PageSound),
  };
  const step = () => {
    ++c.tick;
    ledger.step(c);
    for (const p of people) {
      p.oldX = p.x;
      p.oldY = p.y;
    }
  };
  const until = (n: number) => {
    while (c.tick < n) step();
  };
  const cast = () => {
    ledger.cast(c);
    const q = ledger.cues()[0];
    assert(q);
    return q;
  };
  return { people, boss, hits, payments, sounds, c, step, until, cast, ledger };
}
type Lab = ReturnType<typeof lab>;
function walk(a: Lab, path: Vec[], actors = [a.people[0]], held = true) {
  a.c.interactors = actors.map((p) => p.id);
  for (const [i, next] of path.entries()) {
    let n = i ? Math.ceil(distance(path[i - 1], next) / 7) : 1;
    while (n > 0) {
      for (const p of actors)
        if (i) move(p, { x: p.x + (next.x - p.x) / n, y: p.y + (next.y - p.y) / n });
        else place(p, next);
      a.step();
      n--;
    }
  }
  if (!held) {
    a.c.interactors = [];
    a.step();
  }
}
function loop(a: Lab, point: Vec, actors = [a.people[0]], rx = 28, ry = 28, close = true) {
  const path = [
    [-rx, -ry],
    [rx, -ry],
    [rx, ry],
    [-rx, ry],
    [-rx, -ry],
  ].map(([x, y]) => ({ x: point.x + x, y: point.y + y }));
  walk(a, close ? path : path.slice(0, -1), actors, false);
}
function pair(a: Lab, q: Page, actors = [a.people[0]]) {
  const path = [
    [-30, -32],
    [142, -32],
    [142, 32],
    [-30, 32],
    [-30, -32],
  ].map(([x, y]) => offset(offset(q.left, q.angle, x), q.angle + Math.PI / 2, y));
  walk(a, path, actors, false);
}
function advance(g: Game, to: number) {
  while (g.tick < to) g.step();
}
function offer(n = 1) {
  const g = new Game({ mode: 'raid', difficulty: 'normal', seed: 2853, maxPlayers: n });
  for (let i = 0; i < n; i++) g.addPlayer(i ? 'guest' : 'solo', 'Survivor ' + i, 'soldier');
  assert(g.start());
  for (let j = 0; j < 3; j++) {
    g.boss.health = 0;
    g.step();
    if (j !== 2) {
      finishBossDefeat(g);
      while (g.phase !== 'combat') {
        g.phaseEnds = g.tick;
        g.step();
      }
    }
  }
  assert.equal(g.phase, 'secretOffer');
  return g;
}

test('a concealed secret is never a Free Play opening and remains separate from the Raid pool', () => {
  assert(!validFreePlay({ openingBossId: 'uncounted' }));
  assert(
    !data.bossPools.raid.regular.includes('uncounted') &&
      !data.bossPools.raid.finale.includes('uncounted'),
  );
  const b = data.bosses.find((row) => row.id === 'uncounted')!;
  assert(b.secret && b.timer === 210 && b.minThreat === 11 && b.radius === 58);
  assert.deepEqual(
    [b.phases, b.variants.brutal.phases, b.variants.crazed.phases].map((set) =>
      set.map((p) => p.healthThreshold),
    ),
    [
      [1, 0.75, 0.4],
      [1, 0.75, 0.5, 0.25],
      [1, 0.75, 0.5, 0.25],
    ],
  );
});
test('an early yes preserves the actual fallen boss in both checkpoints and consumes the vote only after the last frame', () => {
  const g = offer(),
    name = g.boss.id,
    bank = structuredClone(g.campaignBank);
  assert.notEqual(name, 'uncounted');
  assert(g.vote('solo', 1));
  assert.equal(g.boss.id, name);
  assert.equal(g.phase, 'secretOffer');
  assert.equal(g.accords, 0);
  const save = g.offlineCheckpoint()!,
    room = g.authoritativeCheckpoint()!;
  assert(save.defeatedBoss && room.defeatedBoss);
  const solo = Game.restoreOffline(save),
    online = Game.restoreAuthoritative(room);
  assert.deepEqual(solo.offlineCheckpoint(), save);
  // A trusted boundary reopens disconnected with transient combat state
  // cleared. Check the saved result and reconnect before the vote resolves.
  const resumedRoom = (source: typeof room, copy: Game) => {
    const { players, ...rest } = copy.authoritativeCheckpoint()!;
    const { players: original, ...saved } = source;
    assert.deepEqual(rest, saved);
    assert.equal(players.length, 1);
    assert.deepEqual(players[0], {
      ...original[0],
      connected: false,
      lastInputAt: source.tick,
      lastSeen: source.tick,
      fireAt: 0,
      invulnerableUntil: 0,
    });
    copy.setConnected('solo', true);
  };
  resumedRoom(room, online);
  for (const copy of [g, solo, online]) {
    advance(copy, save.tick + BOSS_DEFEAT_TICKS - 1);
    assert(showingBossDefeat(copy.boss, copy.tick));
    assert.equal(copy.boss.id, name);
    assert.deepEqual(copy.extensionParticipants, []);
    assert.equal(copy.votes.get('solo'), 1);
    copy.step();
    assert.equal(copy.phase, 'loading');
    assert.equal(copy.boss.id, 'uncounted');
    assert.deepEqual(copy.extensionParticipants, ['solo']);
    assert.deepEqual(copy.campaignBank, bank);
    assert.equal(copy.phaseEnds - copy.tick, HZ * data.rules.deploymentSeconds);
    const loading = copy.offlineCheckpoint()!;
    assert.equal(loading.defeatedBoss, null);
    assert.deepEqual(Game.restoreOffline(loading).offlineCheckpoint(), loading);
    assert.throws(
      () =>
        Game.restoreOffline({
          ...loading,
          defeatedBoss: { ...save.defeatedBoss!, defeatedAt: loading.tick },
        }),
      /invalidBossDefeat/,
    );
    const live = copy.authoritativeCheckpoint()!;
    resumedRoom(live, Game.restoreAuthoritative(live));
  }
});
test('early votes can be withdrawn, declined or split without giving the departing person a cutout or a memorial', () => {
  const cancel = offer();
  assert(cancel.vote('solo', 1));
  assert(cancel.vote('solo', 0));
  assert.equal(cancel.phase, 'victory');
  assert.equal(cancel.secretStatus, 'declined');
  const g = offer(2);
  assert(g.vote('solo', 1) && g.vote('guest', 0));
  finishBossDefeat(g);
  assert.deepEqual(g.extensionParticipants, ['solo']);
  advance(g, g.phaseEnds + 65);
  assert.equal(g.phase, 'combat');
  const q = g.director.endless.uncounted.cues()[0];
  assert.equal(q.prints.length, 1);
  const p = personalView(viewOf(g, 'guest'), 'guest');
  assert.equal(p.phase, 'victory');
  assert.equal(p.secretStatus, 'declined');
  assert(!p.bossCues.length);
  assert.deepEqual(p.campaignBank, g.campaignBank);
  assert.equal(g.players.get('guest')!.status, 'waiting');
});
test('the sheet fits exact body bounds and has dry drawing room along the narrow Works aisle', () => {
  for (const difficulty of ['baby', 'easy', 'normal'] as const) {
    const arena = runtimeArena('ossuary-works', difficulty);
    const site = { ...arena, boss: { x: 390, y: 195 }, radius: 58, hazardCircles: arena.lavaPits };
    for (const [i, p] of [
      { x: 1105, y: 880 },
      { x: 1438, y: 988 },
    ].entries()) {
      const q = findPage(site, p, 4 * i);
      assert(q);
      assert(clearCaliperFloor(site, q.left, q.right, 54));
      assert(clearCaliperFloor(site, q.landing, q.landing, 58));
      assert.deepEqual(
        bossFloorPosition('uncounted', q.landing, 58, site.bounds, site.obstacles),
        q.landing,
      );
      assert(distance(q.left, q.right) > 111.99 && distance(q.left, q.right) < 112.01);
    }
  }
});
test('no connected witness or no dry floor means retry without hidden harm', () => {
  const a = lab();
  a.people[0].connected = false;
  a.ledger.cast(a.c);
  assert(!a.ledger.busy);
  assert.equal(a.ledger.nextSignatureAt, a.c.tick + HZ);
  a.people[0].connected = true;
  a.c.obstacles = [{ x: 0, y: 0, width: 1600, height: 1000 }];
  a.ledger.cast(a.c);
  assert(!a.ledger.busy && !a.sounds.length && !a.hits.length);
});
test('the call skips decoys, retinue and missing survivors and gives everyone a turn', () => {
  const a = lab('normal', 0, 15);
  a.people[2].id = 'retinue:2';
  a.people[6].id = 'decoy:6';
  a.people[9].connected = false;
  const list: number[] = [];
  for (let i = 0; i < 3; i++) {
    const q = a.cast();
    assert.equal(q.prints.length, 4);
    list.push(...q.prints.map((m) => m.x));
    assert(!/visitor|unshared|retinue|decoy|connected|interactors|oldX|oldY/.test(JSON.stringify(q)));
    a.until(q.start + r.cycle);
  }
  assert.deepEqual(
    list,
    a.people.filter((_, j) => ![2, 6, 9].includes(j)).map((p) => p.x),
  );
});
test('a numbered footprint stays put after movement and four overlapping marks share one damage budget', () => {
  const a = lab('normal', 0, 4);
  for (const p of a.people) place(p, a.people[0]);
  const q = a.cast();
  assert.deepEqual(
    q.prints.map((m) => m.at - q.start),
    [45, 51, 57, 63],
  );
  place(a.people[3], { x: 1230, y: 210 });
  a.until(q.at - 1);
  assert(!a.hits.length);
  a.until(q.arrive - 1);
  assert.deepEqual(
    a.hits.map((h) => h.id),
    a.people.slice(0, 3).map((p) => p.id),
  );
  assert(a.hits.every((q) => q.amount === 16 && q.contact === 'direct'));
  const first = { ...a.boss };
  a.step();
  assert.notDeepEqual(a.boss, first);
  assert.deepEqual(a.boss, q.landing);
});
test('a survivor crossing an echo between ticks still pays once', () => {
  const a = lab(),
    q = a.cast(),
    m = q.prints[0],
    p = a.people[0];
  place(p, offset(m, 0, -100));
  a.until(m.at - 1);
  move(p, offset(m, 0, 100));
  a.step();
  assert.deepEqual(a.hits, [{ amount: 16, id: p.id, tick: m.at, contact: 'direct' }]);
});
test('the pen records authoritative steps and refuses long jumps, implausible seams, short lines and crossed paths', () => {
  for (const [points, error] of [
    [
      [
        [0, 0],
        [5, 7],
      ],
      'short',
    ],
    [
      [
        [0, 0],
        [35, 0],
        [65, 0],
        [80, 40],
      ],
      'short',
    ],
    [
      [
        [-30, -30],
        [30, 30],
        [-30, 30],
        [30, -30],
        [-30, -30],
      ],
      'torn',
    ],
  ] as const) {
    const a = lab(),
      q = a.cast();
    walk(
      a,
      points.map(([x, y]) => ({ x: q.left.x + x, y: q.left.y + y })),
      [a.people[0]],
      false,
    );
    assert(!q.cuts.length);
    assert.equal(a.ledger.pen(a.people[0].id)?.issue, error);
  }
  const a = lab(),
    q = a.cast(),
    d = begin(q.id, q.left);
  trace(a.c, d, q.right, true, q.center);
  assert.equal(d.issue, 'torn');
  assert(!d.points.length);
});
test('walls and lava block a closing seam even if the interior would contain a figure', () => {
  for (const wall of [true, false]) {
    const a = lab(),
      q = a.cast(),
      z = offset(q.left, 0, -28);
    if (wall) a.c.obstacles = [{ x: z.x - 3, y: z.y - 3, width: 6, height: 6 }];
    else a.c.hazardCircles = [{ ...z, radius: 4 }];
    loop(a, q.left, [a.people[0]], 28, 28, false);
    assert(!a.payments.length);
    assert.equal(a.ledger.pen(a.people[0].id)?.issue, 'torn');
  }
});
test('a stalled pen has bounded samples, an empty loop has no payment, and releasing allows a fresh try', () => {
  const a = lab(),
    q = a.cast(),
    p = a.people[0];
  place(p, q.left);
  a.c.interactors = [p.id];
  a.until(q.at);
  assert.equal(a.ledger.pen(p.id)?.points.length, 1);
  a.c.interactors = [];
  a.step();
  loop(a, offset(q.left, 0, 56));
  assert.equal(a.ledger.pen(p.id)?.issue, 'empty');
  loop(a, q.left);
  assert.equal(a.payments.length, 1);
  assert.equal(rescued(q), 1);
  const d = begin(q.id, q.center);
  for (let i = 0; i < 75 && !d.issue; i++)
    trace(a.c, d, offset(q.center, i * 0.08, 130), true, q.center);
  assert.equal(d.issue, 'torn');
  assert(d.points.length <= 64);
});
test('a short open seam closes on release and a narrow notch in a concave outline remains dangerous', () => {
  const a = lab(),
    q = a.cast();
  loop(a, q.left, a.people, 29, 26, false);
  assert.equal(rescued(q), 1);
  const outline = [
    [0, 0],
    [90, 0],
    [90, 90],
    [60, 90],
    [60, 20],
    [30, 20],
    [30, 90],
    [0, 90],
  ].map(([x, y]) => ({ x, y }));
  assert(enclosed(outline, { x: 10, y: 60 }, 7));
  assert(!enclosed(outline, { x: 45, y: 50 }));
  assert(enclosed(outline, { x: 0, y: 45 }));
  assert(!enclosed(outline, { x: 3, y: 45 }, 7));
});
test('only completed contours are shared and copies of the private pen cannot extend a trail', () => {
  const a = lab('normal', 0, 2),
    q = a.cast(),
    p = a.people[0];
  walk(a, [offset(q.left, 0, -29), offset(q.left, 1, -29)]);
  const pen = a.ledger.pen(p.id)!;
  assert(pen.points.length > 1);
  assert(!a.ledger.pen(a.people[1].id));
  const n = pen.points.length;
  pen.points.push(q.right);
  assert.equal(a.ledger.pen(p.id)?.points.length, n);
  assert(!q.cuts.length);
  p.connected = false;
  a.step();
  assert.equal(a.ledger.pen(p.id), undefined);
  p.connected = true;
  a.c.interactors = [];
  a.step();
  loop(a, q.left);
  assert.equal(q.cuts.length, 1);
  p.connected = false;
  a.step();
  assert(sheltered(q, q.left));
});
test('timestamp ties pay once and an ally inside is protected from both hands and the bell', () => {
  const a = lab('normal', 0, 3),
    q = a.cast();
  loop(a, q.left, a.people.slice(0, 2));
  assert.deepEqual(a.payments, [{ id: a.people[0].id, amount: 330 }]);
  assert.equal(q.cuts.length, 1);
  for (const p of a.people) place(p, q.left);
  place(a.people[2], offset(q.left, q.angle, 39));
  a.until(q.start + r.down);
  const strikes = a.hits.filter((h) => h.tick >= q.start + r.across);
  assert.deepEqual(
    strikes.map((h) => h.id),
    [a.people[2].id, a.people[2].id],
  );
  a.until(q.until - 1);
  assert(!a.hits.some((h) => h.id === a.people[1].id));
});
test('an unsaved silhouette cannot be used as a shield and two hands share one strike', () => {
  const a = lab(),
    q = a.cast(),
    p = a.people[0];
  place(p, q.left);
  for (const h of q.hands) {
    assert.deepEqual(handPoint(h, h.at - 15), h.from);
    assert(distance(handPoint(h, h.at), h.to) < 0.001);
  }
  a.until(q.start + r.across - 1);
  assert(!a.hits.length);
  a.step();
  assert.equal(a.hits.length, 1);
  assert.equal(a.hits[0].amount, 19);
  a.until(q.start + r.down);
  assert.equal(a.hits.length, 2);
  assert.equal(a.ledger.multiplier(a.c.tick), 1.5);
});
test('a joined refuge survives one page turn and stops footprints only while occupied', () => {
  const a = lab('normal', 1, 2),
    q = a.cast();
  pair(a, q);
  assert.equal(a.payments[0].amount, 660);
  assert(pairCut(q));
  assert.equal(rescued(q), 3);
  assert.equal(pageBonus(q, q.start + r.down), 2.35);
  place(a.people[0], q.left);
  place(a.people[1], offset(q.left, q.angle, -49));
  a.until(q.start + r.cycle);
  const next = a.cast();
  assert.deepEqual(next.last, pairCut(q)!.points);
  a.until(next.arrive);
  assert(!next.last);
  assert.deepEqual(
    a.hits.filter((h) => h.tick >= next.at).map((h) => h.id),
    [a.people[1].id],
  );
  a.until(next.start + r.cycle);
  assert(!a.cast().last);
});
test('two small rescues make independent shelters without a joined stencil', () => {
  const a = lab('normal', 1, 2),
    q = a.cast();
  loop(a, q.left);
  loop(a, q.right, [a.people[1]]);
  assert.equal(rescued(q), 3);
  assert(!pairCut(q));
  assert(sheltered(q, q.left) && sheltered(q, q.right) && !sheltered(q, q.center));
  assert.equal(a.payments.length, 2);
  a.until(q.start + r.cycle);
  assert(!a.cast().last);
});
test('the diamond spoils a shared loop until someone traps it alone', () => {
  const a = lab('brutal', 1, 2),
    q = a.cast();
  pair(a, q);
  assert.equal(a.ledger.pen(a.people[0].id)?.issue, 'blot');
  assert(!q.trapped && !rescued(q));
  loop(a, q.center, [a.people[1]], 22, 22);
  assert(q.trapped);
  assert(!a.payments.length);
  loop(a, q.right);
  assert.equal(rescued(q), 2);
  place(a.people[0], q.left);
  a.until(q.start + r.down);
  assert(!a.hits.some((h) => h.tick === q.start + r.down));
});
test('Crazed takes fresh positions at the warp, warns for 48 ticks and skips anyone away', () => {
  const a = lab('crazed', 1, 2),
    q = a.cast(),
    p = a.people[0];
  place(p, q.right);
  a.people[1].connected = false;
  a.until(q.arrive - 1);
  assert.equal(q.prints.length, 2);
  a.step();
  const copies = q.prints.filter((m) => m.copy);
  assert.equal(copies.length, 1);
  assert.equal(copies[0].at - q.arrive, 48);
  assert(distance(copies[0], q.right) < 0.01);
  a.until(copies[0].at - 1);
  assert(!a.hits.some((h) => h.id === p.id));
  a.step();
  assert.equal(a.hits.at(-1)?.amount, 32);
});
test('a late diamond trap cancels a warned copy without moving its recorded position', () => {
  const a = lab('crazed', 2, 2),
    q = a.cast();
  place(a.people[0], q.right);
  a.until(q.arrive);
  const snapshot = structuredClone(q.prints);
  loop(a, q.center, [a.people[1]], 22, 22);
  assert(q.trapped);
  a.until(q.start + r.down);
  assert.deepEqual(q.prints, snapshot);
  assert(!a.hits.some((h) => h.tick === q.start + r.copy || h.tick === q.start + r.down));
});
test('the press hits inside the exact shape once and leaves a survivor who stepped out unharmed', () => {
  const a = lab('normal', 2, 2),
    q = a.cast();
  loop(a, q.left);
  place(a.people[0], q.left);
  place(a.people[1], q.left);
  a.until(q.repeat - 1);
  place(a.people[1], q.right);
  a.step();
  assert.deepEqual(
    a.hits.filter((h) => h.tick === q.repeat),
    [{ id: a.people[0].id, tick: q.repeat, amount: 18, contact: 'direct' }],
  );
  assert.equal(pageBonus(q, q.repeat), 2);
  a.until(q.until);
  assert.equal(a.ledger.multiplier(a.c.tick), 1);
});
test('on blank paper the late stamp goes back to the original footprint', () => {
  const a = lab('normal', 2),
    q = a.cast();
  place(a.people[0], q.right);
  a.until(q.repeat - 1);
  place(a.people[0], q.prints[0]);
  a.step();
  assert(a.hits.some((h) => h.tick === q.repeat && h.amount === 16));
});
test('the final wave returns through a different notch and never charges twice on one pass', () => {
  const a = lab('brutal', 3),
    q = a.cast(),
    p = a.people[0];
  const outer = paperWave(q, q.reverse - 1),
    inward = paperWave(q, q.reverse);
  assert.equal(outer.radius, 535);
  assert.equal(inward.oldRadius, 535);
  assert.equal(paperWave(q, q.until - 1).radius, 38);
  assert.equal(outer.gapAngle, direction(q.landing, q.left));
  assert.equal(inward.gapAngle, direction(q.landing, q.right));
  assert.notEqual(outer.gapAngle, inward.gapAngle);
  place(p, offset(q.landing, q.gapAngle + Math.PI, 220));
  a.until(q.until);
  assert.deepEqual(
    a.hits.filter((h) => h.tick >= q.bell).map((h) => h.amount),
    [32, 32],
  );
});
test('walking through each visible notch avoids both passes without a rescue', () => {
  const a = lab('crazed', 3),
    q = a.cast(),
    p = a.people[0];
  a.until(q.bell - 1);
  place(p, q.left);
  a.until(q.reverse - 1);
  place(p, q.right);
  a.until(q.until);
  assert(!a.hits.some((h) => h.tick >= q.bell));
  assert(!rescued(q));
});
test('stagger and reset retire unfinished lines, refuge, carry and contacts', () => {
  const a = lab('normal', 1),
    q = a.cast();
  pair(a, q);
  assert(pairCut(q));
  a.ledger.interrupt(a.c.tick);
  assert(!a.ledger.busy);
  assert.equal(a.ledger.nextSignatureAt, a.c.tick + HZ);
  const s = a.cast();
  assert(!s.last && s.id !== q.id);
  place(a.people[0], s.center);
  a.c.interactors = [a.people[0].id];
  a.step();
  assert(a.ledger.pen(a.people[0].id));
  a.ledger.reset(true);
  assert(!a.ledger.pen(a.people[0].id));
  assert.deepEqual(a.ledger.cues(), []);
  assert.equal(a.ledger.nextSignatureAt, 0);
});

test('every phase keeps its own marks, timing, available drawing choices and audible replies', () => {
  for (const form of ['normal', 'brutal', 'crazed'] as const)
    for (let phase = 0; phase < (form === 'normal' ? 3 : 4); phase++) {
      const a = lab(form, phase),
        q = a.cast();
      assert.equal(a.ledger.releaseAt, q.at);
      assert.equal(q.blot, form === 'crazed' || (form === 'brutal' && phase > 0));
      assert.equal(q.figures.length, phase || form !== 'normal' ? 2 : 1);
      assert.equal(q.copies, form === 'crazed' && phase > 0);
      assert.equal(!!q.repeat, phase >= 2);
      assert.equal(!!q.reverse, phase === 3);
      a.until(q.until);
      assert.equal(a.sounds.filter((s) => s === 'page-cross').length, 2);
      assert.equal(a.sounds.filter((s) => s === 'page-return').length, Number(!!q.reverse));
      assert.equal(a.sounds.filter((s) => s === 'page-copy').length, Number(q.copies));
      assert.equal(
        a.sounds.filter((s) => s === 'page-stamp').length,
        1 + Number(q.copies) + Number(!!q.repeat),
      );
      assert.equal(a.sounds.filter((s) => s === 'page-fall').length, 1);
      assert.equal(a.sounds.filter((s) => s === 'page-wave').length, 1);
    }
});
test('the three forms retain a live page through phase entry, use the announced landing and clear at defeat', () => {
  for (const difficulty of ['normal', 'insane', 'hellish'] as const) {
    const g = new Game({ mode: 'raid', difficulty, openingBossId: 'uncounted', seed: 126 });
    const p = g.addPlayer('solo', 'Reader', 'soldier');
    assert(g.start());
    p.invulnerableUntil = 420;
    const current = () => g.director.endless.uncounted.cues()[0];
    while (!current() && g.combatTick < 100) g.step();
    const q = current();
    assert(q);
    const lock = structuredClone(q);
    g.boss.health = g.boss.maxHealth * 0.68;
    while (g.combatTick < q.until - 1) {
      assert(g.submitInput(p.id, { ...idleInput(), clientTick: g.combatTick, sequence: p.ack + 1 }));
      g.step();
      assert.equal(g.boss.phase, 1);
      assert.equal(current().id, lock.id);
      assert.deepEqual(current().hands, lock.hands);
      assert(!g.warnings.length && !g.minions.actors.size && !g.shots.size);
      assert(!g.bossCues().some((m) => m.kind === 'variant-pressure' || m.kind === 'brutal-echo'));
      if (g.combatTick >= q.arrive) assert(distance(g.boss, q.landing) < 0.001);
    }
    g.step();
    assert(!current());
    while (!current() && g.combatTick < q.until + 150) g.step();
    assert(current().figures.length === 2);
    g.boss.health = 0;
    g.step();
    assert(!current() && g.secretStatus === 'cleared');
    assert(!g.director.endless.uncounted.pen(p.id));
  }
});
test('real Interact input appears in its own Solo view only and clears after an interrupted line', () => {
  const g = new Game({
    mode: 'raid',
    difficulty: 'normal',
    openingBossId: 'uncounted',
    maxPlayers: 2,
  });
  const p = g.addPlayer('solo', 'Writer', 'soldier');
  g.addPlayer('ally', 'Reader', 'engineer');
  assert(g.start());
  advance(g, 63);
  const q = g.director.endless.uncounted.cues()[0];
  assert(q);
  Object.assign(p, q.left);
  for (let i = 0; i < 5; i++) {
    assert(
      g.submitInput('solo', {
        ...idleInput(),
        moveX: 0.65,
        interact: true,
        sequence: p.ack + 1,
        clientTick: g.combatTick,
      }),
    );
    g.step();
  }
  const read = (id: string) => viewOf(g, id).players.find((row) => row.id === 'solo')!.pen;
  assert((read('solo')?.points.length ?? 0) > 1);
  assert(!read('ally'));
  g.boss.staggerUntil = g.combatTick + 20;
  g.step();
  assert(!read('solo') && !g.director.endless.uncounted.busy);
});
test('the authored eight-pose clip uses the same release, crossing and recovery beats in both motion settings', () => {
  const a = lab('normal', 2),
    q = a.cast();
  for (const reduced of [false, true]) {
    const frame = (t: number) => pageFrame([q], q.start + t, reduced);
    assert.equal(frame(-1), 0);
    assert.equal(frame(0), reduced ? 2 : 1);
    assert.equal(frame(30), 2);
    assert.equal(frame(46), 3);
    assert.equal(frame(72), 4);
    assert.equal(frame(134), 5);
    assert.equal(frame(145), 4);
    assert.equal(frame(205), 6);
    assert.equal(frame(230), 4);
    assert.equal(frame(294), 0);
  }
});
test('the ten event tones are real bounded effects with distinct fundamentals', () => {
  const ids: PageSound[] = [
    'page-call',
    'page-stamp',
    'page-fall',
    'page-cut',
    'page-pair',
    'page-blot',
    'page-cross',
    'page-wave',
    'page-return',
    'page-copy',
  ];
  for (const id of ids) {
    assert(isBellSound(id));
    const spec = bellSoundSpecs[id];
    assert(spec.duration > 0 && spec.duration < 1 && spec.levels.every((n) => n > 0 && n <= 0.06));
    assert.equal(
      Object.values(bellSoundSpecs).filter((row) => row.frequency === spec.frequency).length,
      1,
    );
  }
});
test('fifteen localized guides and live choices track the rebound input, private errors, copy, shelter and reversal', () => {
  const locales = [
    'en',
    'fr',
    'es',
    'de',
    'pt-BR',
    'ru',
    'ja',
    'ko',
    'zh-Hans',
    'zh-Hant',
    'ar',
    'id',
    'hi',
    'bn',
    'ur',
  ];
  const action = 'M4 / $& / 17',
    guides = new Set<string>(),
    answers = new Set<string>();
  const a = lab('crazed', 3),
    q = a.cast(),
    p = a.people[0];
  const initial = structuredClone(q);
  place(p, q.right);
  a.until(q.arrive + 2);
  const b = lab('normal', 2),
    s = b.cast();
  loop(b, s.left);
  for (const l of locales) {
    const hint = (t: number, where: Vec, issue?: 'empty' | 'blot') =>
      pageHint(l, t, [t < q.arrive ? initial : q], action, {
        ...where,
        ...(issue ? { pen: { page: q.id, points: [], issue } } : {}),
      });
    const call = hint(q.start, p);
    assert(call.includes(action) && !call.includes('{key}'));
    answers.add(call);
    guides.add(pageGuide(l));
    assert.notEqual(hint(q.start, p, 'empty'), hint(q.start, p, 'blot'));
    assert.notEqual(hint(q.arrive + 1, p), call);
    assert.notEqual(hint(q.reverse, q.left), hint(q.start + r.down, q.left));
    assert.notEqual(
      pageHint(l, s.repeat, [s], action, s.left),
      pageHint(l, s.repeat + 1, [s], action, s.left),
    );
    assert(pageGuide(l).length > 75);
  }
  assert.equal(guides.size, 15);
  assert.equal(answers.size, 15);
  assert.equal(pageGuide('__proto__'), pageGuide('en'));
  assert(writing(q, q.start));
  assert(!writing(q, q.start + r.down));
});
