import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';
import { Game, data } from '../src/shared/game.ts';
import { bossThreat, threatCode } from '../src/shared/boss-threat.ts';
import { CONTENT_REVISION, PROTOCOL } from '../src/shared/protocol.ts';
import { abbessRules } from '../src/shared/red-abbess.ts';
import { catalogBeforeAbbess, catalogBeforeJudge } from './helpers/pre-balance-content.ts';
import issued from './fixtures/abbess-issued117.json';

const hash = (value: unknown) => createHash('sha256').update(JSON.stringify(value)).digest('hex');

test('Red Abbess keeps its route, grade, timer and authored profile while preserving all other encounters', () => {
  assert.equal(PROTOCOL, 134);
  const { level, subtier } = bossThreat('red-abbess');
  assert.equal(threatCode(level, subtier), issued.grade);
  assert.equal(hash(data), CONTENT_REVISION);
  assert.equal(hash(catalogBeforeAbbess(data)), issued.revision);
  for (const [id, digest] of Object.entries(issued.allOtherBosses)) assert.equal(hash(catalogBeforeJudge(data).bosses.find(row => row.id === id)), digest, id);
  const boss = data.bosses.find(row => row.id === 'red-abbess')!;
  assert.equal(boss.timer, 150);
  assert.equal(boss.arenaIds.length, 6);
  assert.equal(boss.route, 'standard');
  assert.equal(boss.healthFactor, .88);
  assert.deepEqual(boss.mechanics, boss.signature.parameters);
  assert.equal(boss.mechanics.mercyRadiusPx, abbessRules.mercyRadius);
  assert.equal(boss.mechanics.vigilSeconds, abbessRules.vigilSeconds);
  assert.equal(boss.mechanics.openingSeconds, abbessRules.openingSeconds);
});

test('Issued Practice boundaries keep the Red Abbess selection for every form and reject forged editions', () => {
  for (const variant of ['normal', 'brutal', 'crazed'] as const) {
    const game = new Game({ mode: 'standard', difficulty: 'normal', arenaSelection: 'fixed', openingArenaId: 'sunken-chapel',
      maxPlayers: 1, seed: 691, freePlay: { openingBossId: 'red-abbess', variant } });
    game.addPlayer('solo', 'Vigil', 'soldier');
    const current = game.offlineCheckpoint();
    assert(current);
    const prior = { ...current, protocolVersion: issued.protocol, contentRevision: issued.revision };
    const copy = Game.restoreOffline(prior);
    assert.deepEqual(copy.offlineCheckpoint(), current);
    assert(copy.start());
    assert.deepEqual([copy.boss.id, copy.boss.variant, copy.arena.id], ['red-abbess', variant, 'sunken-chapel']);
    for (const changed of [{ practiceOnly: false }, { serverOnly: true }, { protocolVersion: 118 }, { contentRevision: 'forged' }])
      assert.throws(() => Game.restoreOffline({ ...prior, ...changed }), /versionMismatch/);
  }
});
