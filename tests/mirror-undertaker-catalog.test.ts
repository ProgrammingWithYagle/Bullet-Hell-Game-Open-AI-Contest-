import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';
import { bossThreat,threatCode } from '../src/shared/boss-threat.ts';
import { mirrorRules } from '../src/shared/mirror-undertaker.ts';
import { mirrorFloor } from '../src/shared/mirror-floor.ts';
import { Game,data } from '../src/shared/game.ts';
import { CONTENT_REVISION,HZ,PROTOCOL } from '../src/shared/protocol.ts';
import { catalogBeforeMirror, catalogBeforeChalk } from './helpers/pre-balance-content.ts';
import issued from './fixtures/mirror-issued131.json';

const hash=(item:unknown)=>createHash('sha256').update(JSON.stringify(item)).digest('hex');
test('Mirror Undertaker retains the issued grade, route and all other boss rows',()=>{
  assert.equal(PROTOCOL,135);
  const grade=bossThreat('mirror-undertaker');
  assert.equal(threatCode(grade.level,grade.subtier),issued.grade);
  assert.equal(hash(data),CONTENT_REVISION);
  assert.equal(hash(catalogBeforeMirror(data)),issued.revision);
  for(const [id,digest] of Object.entries(issued.allOtherBosses))assert.equal(hash(catalogBeforeChalk(data).bosses.find(row=>row.id===id)),digest,id);
  const boss=data.bosses.find(row=>row.id==='mirror-undertaker')!;
  assert.deepEqual([boss.timer,boss.healthFactor,boss.route,boss.arenaIds.length],[150,.88,'long',6]);
  assert.deepEqual(boss.mechanics,boss.signature.parameters);
  assert.equal(boss.mechanics.silverMarkHoldSeconds,mirrorRules.watchTicks/HZ);
  assert.equal(boss.mechanics.silverMarkRadiusPx,mirrorFloor.watchRadius);
});

test('Issued Practice data retains Mirror Undertaker in each form and rejects forged editions',()=>{
  for(const variant of ['normal','brutal','crazed'] as const){
    const game=new Game({mode:'standard',difficulty:'normal',arenaSelection:'fixed',openingArenaId:'ossuary-works',
      maxPlayers:1,seed:1753,freePlay:{openingBossId:'mirror-undertaker',variant}});
    game.addPlayer('solo','Silver','soldier');
    const current=game.offlineCheckpoint();assert(current);
    const prior={...current,protocolVersion:issued.protocol,contentRevision:issued.revision};
    const restored=Game.restoreOffline(prior);
    assert.deepEqual(restored.offlineCheckpoint(),current);
    assert(restored.start());
    assert.deepEqual([restored.boss.id,restored.boss.variant,restored.arena.id],['mirror-undertaker',variant,'ossuary-works']);
    for(const changed of [{practiceOnly:false},{serverOnly:true},{protocolVersion:135},{contentRevision:'forged'}])
      assert.throws(()=>Game.restoreOffline({...prior,...changed}),/versionMismatch/);
  }
});
