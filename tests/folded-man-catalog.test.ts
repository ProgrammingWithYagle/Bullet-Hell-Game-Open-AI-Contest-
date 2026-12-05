import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';
import { Game, data } from '../src/shared/game.ts';
import { bossThreat, threatCode } from '../src/shared/boss-threat.ts';
import { CONTENT_REVISION, HZ, PROTOCOL } from '../src/shared/protocol.ts';
import { foldedRules } from '../src/shared/folded-man.ts';
import { catalogBeforeFolded, catalogBeforeChoir } from './helpers/pre-balance-content.ts';
import issued from './fixtures/folded-issued115.json';

const hash = (value: unknown) => createHash('sha256').update(JSON.stringify(value)).digest('hex');

test('The Folded Man keeps its grade, timer and phase thresholds while other authored encounters retain their identities', () => {
  assert.equal(PROTOCOL, 127);
  const { level, subtier } = bossThreat('folded-man');
  assert.equal(threatCode(level, subtier), issued.grade);
  assert.equal(hash(data), CONTENT_REVISION);
  assert.equal(hash(catalogBeforeFolded(data)), issued.revision);
  for (const [id, digest] of Object.entries(issued.allOtherBosses)) assert.equal(hash(catalogBeforeChoir(data).bosses.find(row => row.id === id)), digest, id);
  const boss = data.bosses.find(row => row.id === 'folded-man')!;
  assert.equal(boss.timer, 150);
  assert.equal(boss.arenaIds.length, 6);
  assert.equal(boss.healthFactor, .88);
  assert.equal(boss.route, 'endless');
  assert.deepEqual(boss.mechanics, boss.signature.parameters);
  assert.equal(boss.mechanics.warningSeconds, foldedRules.warning);
  assert.equal(boss.mechanics.openingSeconds, foldedRules.openingSeconds);
  assert.equal(boss.mechanics.refugeHoldSeconds, foldedRules.holdTicks / HZ);
});

test('Issued Practice boundaries carry the Folded Man selection through the upgrade and exclude forged editions', () => {
  for (const variant of ['normal', 'brutal', 'crazed'] as const) {
    const game = new Game({ mode: 'endless', difficulty: 'normal', arenaSelection: 'fixed', openingArenaId: 'gatehouse',
      maxPlayers: 1, seed: 593, freePlay: { openingBossId: 'folded-man', variant } });
    game.addPlayer('solo', 'Seam', 'soldier');
    const current = game.offlineCheckpoint();
    assert(current);
    const prior = { ...current, protocolVersion: issued.protocol, contentRevision: issued.revision };
    const copy = Game.restoreOffline(prior);
    assert.deepEqual(copy.offlineCheckpoint(), current);
    assert(copy.start());
    assert.deepEqual([copy.boss.id, copy.boss.variant, copy.arena.id], ['folded-man', variant, 'gatehouse']);
    for (const changed of [{ practiceOnly: false }, { serverOnly: true }, { protocolVersion: 116 }, { contentRevision: 'forged' }])
      assert.throws(() => Game.restoreOffline({ ...prior, ...changed }), /versionMismatch/);
  }
});
