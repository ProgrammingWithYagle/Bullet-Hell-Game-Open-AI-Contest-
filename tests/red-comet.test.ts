import assert from 'node:assert/strict';
import test from 'node:test';
import { runtimeArena } from '../src/shared/arena-layouts.ts';
import type { SignatureContext } from '../src/shared/boss-director.ts';
import { clearCaliperFloor } from '../src/shared/anatomist-floor.ts';
import { Game } from '../src/shared/game.ts';
import { distance } from '../src/shared/geometry.ts';
import { HZ, idleInput, type BossVariant, type Vec } from '../src/shared/protocol.ts';
import { cometBodyRoute, cometContact, cometFloor } from '../src/shared/red-comet-floor.ts';
import { RedComet, cometRules, type CometCue } from '../src/shared/red-comet.ts';
import { cometGuide, cometHint } from '../src/client/red-comet-text.ts';
import { cometFrame } from '../src/client/red-comet-presentation.ts';
import { bellSoundSpecs } from '../src/client/bell-sound.ts';

const point = ({ x, y }: Vec): Vec => ({ x, y });
const actor = (id: string, x: number, y: number) => ({ id, x, y, oldX: x, oldY: y, connected: true });
const place = (body: ReturnType<typeof actor>, at: Vec) => Object.assign(body, point(at), { oldX: at.x, oldY: at.y });
const ticks = (seconds: number) => Math.ceil(seconds * HZ);

function setup(variant: BossVariant = 'normal', phase = 0, room = 'gatehouse', difficulty = 'normal') {
  const arena = runtimeArena(room, difficulty), controller = new RedComet();
  const player = actor('reader', arena.playerSpawn.x, arena.playerSpawn.y);
  const ally = actor('ally', arena.playerSpawn.x + 40, arena.playerSpawn.y);
  let serial = 0;
  const hurt: { tick: number; id: string; amount: number; contact?: 'direct' }[] = [], sounds: string[] = [];
  const context: SignatureContext = { bossId: 'red-comet', radius: 58, boss: point(arena.bossSpawn),
    targets: [player, ally], obstacles: arena.obstacles, bounds: arena.bounds, hazardCircles: arena.lavaPits,
    brutal: variant !== 'normal', variant, phase, tick: 0, damageScale: 1, interactors: [],
    spawnRat() {}, id: () => ++serial, damage(id, amount, contact) { hurt.push({ tick: this.tick, id, amount, contact }); },
    cueSound(sound) { sounds.push(sound); }, relocateBoss(destination) { Object.assign(this.boss, destination); } };
  const cues = () => controller.cues(context.tick);
  function by<S extends CometCue['style']>(style: S) {
    return cues().filter((cue): cue is CometCue & { style: S } => cue.style === style);
  }
  function step(until: number) {
    while (context.tick < until) {
      context.tick++;
      controller.step(context);
    }
  }
  function score() {
    controller.prepare(context);
    controller.cast(context, player);
    for (let i = 0; !by('dispatch').length && i < ticks(13); i++) step(context.tick + 1);
    assert(by('dispatch').length, room + ' ' + difficulty);
    return { legs: by('dash'), dispatch: by('dispatch')[0], refuge: by('refuge')[0] };
  }
  return { arena, controller, context, player, ally, hurt, sounds, cues, by, step, score };
}

test('Red Comet walks before three numbered physical dashes and leaves safe approaches across real terrain', () => {
  for (const difficulty of ['baby', 'normal', 'hellish']) for (const room of [
    'gatehouse', 'triage-yard', 'ossuary-works', 'sunken-chapel', 'bell-foundry', 'crown-crypt',
  ]) {
    const run = setup('normal', 0, room, difficulty), { context: c, player, ally } = run;
    const { legs, dispatch, refuge } = run.score();
    assert.deepEqual(legs.map(leg => leg.index), [1, 2, 3]);
    assert.deepEqual(legs[1].from, legs[0].to);
    assert.deepEqual(legs[2].from, legs[1].to);
    assert(legs.every(leg => distance(leg.from, leg.to) > 60 && cometBodyRoute(c, leg.from, leg.to)));
    assert(legs.every(leg => !cometContact(refuge, refuge, leg, leg.radius * 2, refuge.radius)));
    assert(clearCaliperFloor(c, player, refuge, cometFloor.playerRadius - .03));
    assert(clearCaliperFloor(c, refuge, dispatch, cometFloor.playerRadius));
    assert(dispatch.at >= legs[0].coolsAt);
    assert(legs[0].coolsAt < legs[1].coolsAt && legs[1].coolsAt < legs[2].coolsAt);
    place(player, refuge);
    place(ally, refuge);
    for (const leg of legs) {
      run.step(leg.at - 1);
      assert.deepEqual(point(c.boss), leg.from);
      for (let tick = leg.at; tick < leg.landsAt; tick++) {
        const from = point(c.boss);
        run.step(tick);
        assert(distance(from, c.boss) <= leg.speed / HZ + .00001);
        assert(cometBodyRoute(c, from, c.boss));
      }
      assert(distance(c.boss, leg.to) < .00001);
    }
    assert.equal(run.hurt.length, 0);
  }
});

