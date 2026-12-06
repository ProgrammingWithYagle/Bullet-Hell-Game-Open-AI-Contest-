import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';
import { bossThreat,threatCode } from '../src/shared/boss-threat.ts';
import { maskRules } from '../src/shared/porcelain-mourner.ts';
import { Game,data } from '../src/shared/game.ts';
import { CONTENT_REVISION,PROTOCOL } from '../src/shared/protocol.ts';
import { catalogBeforePorcelain, catalogBeforeBoiler } from './helpers/pre-balance-content.ts';
import issued from './fixtures/porcelain-issued129.json';

const hash=(item:unknown)=>createHash('sha256').update(JSON.stringify(item)).digest('hex');
test('Porcelain Mourner retains the issued grade, route and all other boss rows',()=>{
  assert.equal(PROTOCOL,132);
  const grade=bossThreat('porcelain-mourner');
  assert.equal(threatCode(grade.level,grade.subtier),issued.grade);
  assert.equal(hash(data),CONTENT_REVISION);
  assert.equal(hash(catalogBeforePorcelain(data)),issued.revision);
  for(const [id,digest] of Object.entries(issued.allOtherBosses))assert.equal(hash(catalogBeforeBoiler(data).bosses.find(row=>row.id===id)),digest,id);
  const boss=data.bosses.find(row=>row.id==='porcelain-mourner')!;
  assert.deepEqual([boss.timer,boss.healthFactor,boss.route,boss.arenaIds.length],[150,.88,'long',6]);
  assert.deepEqual(boss.mechanics,boss.signature.parameters);
  assert.equal(boss.mechanics.coverHealthHP,maskRules.health);
  assert.equal(boss.mechanics.coveredOpeningSeconds,maskRules.coveredOpening);
});

test('Issued Practice boundaries retain Porcelain Mourner in every form and reject forged editions',()=>{
  for(const variant of ['normal','brutal','crazed'] as const){
    const g=new Game({mode:'standard',difficulty:'normal',arenaSelection:'fixed',openingArenaId:'crown-crypt',
      maxPlayers:1,seed:1637,freePlay:{openingBossId:'porcelain-mourner',variant}});
    g.addPlayer('solo','Mask','soldier');
    const current=g.offlineCheckpoint();assert(current);
    const prior={...current,protocolVersion:issued.protocol,contentRevision:issued.revision};
    const restored=Game.restoreOffline(prior);
    assert.deepEqual(restored.offlineCheckpoint(),current);
    assert(restored.start());
    assert.deepEqual([restored.boss.id,restored.boss.variant,restored.arena.id],['porcelain-mourner',variant,'crown-crypt']);
    for(const changed of [{practiceOnly:false},{serverOnly:true},{protocolVersion:132},{contentRevision:'forged'}])
      assert.throws(()=>Game.restoreOffline({...prior,...changed}),/versionMismatch/);
  }
});
