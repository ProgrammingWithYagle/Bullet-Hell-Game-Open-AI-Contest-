import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';
import { Game, data } from '../src/shared/game.ts';
import { bossThreat, threatCode } from '../src/shared/boss-threat.ts';
import { CONTENT_REVISION, PROTOCOL } from '../src/shared/protocol.ts';
import { caliperRules } from '../src/shared/anatomist-calipers.ts';
import { catalogBeforeAnatomist, catalogBeforeGardener } from './helpers/pre-balance-content.ts';
import issued from './fixtures/anatomist-issued113.json';

const hash = (value: unknown) => createHash('sha256').update(JSON.stringify(value)).digest('hex');

test('The Anatomist encounter catalog preserves the original grade, timer, phase thresholds and other encounter definitions', () => {
  assert.equal(PROTOCOL, 119);
  const { level, subtier } = bossThreat('anatomist');
  assert.equal(threatCode(level, subtier), issued.grade);
  assert.equal(hash(data), CONTENT_REVISION);
  assert.equal(hash(catalogBeforeAnatomist(data)), issued.revision);
  for (const [id, digest] of Object.entries(issued.allOtherBosses)) assert.equal(hash(catalogBeforeGardener(data).bosses.find(row => row.id === id)), digest, id);
  const boss = data.bosses.find(row => row.id === 'anatomist')!;
  assert.equal(boss.timer, 150);
  assert.equal(boss.healthFactor, .88);
  assert.equal(boss.arenaIds.length, 6);
  assert.deepEqual(boss.mechanics, boss.signature.parameters);
  assert.equal(boss.mechanics.exposureSeconds, caliperRules.exposure);
  assert.equal(boss.mechanics.warningSeconds, caliperRules.snapWarning);
  assert.equal(boss.mechanics.lockSeconds, caliperRules.lock);
});

test('Prior Practice checkpoints open the same Anatomist encounter and reject mismatched provenance', () => {
  for (const variant of ['normal', 'brutal', 'crazed'] as const) {
    const current = new Game({ mode: 'endless', difficulty: 'normal', openingArenaId: 'triage-yard', arenaSelection: 'fixed',
      maxPlayers: 1, seed: 461, freePlay: { openingBossId: 'anatomist', variant } });
    current.addPlayer('solo', 'Survivor', 'soldier');
    const checkpoint = current.offlineCheckpoint();
    assert(checkpoint);
    const prior = { ...checkpoint, protocolVersion: issued.protocol, contentRevision: issued.revision };
    const restored = Game.restoreOffline(prior);
    assert.deepEqual(restored.offlineCheckpoint(), checkpoint);
    assert(restored.start());
    assert.deepEqual([restored.boss.id, restored.boss.variant, restored.arena.id], ['anatomist', variant, 'triage-yard']);
    for (const changed of [{ practiceOnly: false }, { serverOnly: true }, { protocolVersion: 114 }, { contentRevision: 'forged' }]) {
      assert.throws(() => Game.restoreOffline({ ...prior, ...changed }), /versionMismatch/);
    }
  }
});
