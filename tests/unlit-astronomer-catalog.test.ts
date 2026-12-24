import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';
import { bossThreat, threatCode } from '../src/shared/boss-threat.ts';
import { Game, data } from '../src/shared/game.ts';
import { chartSize } from '../src/shared/astronomer-floor.ts';
import { skyRules } from '../src/shared/unlit-astronomer.ts';
import { CONTENT_REVISION, PROTOCOL } from '../src/shared/protocol.ts';
import { catalogBeforeAstronomer, catalogBeforeLeech } from './helpers/pre-balance-content.ts';
import issued from './fixtures/astronomer-issued140.json';

const hash = (row: unknown) => createHash('sha256').update(JSON.stringify(row)).digest('hex');
const bossId = 'unlit-astronomer';

test('Unlit Astronomer retains its original grade, route, timer, health phases and the rest of the catalog', () => {
  assert.equal(PROTOCOL,146);
  const grade=bossThreat(bossId);
  assert.equal(threatCode(grade.level,grade.subtier),issued.grade);
  assert.equal(hash(data),CONTENT_REVISION);
  assert.equal(hash(catalogBeforeAstronomer(data)),issued.revision);
  for (const [id,digest] of Object.entries(issued.allOtherBosses)) {
    assert.equal(hash(catalogBeforeLeech(data).bosses.find(row=>row.id===id)),digest,id);
  }
  const boss=data.bosses.find(row=>row.id===bossId)!;
  assert.deepEqual([boss.timer,boss.healthFactor,boss.radius,boss.route,boss.arenaIds.length],[180,.88,58,'endless',6]);
  assert.deepEqual(boss.phases.map(row=>row.healthThreshold),[1,.75,.4]);
  assert.deepEqual(boss.mechanics,boss.signature.parameters);
  const expected = {
    hazardOrbits:2,orbitRadiusPx:[180,300],safeOrbitRadiusPx:240,orbitSpeedDegreesPerSecond:chartSize.degrees,
    starRadiusPx:chartSize.star,guideRadiusPx:chartSize.lens,narrowestStarRadiusPx:10,narrowestGuideRadiusPx:17,
    warningSeconds:skyRules.warning,returnWarningSeconds:skyRules.returnWarning,eclipseWarningSeconds:skyRules.eclipseWarning,
    shadowSeconds:skyRules.shadowDuration,observationTicks:skyRules.focus,openingSeconds:skyRules.openingSeconds,
    teamMultiplier:skyRules.single,doubleMultiplier:skyRules.double,starDamage:skyRules.starDamage,
    eclipseDamage:skyRules.eclipseDamage,phaseDamage:skyRules.phaseDamage,pauseSeconds:skyRules.pause,restSeconds:skyRules.rest,
    genericPressure:false,genericProjectileEchoes:false,
  };
  assert.deepEqual(boss.mechanics,expected);

});

test('Issued Unlit Astronomer Practice keeps its six arenas, three forms, and earned equipment', () => {
  const arenas=data.bosses.find(row=>row.id===bossId)!.arenaIds;
  for(const mode of ['standard','raid','endless'] as const) {
    for(const [index,openingArenaId] of arenas.entries()) {
      const variant=(['normal','brutal','crazed'] as const)[index%3];
      const game=new Game({mode,difficulty:'normal',arenaSelection:'fixed',openingArenaId,
        maxPlayers:1,seed:1447,freePlay:{openingBossId:bossId,variant}});
      const reader=game.addPlayer('solo','Reader','soldier');
      const starter=reader.weapon;
      const purchase=game.transact(reader.id,{id:'chart-carbine',kind:'weapon',item:'soldier-1'});
      if(mode==='raid') assert(purchase.ok);
      else assert.deepEqual(purchase,{ok:false,reason:'insufficientCoins'});
      assert(game.transact(reader.id,{id:'chart-ballistics',kind:'skill',item:'soldier-ballistics-1'}).ok);
      const current=game.offlineCheckpoint();
      assert(current);
      const previous={...current,protocolVersion:issued.protocol,contentRevision:issued.revision};
      const restored=Game.restoreOffline(previous);
      assert.deepEqual(restored.offlineCheckpoint(),current);
      assert(restored.start());
      const survivor=restored.players.get('solo')!;
      assert.deepEqual([restored.boss.id,restored.boss.variant,restored.arena.id,survivor.weapon,survivor.skills],
        [bossId,variant,openingArenaId,mode==='raid'?'soldier-1':starter,['soldier-ballistics-1']]);
      for(const denied of [{practiceOnly:false},{serverOnly:true},{protocolVersion:PROTOCOL},{contentRevision:'forged'}]) {
        assert.throws(()=>Game.restoreOffline({...previous,...denied}),/versionMismatch/);
      }
    }
  }
});
