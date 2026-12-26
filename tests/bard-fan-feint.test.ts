import assert from 'node:assert/strict';
import { test } from 'node:test';
import { misdirectionIds, misdirectionRules as rules, type MisdirectionCue } from '../src/shared/bard-misdirection.ts';
import { Game, data } from '../src/shared/game.ts';
import { idleInput, type InputFrame, type Vec, type Warning } from '../src/shared/protocol.ts';
import { viewOf } from '../src/shared/view.ts';

const aim = (from: Vec, to: Vec) => Math.atan2(to.y - from.y, to.x - from.x);
const turn = (a: number, b: number) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));

function setup(withPartner = false) {
  const game = new Game({
    mode: 'standard', difficulty: 'normal', seed: 73, openingArenaId: 'gatehouse',
    // The Clerk still issues an ordinary aimed fan alongside its signature.
    arenaSelection: 'fixed', freePlay: { openingBossId: 'quarantine-clerk' }, maxPlayers: withPartner ? 2 : 1,
  });
  const bard = game.addPlayer('bard', 'Iven', 'bard');
  const partner = withPartner ? game.addPlayer('ally', 'Mara', 'soldier') : undefined;
  for (const item of ['bard-company-1', misdirectionIds.entry]) {
    assert(game.transact(bard.id, { kind: 'skill', item, id: item }).ok);
  }
  assert(game.start());
  const arena = structuredClone(game.arena);
  arena.obstacles = [];
  arena.lavaPits = [];
  Object.defineProperty(game, 'arena', { get: () => arena });
  const place = (actor: Vec, x: number, y: number) => Object.assign(actor, { x, y, oldX: x, oldY: y });
  place(bard, 510, 580);
  if (partner) place(partner, 730, 700);
  const director = game as unknown as {
    attackAt: number[];
    phaseAttackReadyAt: number;
    bossPhases(): (typeof data.bosses)[number]['phases'];
    aimTargets(): (Vec & { id: string })[];
  };
  const restBoss = () => Object.assign(game.boss, {
    x: 540, y: 255, oldX: 540, oldY: 255, staggerUntil: 9000, deadline: 9000,
  });
  restBoss();
  assert(game.minions.spawn(91005, { kind: 'ordinary', x: 760, y: 580, health: 1400, speed: 0, radius: 18, damage: 0 }, game.combatTick));

  const status = () => game.kitStatus(bard.id);
  const cadence = () => status().cadence ?? 0;
  const cue = () => game.classCues().find((row): row is MisdirectionCue => row.kind === 'bard-false-entrance' && row.owner === bard.id);
  function input(controls: Partial<InputFrame> = {}) {
    if (bard.connected) assert(game.submitInput(bard.id, {
      ...idleInput(), aim: 0, ...controls, sequence: bard.ack + 1, clientTick: game.combatTick,
    }));
    game.step();
    return game.drainEvents();
  }
  function issue() {
    const phases = director.bossPhases();
    const fanIndex = phases[game.boss.phase].attacks.findIndex(row => row.kind === 'fan');
    assert(fanIndex >= 0);
    const before = new Set(game.warnings.map(row => row.id));
    game.boss.staggerUntil = 0;
    director.attackAt = phases[game.boss.phase].attacks.map((_, index) => index === fanIndex ? game.combatTick + 1 : Infinity);
    director.phaseAttackReadyAt = 0;
    input();
    const warning = game.warnings.find(row => row.kind === 'fan' && !before.has(row.id));
    assert(warning);
    return warning;
  }
  function witness() {
    const warning = issue();
    director.attackAt = director.attackAt.map(() => Infinity);
    while (game.combatTick <= warning.at + 72) input();
    assert.equal(game.warnings.length, 0);
    restBoss();
  }
  function walk() {
    for (let n = 0; n < 100 && cadence() < 5; n++) input({ fire: true });
    assert(cadence() >= 3);
    for (let n = 0; n < 12; n++) input();
    const meter = cadence();
    input({ technique3: true });
    const placed = cue();
    assert(placed && !placed.armed);
    assert.equal(cadence(), meter - rules.cadence);
    for (let n = 0; n < 24 && !cue()?.armed; n++) input({ moveX: -1 });
    const walked = cue();
    assert(walked?.armed && walked.id === placed.id);
    return walked;
  }
  function take(mark: Vec) {
    const meter = cadence();
    input({ aim: aim(bard, mark) });
    assert(status().misdirecting?.ready);
    input({ aim: aim(bard, mark), technique3: true });
    assert.equal(cadence(), meter - rules.feintCost);
    const reserved = cue();
    assert(reserved?.feint && status().misdirecting?.phase === 'feint');
    return reserved;
  }
  return { game, bard, partner, arena, director, cadence, status, cue, input, issue, witness, walk, take, place };
}

