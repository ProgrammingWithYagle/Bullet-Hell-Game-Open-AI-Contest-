import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';
import { bossThreat, threatCode } from '../src/shared/boss-threat.ts';
import { Game, data } from '../src/shared/game.ts';
import { paperRules as r } from '../src/shared/uncounted.ts';
import { pageWidth, pageFloor } from '../src/shared/uncounted-floor.ts';
import { seam } from '../src/shared/paper-cutout.ts';
import { CONTENT_REVISION, HZ, PROTOCOL } from '../src/shared/protocol.ts';
import { catalogBeforeUncounted } from './helpers/pre-balance-content.ts';
import issued from './fixtures/uncounted-issued151.json';

const hash = (row: unknown) => createHash('sha256').update(JSON.stringify(row)).digest('hex');
const bossId = 'uncounted';

test('The Uncounted retains its original grade, route, timer, health phases and the rest of the catalog', () => {
  assert.equal(PROTOCOL, 153);
  const grade = bossThreat(bossId);
  assert.equal(threatCode(grade.level, grade.subtier), issued.grade);
  assert.equal(hash(data), CONTENT_REVISION);
  assert.equal(hash(catalogBeforeUncounted(data)), issued.revision);
  for (const [id, digest] of Object.entries(issued.allOtherBosses)) {
    assert.equal(hash(data.bosses.find((row) => row.id === id)), digest, id);
  }
  const boss = data.bosses.find((row) => row.id === bossId)!;
  assert.deepEqual(
    [boss.timer, boss.healthFactor, boss.radius, boss.route, boss.arenaIds.length],
    [210, 1.2, 58, 'secret', 1],
  );
  assert.deepEqual(
    boss.phases.map((row) => row.healthThreshold),
    [1, 0.75, 0.4],
  );
  assert.equal(boss.finale, false);
  assert.equal(boss.secret, true);
  assert.deepEqual(boss.mechanics, boss.signature.parameters);
  const expected = {
    ledgerEchoInterval: r.cycle / HZ,
    echoMaximum: 4,
    finalRingGapDegrees: Math.round((r.gap * 180) / Math.PI),
    firstPrintTicks: r.first,
    spacingTicks: 6,
    stampRadiusPx: r.stamp,
    landingTicks: r.arrive,
    copyTicks: r.copy,
    copySpacingTicks: 5,
    handCount: 4,
    acrossTicks: r.across,
    downTicks: r.down,
    handWidthPx: r.hand,
    bellTicks: r.bell,
    latePressTicks: r.repeat,
    returnTicks: r.reverse,
    expiryTicks: r.end,
    waveReachPx: r.reach,
    figureSpacingPx: pageWidth,
    clearancePx: pageFloor,
    autoClosePx: 22,
    releasePx: seam,
    maximumPoints: 64,
    rescuedFraction: r.rescue,
    normalFigures: [1, 2, 2],
    brutalFigures: [2, 2, 2, 2],
    crazedCopies: [false, true, true, true],
    stampDamage: 16,
    handDamage: 19,
    waveDamage: 16,
    pressDamage: 18,
    recoveryMultiplier: r.recovery,
    singleMultiplier: r.cut,
    pairMultiplier: r.pair,
    genericPressure: false,
    genericProjectileEchoes: false,
  };
  assert.deepEqual(boss.mechanics, expected);
});

test('The Uncounted keeps existing test selections and purchased equipment under the preceding Practice key', () => {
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
        seed: 5151,
        openingBossId: bossId,
        freePlay: { variant },
      });
      const reader = game.addPlayer('solo', 'Reader', 'soldier');
      const starter = reader.weapon;
      const purchase = game.transact(reader.id, { id: 'page-carbine', kind: 'weapon', item: 'soldier-1' });
      if (mode === 'raid') assert(purchase.ok);
      else assert.deepEqual(purchase, { ok: false, reason: 'insufficientCoins' });
      assert(
        game.transact(reader.id, { id: 'page-ballistics', kind: 'skill', item: 'soldier-ballistics-1' }).ok,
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
