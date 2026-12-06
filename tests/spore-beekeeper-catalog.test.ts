import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';
import { bossThreat, threatCode } from '../src/shared/boss-threat.ts';
import { hiveRules } from '../src/shared/spore-beekeeper.ts';
import { Game, data } from '../src/shared/game.ts';
import { CONTENT_REVISION, PROTOCOL } from '../src/shared/protocol.ts';
import { catalogBeforeHive, catalogBeforeCustodian } from './helpers/pre-balance-content.ts';
import issued from './fixtures/hive-issued126.json';

const hash=(item:unknown)=>createHash('sha256').update(JSON.stringify(item)).digest('hex');
test('Spore Beekeeper preserves its issued grade, route and all other boss rows',()=>{
  assert.equal(PROTOCOL,131);
  const grade=bossThreat('spore-beekeeper');
  assert.equal(threatCode(grade.level,grade.subtier),issued.grade);
  assert.equal(hash(data),CONTENT_REVISION);
  assert.equal(hash(catalogBeforeHive(data)),issued.revision);
  for(const [id,digest] of Object.entries(issued.allOtherBosses))assert.equal(hash(catalogBeforeCustodian(data).bosses.find(row=>row.id===id)),digest,id);
  const boss=data.bosses.find(row=>row.id==='spore-beekeeper')!;
  assert.deepEqual([boss.timer,boss.healthFactor,boss.route,boss.arenaIds.length],[150,.88,'long',6]);
  assert.deepEqual(boss.mechanics,boss.signature.parameters);
  assert.equal(boss.mechanics.advancedDroneHealthHP,hiveRules.advancedHealth);
  assert.equal(boss.mechanics.openingSeconds,hiveRules.rest);
});

test('Issued Practice boundaries retain all Spore Beekeeper forms and reject forged editions',()=>{
  for(const variant of ['normal','brutal','crazed'] as const){
    const game=new Game({mode:'standard',difficulty:'normal',arenaSelection:'fixed',openingArenaId:'crown-crypt',
      maxPlayers:1,seed:1493,freePlay:{openingBossId:'spore-beekeeper',variant}});
    game.addPlayer('solo','Hive','soldier');
    const current=game.offlineCheckpoint();
    assert(current);
    const prior={...current,protocolVersion:issued.protocol,contentRevision:issued.revision};
    const restored=Game.restoreOffline(prior);
    assert.deepEqual(restored.offlineCheckpoint(),current);
    assert(restored.start());
    assert.deepEqual([restored.boss.id,restored.boss.variant,restored.arena.id],['spore-beekeeper',variant,'crown-crypt']);
    for(const changed of [{practiceOnly:false},{serverOnly:true},{protocolVersion:131},{contentRevision:'forged'}])
      assert.throws(()=>Game.restoreOffline({...prior,...changed}),/versionMismatch/);
  }
});