test('the armed Bard trades one fresh cadence for a single full aimed volley against the placed mark', () => {
  const plain = setup();
  plain.witness();
  const plainMark = plain.walk();
  for (let n = 0; n < 2; n++) plain.input({ aim: aim(plain.bard, plainMark) });
  const original = plain.issue();
  const f = setup();
  f.witness();
  const mark = f.walk(), held = f.take(mark);
  assert.equal(held.id, mark.id);
  assert.equal(held.until, mark.until);
  const redirected = f.issue();
  const withoutAim = ({ id, aim, ...properties }: Warning) => properties;
  assert.deepEqual(withoutAim(redirected), withoutAim(original));
  assert(turn(redirected.aim, aim(redirected, mark)) < 1e-6);
  assert(turn(redirected.aim, original.aim) > rules.feintMinimum);
  assert.equal(f.cue(), undefined);
  const locked = structuredClone(redirected);
  const last = f.cadence();
  let velocity: number[] = [];
  while (f.game.combatTick < locked.at) {
    assert.deepEqual(f.game.warnings.find(row => row.id === locked.id), locked);
    velocity = f.input({ moveX: -1, technique3: true }).flatMap(event =>
      event.type === 'shots' ? event.shots.filter(shot => shot.owner === 'hostile').map(shot => Math.atan2(shot.vy, shot.vx)) : []);
  }
  assert.equal(velocity.length, locked.count);
  assert(velocity.every((angle, index) => turn(angle, locked.aim + (index / (locked.count - 1) - .5) * locked.arc) < 1e-6));
  assert.equal(f.cadence(), last);
  const next = f.issue();
  assert(turn(next.aim, aim(next, f.bard)) < 1e-6);
});

test('wrong aim, an unwitnessed fan and terrain occlusion do not spend the follow-up cadence', () => {
  const f = setup();
  const mark = f.walk(), meter = f.cadence();
  f.input({ aim: aim(f.bard, mark), technique3: true });
  assert.equal(f.cadence(), meter);
  assert.equal(f.status().misdirecting?.feintAvailable, undefined);
  f.issue();
  assert(f.status().misdirecting?.feintAvailable);
  f.input({ aim: aim(mark, f.bard), technique3: true });
  assert.equal(f.cadence(), meter);
  f.arena.obstacles.push({ x: 572, y: 355, width: 42, height: 48 });
  f.input({ aim: aim(f.bard, mark), technique3: true });
  assert.equal(f.cadence(), meter);
  assert.equal(f.status().misdirecting?.feintAvailable, undefined);
  assert(!f.cue()?.feint);
});

test('a joined player cannot divert a teammate’s fan and public marker visibility leaves preparation private', () => {
  const f = setup(true);
  f.witness();
  const mark = f.walk(), active = f.take(mark);
  const team = viewOf(f.game, f.partner!.id);
  assert(team.classCues.some(cue => cue.id === active.id && cue.kind === 'bard-false-entrance' && cue.feint));
  assert.equal(team.players.find(player => player.id === f.bard.id)?.kit.misdirecting, undefined);
  const originalTargets = f.director.aimTargets.bind(f.director);
  f.director.aimTargets = () => originalTargets().filter(row => row.id === f.partner!.id);
  const fan = f.issue();
  assert(turn(fan.aim, aim(fan, f.partner!)) < 1e-6);
  assert.equal(f.cue()?.id, active.id);
  const cadence = f.cadence();
  while (f.game.combatTick <= active.until) f.input();
  assert.equal(f.cue(), undefined);
  assert.equal(f.cadence(), cadence);
});
