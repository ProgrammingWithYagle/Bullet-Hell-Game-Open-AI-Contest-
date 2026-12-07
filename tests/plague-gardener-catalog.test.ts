import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';
import { Game, data } from '../src/shared/game.ts';
import { bossThreat, threatCode } from '../src/shared/boss-threat.ts';
import { CONTENT_REVISION, PROTOCOL } from '../src/shared/protocol.ts';
import { gardenRules } from '../src/shared/plague-gardener.ts';
import { catalogBeforeGardener, catalogBeforeFolded } from './helpers/pre-balance-content.ts';
import issued from './fixtures/gardener-issued114.json';

const hash = (value: unknown) => createHash('sha256').update(JSON.stringify(value)).digest('hex');

test('The Plague Gardener keeps its grade, timer and phase thresholds while other authored encounters keep their identities', () => {
  assert.equal(PROTOCOL, 136);
  const { level, subtier } = bossThreat('plague-gardener');
  assert.equal(threatCode(level, subtier), issued.grade);
  assert.equal(hash(data), CONTENT_REVISION);
  assert.equal(hash(catalogBeforeGardener(data)), issued.revision);
  for (const [id, digest] of Object.entries(issued.allOtherBosses)) assert.equal(hash(catalogBeforeFolded(data).bosses.find(row => row.id === id)), digest, id);
  const boss = data.bosses.find(row => row.id === 'plague-gardener')!;
  assert.equal(boss.timer, 150);
  assert.equal(boss.arenaIds.length, 6);
  assert.equal(boss.healthFactor, .88);
  assert.deepEqual(boss.mechanics, boss.signature.parameters);
  assert.equal(boss.mechanics.cutPathHealHP, gardenRules.heal);
  assert.equal(boss.mechanics.openingSeconds, gardenRules.bloomSeconds);
  assert.equal(boss.mechanics.warningSeconds, gardenRules.vineWarning);
});

test('Issued Practice boundaries carry their Gardener selection through the upgrade and exclude forged editions', () => {
  for (const variant of ['normal', 'brutal', 'crazed'] as const) {
    const game = new Game({ mode: 'endless', difficulty: 'normal', arenaSelection: 'fixed', openingArenaId: 'triage-yard',
      maxPlayers: 1, seed: 563, freePlay: { openingBossId: 'plague-gardener', variant } });
    game.addPlayer('solo', 'Grove', 'soldier');
    const current = game.offlineCheckpoint();
    assert(current);
    const prior = { ...current, protocolVersion: issued.protocol, contentRevision: issued.revision };
    const copy = Game.restoreOffline(prior);
    assert.deepEqual(copy.offlineCheckpoint(), current);
    assert(copy.start());
    assert.deepEqual([copy.boss.id, copy.boss.variant, copy.arena.id], ['plague-gardener', variant, 'triage-yard']);
    for (const changed of [{ practiceOnly: false }, { serverOnly: true }, { protocolVersion: 115 }, { contentRevision: 'forged' }])
      assert.throws(() => Game.restoreOffline({ ...prior, ...changed }), /versionMismatch/);
  }
});
