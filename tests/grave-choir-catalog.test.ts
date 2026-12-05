import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';
import { Game, data } from '../src/shared/game.ts';
import { bossThreat, threatCode } from '../src/shared/boss-threat.ts';
import { CONTENT_REVISION, PROTOCOL } from '../src/shared/protocol.ts';
import { choirRules } from '../src/shared/grave-choir.ts';
import { catalogBeforeChoir, catalogBeforeAbbess } from './helpers/pre-balance-content.ts';
import issued from './fixtures/choir-issued116.json';

const hash = (value: unknown) => createHash('sha256').update(JSON.stringify(value)).digest('hex');

test('Grave Choir keeps its grade, timer, roster role and phase thresholds while preserving other bosses', () => {
  assert.equal(PROTOCOL, 125);
  const { level, subtier } = bossThreat('choir');
  assert.equal(threatCode(level, subtier), issued.grade);
  assert.equal(hash(data), CONTENT_REVISION);
  assert.equal(hash(catalogBeforeChoir(data)), issued.revision);
  for (const [id, digest] of Object.entries(issued.allOtherBosses)) assert.equal(hash(catalogBeforeAbbess(data).bosses.find(row => row.id === id)), digest, id);
  const boss = data.bosses.find(row => row.id === 'choir')!;
  assert.equal(boss.timer, 150);
  assert.equal(boss.arenaIds.length, 6);
  assert.equal(boss.route, 'standard');
  assert.equal(boss.healthFactor, 1);
  assert.deepEqual(boss.mechanics, boss.signature.parameters);
  assert.equal(boss.mechanics.casterCount, choirRules.singers);
  assert.equal(boss.mechanics.leadInterruptDamage, choirRules.leadInterrupt);
  assert.equal(boss.mechanics.openingSeconds, choirRules.silenceSeconds);
});

test('Issued Practice boundaries carry all three Grave Choir forms and reject forged editions', () => {
  for (const variant of ['normal', 'brutal', 'crazed'] as const) {
    const game = new Game({ mode: 'standard', difficulty: 'normal', arenaSelection: 'fixed', openingArenaId: 'sunken-chapel',
      maxPlayers: 1, seed: 629, freePlay: { openingBossId: 'choir', variant } });
    game.addPlayer('solo', 'Verse', 'soldier');
    const current = game.offlineCheckpoint();
    assert(current);
    const prior = { ...current, protocolVersion: issued.protocol, contentRevision: issued.revision };
    const copy = Game.restoreOffline(prior);
    assert.deepEqual(copy.offlineCheckpoint(), current);
    assert(copy.start());
    assert.deepEqual([copy.boss.id, copy.boss.variant, copy.arena.id], ['choir', variant, 'sunken-chapel']);
    for (const changed of [{ practiceOnly: false }, { serverOnly: true }, { protocolVersion: 117 }, { contentRevision: 'forged' }])
      assert.throws(() => Game.restoreOffline({ ...prior, ...changed }), /versionMismatch/);
  }
});
