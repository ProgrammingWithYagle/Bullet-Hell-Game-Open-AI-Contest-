import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';
import { bossThreat, threatCode } from '../src/shared/boss-threat.ts';
import { Game, data } from '../src/shared/game.ts';
import { CONTENT_REVISION, HZ, PROTOCOL } from '../src/shared/protocol.ts';
import { cometFloor } from '../src/shared/red-comet-floor.ts';
import { cometRules } from '../src/shared/red-comet.ts';
import { catalogBeforeComet, catalogBeforeLeviathan } from './helpers/pre-balance-content.ts';
import issued from './fixtures/comet-issued135.json';

const hash = (row: unknown) => createHash('sha256').update(JSON.stringify(row)).digest('hex');

test('Red Comet keeps its issued grade, route, timer, phases and all other boss rows', () => {
  assert.equal(PROTOCOL, 137);
  const grade = bossThreat('red-comet');
  assert.equal(threatCode(grade.level, grade.subtier), issued.grade);
  assert.equal(hash(data), CONTENT_REVISION);
  assert.equal(hash(catalogBeforeComet(data)), issued.revision);
  for (const [id, digest] of Object.entries(issued.allOtherBosses)) {
    assert.equal(hash(catalogBeforeLeviathan(data).bosses.find(row => row.id === id)), digest, id);
  }
  const boss = data.bosses.find(row => row.id === 'red-comet')!;
  assert.deepEqual([boss.timer, boss.healthFactor, boss.route, boss.arenaIds.length], [120, .748, 'endless', 6]);
  assert.deepEqual(boss.phases.map(row => row.healthThreshold), [1, .75, .4]);
  assert.deepEqual(boss.mechanics, boss.signature.parameters);
  assert.deepEqual([boss.mechanics.waypoints, boss.mechanics.trailWidthPx, boss.mechanics.dispatchRadiusPx],
    [3, cometFloor.trailWidth, cometFloor.dispatchRadius]);
  assert.equal(boss.mechanics.dispatchHoldSeconds, cometRules.holdTicks / HZ);
  assert.equal(boss.mechanics.reserveWarningSeconds, cometRules.reserveWarning);
  assert.equal(boss.mechanics.dashSpeedPxPerSecond, cometRules.speed);
});

test('Issued Practice preserves each Red Comet selection, arena and inventory and rejects forged editions', () => {
  for (const variant of ['normal', 'brutal', 'crazed'] as const) {
    const game = new Game({ mode: 'endless', difficulty: 'normal', arenaSelection: 'fixed', openingArenaId: 'ossuary-works',
      maxPlayers: 1, seed: 2069, freePlay: { openingBossId: 'red-comet', variant } });
    game.addPlayer('solo', 'Dispatch', 'soldier');
    const current = game.offlineCheckpoint();
    assert(current);
    const previous = { ...current, protocolVersion: issued.protocol, contentRevision: issued.revision };
    const restored = Game.restoreOffline(previous);
    assert.deepEqual(restored.offlineCheckpoint(), current);
    assert(restored.start());
    assert.deepEqual([restored.boss.id, restored.boss.variant, restored.arena.id], ['red-comet', variant, 'ossuary-works']);
    for (const alteration of [{ practiceOnly: false }, { serverOnly: true }, { protocolVersion: 137 }, { contentRevision: 'forged' }]) {
      assert.throws(() => Game.restoreOffline({ ...previous, ...alteration }), /versionMismatch/);
    }
  }
});
