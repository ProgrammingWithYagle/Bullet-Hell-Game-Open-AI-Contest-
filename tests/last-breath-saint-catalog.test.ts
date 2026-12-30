import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';
import { bossThreat, threatCode } from '../src/shared/boss-threat.ts';
import { Game, data } from '../src/shared/game.ts';
import { saintRules as r } from '../src/shared/last-breath-saint.ts';
import { CONTENT_REVISION, HZ, PROTOCOL } from '../src/shared/protocol.ts';
import { catalogBeforeSaint, catalogBeforeKnocker } from './helpers/pre-balance-content.ts';
import issued from './fixtures/saint-issued149.json';

const hash = (row: unknown) => createHash('sha256').update(JSON.stringify(row)).digest('hex');
const bossId = 'last-breath-saint';

test('Saint of the Last Breath retains its original grade, route, timer, health phases and the rest of the catalog', () => {
  assert.equal(PROTOCOL, 152);
  const grade = bossThreat(bossId);
  assert.equal(threatCode(grade.level, grade.subtier), issued.grade);
  assert.equal(hash(data), CONTENT_REVISION);
  assert.equal(hash(catalogBeforeSaint(data)), issued.revision);
  for (const [id, digest] of Object.entries(issued.allOtherBosses)) {
    assert.equal(hash(catalogBeforeKnocker(data).bosses.find((row) => row.id === id)), digest, id);
  }
  const boss = data.bosses.find((row) => row.id === bossId)!;
  assert.deepEqual(
    [boss.timer, boss.healthFactor, boss.radius, boss.route, boss.arenaIds.length],
    [240, 0.88, 58, 'raid', 3],
  );
  assert.deepEqual(
    boss.phases.map((row) => row.healthThreshold),
    [1, 0.75, 0.4],
  );
  assert.equal(boss.finale, true);
  assert.equal(boss.secret, false);
  assert.deepEqual(boss.mechanics, boss.signature.parameters);
  const expected = {
    pullSpeedPxPerSecond: r.pull,
    inhaleSeconds: r.inhale / HZ,
    exhaleRings: 3,
    shelterPads: 2,
    shelterRadiusPx: r.shelter,
    warningSeconds: r.warn / HZ,
    cycleSeconds: r.cycle / HZ,
    shelterRadiiPx: [100, 88, 72, 56],
    walkPx: r.air,
    gaspWalkPx: r.gaspAir,
    drawPx: r.draw,
    sailHalfWidthPx: r.sheet,
    waveGapTurns: Number((r.gap / (2 * Math.PI)).toFixed(6)),
    waveIntervalSeconds: r.wave / HZ,
    beadsPerWave: [16, 40, 120],
    beadSpeedPxPerSecond: r.speed,
    beadDamage: r.damage,
    missedBreathDamage: r.miss,
    turnSeconds: r.turn / HZ,
    holdSeconds: r.pause / HZ,
    secondGaspSeconds: [r.gasp / HZ, r.close / HZ],
    returnFlightSeconds: r.flight / HZ,
    openingSeconds: 3,
    bonusSecondsPerWave: 1,
    openingMultiplier: r.opening,
    valveRadiiPx: [r.gripInner, r.gripOuter],
    valveTurns: r.twist / (2 * Math.PI),
    ventFractionPerWave: r.ventPerWave,
    crazedSendWaves: 2,
    teamVentsPerBreath: 1,
    genericPressure: false,
    genericProjectileEchoes: false,
  };
  assert.deepEqual(boss.mechanics, expected);
});

test('Issued Saint of the Last Breath Practice keeps its six arenas, three forms, and earned equipment', () => {
  const arenas = data.arenas.map((row) => row.id);
  for (const mode of ['short', 'standard', 'long', 'raid', 'endless'] as const) {
    for (const [index, openingArenaId] of arenas.entries()) {
      const variant = (['normal', 'brutal', 'crazed'] as const)[index % 3];
      const game = new Game({
        mode,
        difficulty: 'normal',
        arenaSelection: 'fixed',
        openingArenaId,
        maxPlayers: 1,
        seed: 5150,
        freePlay: { openingBossId: bossId, variant },
      });
      const reader = game.addPlayer('solo', 'Reader', 'soldier');
      const starter = reader.weapon;
      const purchase = game.transact(reader.id, { id: 'saint-carbine', kind: 'weapon', item: 'soldier-1' });
      if (mode === 'raid') assert(purchase.ok);
      else assert.deepEqual(purchase, { ok: false, reason: 'insufficientCoins' });
      assert(
        game.transact(reader.id, { id: 'saint-ballistics', kind: 'skill', item: 'soldier-ballistics-1' }).ok,
      );
      const current = game.offlineCheckpoint();
      assert(current);
      const previous = { ...current, protocolVersion: issued.protocol, contentRevision: issued.revision };
      const restored = Game.restoreOffline(previous);
      assert.deepEqual(restored.offlineCheckpoint(), current);
      assert(restored.start());
      const survivor = restored.players.get('solo')!;
      assert.deepEqual(
        [restored.boss.id, restored.boss.variant, restored.arena.id, survivor.weapon, survivor.skills],
        [bossId, variant, openingArenaId, mode === 'raid' ? 'soldier-1' : starter, ['soldier-ballistics-1']],
      );
      for (const denied of [
        { practiceOnly: false },
        { serverOnly: true },
        { protocolVersion: PROTOCOL },
        { contentRevision: 'forged' },
      ]) {
        assert.throws(() => Game.restoreOffline({ ...previous, ...denied }), /versionMismatch/);
      }
    }
  }
});