test('A dashed warning deals no damage, its swept body hits once and cooling ends the trail at its announced tick', () => {
  const f = setup(), { legs, refuge } = f.score(), lead = legs[0];
  const middle = { x: (lead.from.x + lead.to.x) / 2, y: (lead.from.y + lead.to.y) / 2 };
  place(f.ally, refuge);
  place(f.player, middle);
  f.step(lead.at - 1);
  assert.equal(f.hurt.length, 0);
  f.step(lead.landsAt);
  const onDash = f.hurt.filter(hit => hit.id === f.player.id && hit.tick < lead.landsAt);
  assert.equal(onDash.length, 1);
  assert.deepEqual([onDash[0].amount, onDash[0].contact], [cometRules.dashDamage, 'direct']);
  place(f.ally, middle);
  f.step(lead.landsAt + 1);
  assert.equal(f.hurt.find(hit => hit.id === f.ally.id)?.amount, cometRules.trailDamage);
  const late = actor('late', middle.x, middle.y);
  f.step(lead.coolsAt - 1);
  f.context.targets.push(late);
  f.step(lead.coolsAt);
  assert(!f.hurt.some(hit => hit.id === late.id));
  assert(f.by('dash').some(leg => leg.id === lead.id));
});

test('One living survivor must hold the cooled dispatch ring, and opening damage expires', () => {
  const f = setup(), mark = f.score().dispatch;
  f.step(mark.at - 14);
  place(f.player, mark);
  place(f.ally, mark);
  f.context.interactors = ['reader'];
  f.step(mark.at + 7);
  assert.equal(f.by('dispatch')[0].held, 8);
  f.context.interactors = ['ally'];
  f.step(mark.at + 14);
  assert.equal(f.by('dispatch')[0].held, 7);
  assert.equal(f.controller.multiplier(f.context.tick), 1);
  f.ally.connected = false;
  f.step(mark.at + 18);
  assert.equal(f.by('dispatch')[0].held, 0);
  f.context.interactors = ['reader'];
  f.step(mark.at + 18 + cometRules.holdTicks);
  const [opening] = f.by('opening');
  assert.equal(opening.multiplier, cometRules.openingMultiplier);
  assert.equal(opening.until - opening.at, ticks(cometRules.openingSeconds));
  assert.equal(f.controller.multiplier(opening.until - 1), cometRules.openingMultiplier);
  assert.equal(f.controller.multiplier(opening.until), 1);
});

test('Brutal marks a separate return and Crazed keeps its final dash when the first return is cancelled', () => {
  const brutal = setup('brutal', 2), brut = brutal.score();
  place(brutal.player, brut.refuge);
  place(brutal.ally, brut.refuge);
  brutal.step(brut.dispatch.until + ticks(.31));
  const returned = brutal.by('return')[0];
  assert.equal(returned.at - returned.markAt, ticks(cometRules.replyWarning));
  assert(cometBodyRoute(brutal.context, returned.from, returned.to));
  assert.equal(brutal.by('reserve').length, 0);
  const crazed = setup('crazed', 3), route = crazed.score();
  place(crazed.player, route.dispatch);
  crazed.context.interactors = ['reader'];
  crazed.step(route.dispatch.at + cometRules.holdTicks - 1);
  const opening = crazed.by('opening')[0];
  assert.equal(opening.multiplier, cometRules.advancedMultiplier);
  place(crazed.player, route.refuge);
  crazed.step(opening.until + ticks(.35));
  assert.equal(crazed.by('return').length, 0);
  const reserve = crazed.by('reserve')[0];
  assert.equal(reserve.at - reserve.markAt, ticks(cometRules.reserveWarning));
  assert(reserve.markAt >= opening.until && reserve.index === 5);
});

test('A phase advance keeps committed cues and a new wall stops the body before it can lay a false trail', () => {
  const f = setup('crazed'), route = f.score(), leg = route.legs[0];
  f.context.phase = 3;
  f.step(leg.at + 2);
  assert.equal(f.by('dash')[0].speed, leg.speed);
  const before = point(f.context.boss);
  f.context.obstacles = [...f.context.obstacles, { x: before.x - 1, y: before.y - 1, width: 2, height: 2 }];
  f.step(f.context.tick + 1);
  assert.deepEqual(point(f.context.boss), before);
  assert.equal(f.by('dash').length, 1);
  assert(f.by('dash')[0].cancelled);
  assert.deepEqual(f.by('dash')[0].laid, before);
  assert(!f.by('dispatch').length);
  f.controller.reset(false);
  assert.equal(f.cues().length, 0);
});

