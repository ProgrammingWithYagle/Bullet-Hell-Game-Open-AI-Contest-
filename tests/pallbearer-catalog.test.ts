import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';
import { bossThreat, threatCode } from '../src/shared/boss-threat.ts';
import { Game, data } from '../src/shared/game.ts';
import { coffinShape } from '../src/shared/pallbearer-floor.ts';
import { pallbearerRules } from '../src/shared/pallbearer.ts';
import { CONTENT_REVISION, PROTOCOL } from '../src/shared/protocol.ts';
import { catalogBeforePallbearer, catalogBeforeForeman } from './helpers/pre-balance-content.ts';
import issued from './fixtures/pallbearer-issued119.json';

const hash = (item: unknown) => createHash('sha256').update(JSON.stringify(item)).digest('hex');

test('Pallbearer keeps the long-route identity, grade and arena roster with all other encounters preserved', () => {
  assert.equal(PROTOCOL, 134);
  const { level, subtier } = bossThreat('pallbearer');
  assert.equal(threatCode(level, subtier), issued.grade);
  assert.equal(hash(data), CONTENT_REVISION);
  assert.equal(hash(catalogBeforePallbearer(data)), issued.revision);
  for (const [id, digest] of Object.entries(issued.allOtherBosses)) assert.equal(hash(catalogBeforeForeman(data).bosses.find(row => row.id === id)), digest, id);
  const boss = data.bosses.find(row => row.id === 'pallbearer')!;
  assert.equal(boss.timer, 150);
  assert.equal(boss.arenaIds.length, 6);
  assert.equal(boss.route, 'long');
  assert.equal(boss.healthFactor, 1.05);
  assert.deepEqual(boss.mechanics, boss.signature.parameters);
  assert.equal(boss.mechanics.movingCoverHealth, coffinShape.health);
  assert.equal(boss.mechanics.movingCoverSpeed, pallbearerRules.marchSpeed);
  assert.equal(boss.mechanics.earnedRecoverySeconds, pallbearerRules.flankSeconds);
});

test('Issued Practice boundaries retain the Pallbearer in every form and reject forged revisions', () => {
  for (const variant of ['normal', 'brutal', 'crazed'] as const) {
    const game = new Game({ mode: 'standard', difficulty: 'normal', arenaSelection: 'fixed', openingArenaId: 'crown-crypt',
      maxPlayers: 1, seed: 1049, freePlay: { openingBossId: 'pallbearer', variant } });
    game.addPlayer('solo', 'Flank', 'soldier');
    const current = game.offlineCheckpoint();
    assert(current);
    const prior = { ...current, protocolVersion: issued.protocol, contentRevision: issued.revision };
    const copy = Game.restoreOffline(prior);
    assert.deepEqual(copy.offlineCheckpoint(), current);
    assert(copy.start());
    assert.deepEqual([copy.boss.id, copy.boss.variant, copy.arena.id], ['pallbearer', variant, 'crown-crypt']);
    for (const changed of [{ practiceOnly: false }, { serverOnly: true }, { protocolVersion: 120 }, { contentRevision: 'forged' }])
      assert.throws(() => Game.restoreOffline({ ...prior, ...changed }), /versionMismatch/);
  }
});
