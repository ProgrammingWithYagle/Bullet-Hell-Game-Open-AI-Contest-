import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/shared/game.ts';
import { viewOf } from '../src/shared/view.ts';
import { idleInput, type InputFrame } from '../src/shared/protocol.ts';
import { interceptorIds } from '../src/shared/tank-interceptor.ts';
import { restRaidInput, type ObservedRestShot } from './helpers/sniper-rest-raid-policy.ts';

test('deployment acknowledges queued lobby actions without enacting them or losing fresh input', () => {
  const game = new Game({ mode: 'short', difficulty: 'baby', seed: 41, maxPlayers: 2 });
  const a = game.addPlayer('a', 'First', 'tank');
  const b = game.addPlayer('b', 'Second', 'soldier');
  for (let sequence = 1; sequence <= 6; sequence++) {
    assert(game.submitInput(a.id, { ...idleInput(), sequence, e: true, moveX: 1, fire: true }));
    assert(game.submitInput(b.id, { ...idleInput(), sequence, dodge: true, q: true, moveY: 1 }));
  }
  assert(game.start());
  const before = [a,b].map(p => [p.x, p.y, p.ammo, p.eAt, p.qAt, p.dodgeCharges]);
  for (const p of [a,b]) {
    assert.equal(p.ack, 6);
    assert.equal(p.pending.length, 0);
    assert(!game.submitInput(p.id, { ...idleInput(), sequence: 6, e: true }));
  }
  game.step();
  assert.deepEqual([a,b].map(p => [p.x, p.y, p.ammo, p.eAt, p.qAt, p.dodgeCharges]), before);
  assert(game.submitInput(a.id, { ...idleInput(), sequence: 7, e: true }));
  assert(game.submitInput(b.id, { ...idleInput(), sequence: 7, moveX: 1, fire: true }));
  game.step();
  assert(a.eAt > game.combatTick && a.dashUntil > game.combatTick);
  assert(b.x > before[1][0] && b.ammo < before[1][2]);
  assert.equal(a.ack, 7);
  assert.equal(b.ack, 7);
});

type Timing = 'none' | 'vote' | 'shop' | 'loading' | 'live';

function secondFight(timing: Timing) {
  const game = new Game({ mode: 'short', difficulty: 'baby', seed: 41, maxPlayers: 4,
    openingArenaId: 'gatehouse', arenaSelection: 'fixed' });
  const host = game.addPlayer('host', 'Soldier', 'soldier');
  const tank = game.addPlayer('peer', 'Senn', 'tank');
  const players = [host, tank];
  const seen = new Map<number, ObservedRestShot>();
  let serial = 0, sequence = 0;
  const buy = (item: string) => assert(game.transact(tank.id, { kind: 'skill', id: 'buy-'+ ++serial, item }).ok);
  const submit = (id: string, command: Partial<InputFrame>) => {
    assert(game.submitInput(id, { ...idleInput(), clientTick: game.combatTick, ...command, sequence: ++sequence }));
    return sequence;
  };
  buy('tank-bastion-1');
  buy(interceptorIds.entry);
  assert(game.start());
  assert.equal(game.boss.id, 'constable');
  const phase = () => game.phase;
  // Earn the second contract. Reserve the Tank's E to make an accidental charge observable.
  while (phase() === 'combat') {
    assert(game.combatTick < 10000);
    const view = viewOf(game,tank.id);
    for (const actor of players) {
      const me = view.players.find(p => p.id === actor.id)!;
      const next = restRaidInput(view,me,[...seen.values()]);
      if (actor === tank) next.e = false;
      submit(actor.id,next);
    }
    game.step();
    for (const event of game.drainEvents()) {
      if (event.type === 'shots') for (const s of event.shots) seen.set(s.id,{ ...s, seenAt: game.combatTick });
      if (event.type === 'remove') for (const id of event.ids) seen.delete(id);
    }
  }
  assert.equal(tank.progress.clears,1);
  assert.equal(phase(),'mutationVote');
  const boundary = game.combatTick, deadline = game.tick + 5000;
  let edge = 0, bought = false;
  while (phase() !== 'combat') {
    assert(game.tick < deadline && phase() !== 'defeat');
    if (phase() === 'shop' && !bought) {
      assert.equal(tank.totalSp,9);
      buy(interceptorIds.standfast);
      bought = true;
    }
    if (!edge && ((timing === 'vote' && phase() === 'mutationVote') ||
        (timing === 'shop' && phase() === 'shop') ||
        (timing === 'loading' && phase() === 'loading' && game.phaseEnds - game.tick <= 5))) {
      edge = submit(tank.id, { e: true, clientTick: boundary - Number(timing === 'vote') });
    }
    if (phase() === 'mutationVote' || phase() === 'contractVote') {
      const index = phase() === 'contractVote' ? game.contractCards.findIndex(c => c.bossId === 'stitchwright') : 0;
      assert(index >= 0);
      for (const p of players) game.vote(p.id,index);
    }
    game.step();
  }
  assert(bought && tank.skills.includes(interceptorIds.standfast));
  assert.equal(game.boss.id,'stitchwright');
  assert.equal(game.combatTick,boundary);
  const spawn = [tank.x,tank.y], atEntry=tank.ack;
  for (let step = 0; step < 7; step++) {
    const seq = submit(tank.id,{ e: timing === 'live' && step === 0 });
    game.step();
    assert.equal(tank.ack,seq);
  }
  if (timing === 'live') {
    assert(tank.y < spawn[1] && tank.eAt > game.combatTick && tank.dashUntil > game.combatTick);
    return;
  }
  assert.deepEqual([tank.x,tank.y],spawn,'No delayed charge or movement from the previous encounter');
  assert.equal(tank.eAt,0);
  assert.equal(game.kitStatus(tank.id).interceptorCanArm,true);
  if (timing !== 'none') {
    assert(edge > 0);
    assert.equal(atEntry,edge);
  }
}

for (const timing of ['none','vote','shop','loading','live'] as const) {
  test('ordinary Short tank reaches Stitchwright with correct E behavior for ' + timing, () => secondFight(timing));
}

test('two frames in the first live tick still preserve the first action and acknowledge the later neutral input', () => {
  const game = new Game({ mode:'short', difficulty:'baby', seed:41, maxPlayers:1 });
  const tank = game.addPlayer('tank', 'Senn', 'tank');
  assert(game.start());
  assert(game.submitInput(tank.id,{ ...idleInput(), sequence:1, e:true }));
  assert(game.submitInput(tank.id,{ ...idleInput(), sequence:2 }));
  game.step();
  assert.equal(tank.ack,2);
  assert(tank.eAt > game.combatTick && tank.dashUntil > game.combatTick);
});