test('The real game owns Red Comet’s phase mobility and suppresses unrelated advanced attack cues', () => {
  const g = new Game({ mode: 'standard', difficulty: 'normal', seed: 2011, maxPlayers: 1,
    openingArenaId: 'ossuary-works', arenaSelection: 'fixed', freePlay: { openingBossId: 'red-comet', variant: 'crazed' } });
  const p = g.addPlayer('solo', 'Dispatch', 'soldier');
  assert(g.start());
  let sequence = 0, moved = 0;
  const signatures = new Set<number>();
  const observedRefuges = new Set<number>();
  for (let i = 0; i < HZ * 27; i++) {
    const before = point(g.boss);
    p.invulnerableUntil = g.combatTick + 2;
    assert(g.submitInput('solo', { ...idleInput(), sequence: ++sequence, clientTick: g.combatTick }));
    g.step();
    moved += distance(before, g.boss);
    const cues = g.bossCues();
    assert.equal(g.warnings.length, 0);
    assert(!cues.some(cue => cue.kind === 'variant-pressure' || cue.kind === 'brutal-echo'));
    for (const cue of cues) if (cue.kind === 'endless-comet') {
      if (cue.style === 'reserve') signatures.add(cue.id);
      if (cue.style === 'refuge' && !observedRefuges.has(cue.id)) {
        observedRefuges.add(cue.id);
        assert.deepEqual(Object.keys(cue).sort(), ['at', 'id', 'kind', 'radius', 'style', 'until', 'x', 'y']);
      }
    }
  }
  assert(moved > 200 && signatures.size > 0 && observedRefuges.size > 1);
});

test('An ordinary round from the other survivor receives the exact earned Red Comet damage multiplier', () => {
  function shot(claim: boolean) {
    const game = new Game({ mode: 'standard', difficulty: 'normal', seed: 2011,
      maxPlayers: 2, arenaSelection: 'fixed', openingArenaId: 'gatehouse',
      freePlay: { openingBossId: 'red-comet', variant: 'normal' } });
    const reader = game.addPlayer('reader', 'Dispatch', 'soldier');
    const shooter = game.addPlayer('shooter', 'Outrider', 'soldier');
    assert(game.start());
    let sequence = 0;
    function tick(interact = false, fire = false) {
      const now = game.combatTick;
      const aim = Math.atan2(game.boss.y - shooter.y, game.boss.x - shooter.x);
      for (const actor of [reader, shooter]) {
        const input = { ...idleInput(), sequence: ++sequence, clientTick: now,
          interact: actor === reader && interact, fire: actor === shooter && fire, aim };
        assert(game.submitInput(actor.id, input));
      }
      game.step();
    }
    const mark = () => game.bossCues().find(cue => cue.kind === 'endless-comet' && cue.style === 'dispatch');
    for (let i = 0; !mark() && i < 400; i++) tick();
    const dispatch = mark();
    assert(dispatch?.kind === 'endless-comet' && dispatch.style === 'dispatch');
    for (const p of [reader, shooter]) {
      Object.assign(p, point(dispatch));
      p.invulnerableUntil = dispatch.at + 1;
    }
    while (game.combatTick < dispatch.at + cometRules.holdTicks) tick(claim);
    const opening = game.bossCues().find(cue => cue.kind === 'endless-comet' && cue.style === 'opening');
    assert.equal(Boolean(opening), claim);
    const before = game.boss.health, ammo = shooter.ammo;
    tick(false, true);
    assert.equal(shooter.ammo, ammo - 1);
    for (let i = 0; game.boss.health === before && i < 39; i++) tick();
    assert(game.boss.health < before && shooter.damageDealt > 0 && reader.damageDealt === 0);
    return before - game.boss.health;
  }
  const ordinary = shot(false), paid = shot(true);
  assert(Math.abs(paid - ordinary * cometRules.openingMultiplier) < 1e-8);
});

test('Cue text, numbered marks, pose selection and sound keys describe the same physical clocks', () => {
  const f = setup(), { legs, dispatch } = f.score();
  for (const locale of ['en', 'ar', 'bn', 'de', 'es', 'fr', 'hi', 'id', 'ja', 'ko', 'pt-BR', 'ru', 'ur', 'zh-Hans', 'zh-Hant']) {
    assert(cometGuide(locale).length > 60);
    assert.notEqual(cometHint(locale, dispatch.at, f.cues()), cometHint(locale, 1, f.cues()));
  }
  const lead = legs[0];
  assert.equal(cometFrame(f.cues(), lead.at - 1, false), 3);
  assert.equal(cometFrame(f.cues(), lead.at, false), 4);
  assert.equal(cometFrame(f.cues(), lead.at, true), 0);
  const tones = Object.entries(bellSoundSpecs).filter(([name]) => name.startsWith('comet-'));
  assert.equal(tones.length, 5);
  assert.equal(new Set(Object.values(bellSoundSpecs).map(tone => tone.frequency)).size, Object.keys(bellSoundSpecs).length);
});
