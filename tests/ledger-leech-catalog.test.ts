import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';
import { bossThreat, threatCode } from '../src/shared/boss-threat.ts';
import { Game, data } from '../src/shared/game.ts';
import { ledgerRules } from '../src/shared/ledger-leech.ts';
import { CONTENT_REVISION, PROTOCOL } from '../src/shared/protocol.ts';
import { catalogBeforeLeech, catalogBeforeProcession } from './helpers/pre-balance-content.ts';
import issued from './fixtures/leech-issued141.json';

const hash = (row: unknown) => createHash('sha256').update(JSON.stringify(row)).digest('hex');
const bossId = 'ledger-leech';

test('Ledger Leech retains its original grade, route, timer, health phases and the rest of the catalog', () => {
  assert.equal(PROTOCOL,146);
  const grade=bossThreat(bossId);
  assert.equal(threatCode(grade.level,grade.subtier),issued.grade);
  assert.equal(hash(data),CONTENT_REVISION);
  assert.equal(hash(catalogBeforeLeech(data)),issued.revision);
  for (const [id,digest] of Object.entries(issued.allOtherBosses)) {
    assert.equal(hash(catalogBeforeProcession(data).bosses.find(row=>row.id===id)),digest,id);
  }
  const boss=data.bosses.find(row=>row.id===bossId)!;
  assert.deepEqual([boss.timer,boss.healthFactor,boss.radius,boss.route,boss.arenaIds.length],[150,.88,58,'long',6]);
  assert.deepEqual(boss.phases.map(row=>row.healthThreshold),[1,.75,.4]);
  assert.deepEqual(boss.mechanics,boss.signature.parameters);
  const expected = {
    sealsMaximum: 2, slowFraction: .2, sealSeconds: ledgerRules.slow, cleansingCircles: 2,
    cleanseRadiusPx: 56, smallestRadiusPx: 14, warningSeconds: ledgerRules.warning, cycleSeconds: 9, phaseReductionSeconds: .36,
    stampWarningSeconds: ledgerRules.stampLead, goldWarningSeconds: ledgerRules.returnLead, rowWarningSeconds: ledgerRules.rowLead, rowIntervalSeconds: ledgerRules.spacing,
    openingSeconds: ledgerRules.opening, shieldMultiplier: ledgerRules.shield, goldMultiplier: ledgerRules.gold, goldDamage: ledgerRules.returnDamage,
    stampDamage: 19, rowDamage: 14, advancedDamageBonus: 3, genericPressure: false, genericProjectileEchoes: false,
  };
  assert.deepEqual(boss.mechanics,expected);

});

test('Issued Ledger Leech Practice keeps its six arenas, three forms, and earned equipment', () => {
  const arenas=data.bosses.find(row=>row.id===bossId)!.arenaIds;
  for(const mode of ['standard','raid','endless'] as const) {
    for(const [index,openingArenaId] of arenas.entries()) {
      const variant=(['normal','brutal','crazed'] as const)[index%3];
      const game=new Game({mode,difficulty:'normal',arenaSelection:'fixed',openingArenaId,
        maxPlayers:1,seed:1447,freePlay:{openingBossId:bossId,variant}});
      const reader=game.addPlayer('solo','Reader','soldier');
      const starter=reader.weapon;
      const purchase=game.transact(reader.id,{id:'ledger-carbine',kind:'weapon',item:'soldier-1'});
      if(mode==='raid') assert(purchase.ok);
      else assert.deepEqual(purchase,{ok:false,reason:'insufficientCoins'});
      assert(game.transact(reader.id,{id:'ledger-ballistics',kind:'skill',item:'soldier-ballistics-1'}).ok);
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
