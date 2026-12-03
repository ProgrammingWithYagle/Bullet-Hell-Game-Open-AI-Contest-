import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';
import { Game, data } from '../src/shared/game.ts';
import { bossThreat, threatCode } from '../src/shared/boss-threat.ts';
import { CONTENT_REVISION, PROTOCOL } from '../src/shared/protocol.ts';
import { judgeRules } from '../src/shared/vesper-judge.ts';
import { judgePatch } from '../src/shared/judge-floor.ts';
import { catalogBeforeJudge, catalogBeforePallbearer } from './helpers/pre-balance-content.ts';
import issued from './fixtures/judge-issued118.json';

const hash = (value: unknown) => createHash('sha256').update(JSON.stringify(value)).digest('hex');

test('Vesper Judge keeps its route, grade, timer and authored profile while preserving all other encounters', () => {
  assert.equal(PROTOCOL, 121);
  const { level, subtier } = bossThreat('vesper-judge');
  assert.equal(threatCode(level, subtier), issued.grade);
  assert.equal(hash(data), CONTENT_REVISION);
  assert.equal(hash(catalogBeforeJudge(data)), issued.revision);
  for (const [id, digest] of Object.entries(issued.allOtherBosses)) assert.equal(hash(catalogBeforePallbearer(data).bosses.find(row => row.id === id)), digest, id);
  const boss = data.bosses.find(row => row.id === 'vesper-judge')!;
  assert.equal(boss.timer, 180);
  assert.equal(boss.arenaIds.length, 6);
  assert.equal(boss.route, 'standard');
  assert.equal(boss.healthFactor, .88);
  assert.deepEqual(boss.mechanics, boss.signature.parameters);
  assert.equal(boss.mechanics.verdictDepthPx, judgePatch.depth);
  assert.equal(boss.mechanics.verdictLengthPx, judgePatch.span * 2);
  assert.equal(boss.mechanics.openingSeconds, judgeRules.openingSeconds);
});

test('Issued Practice boundaries keep the Vesper Judge selection for every form and reject forged editions', () => {
  for (const variant of ['normal', 'brutal', 'crazed'] as const) {
    const game = new Game({ mode: 'standard', difficulty: 'normal', arenaSelection: 'fixed', openingArenaId: 'crown-crypt',
      maxPlayers: 1, seed: 727, freePlay: { openingBossId: 'vesper-judge', variant } });
    game.addPlayer('solo', 'Reprieve', 'soldier');
    const current = game.offlineCheckpoint();
    assert(current);
    const prior = { ...current, protocolVersion: issued.protocol, contentRevision: issued.revision };
    const copy = Game.restoreOffline(prior);
    assert.deepEqual(copy.offlineCheckpoint(), current);
    assert(copy.start());
    assert.deepEqual([copy.boss.id, copy.boss.variant, copy.arena.id], ['vesper-judge', variant, 'crown-crypt']);
    for (const changed of [{ practiceOnly: false }, { serverOnly: true }, { protocolVersion: 119 }, { contentRevision: 'forged' }])
      assert.throws(() => Game.restoreOffline({ ...prior, ...changed }), /versionMismatch/);
  }
});
