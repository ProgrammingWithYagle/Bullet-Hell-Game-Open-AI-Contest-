import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';
import { bossThreat,threatCode } from '../src/shared/boss-threat.ts';
import { crowRules } from '../src/shared/crow-shepherd.ts';
import { crowFloor } from '../src/shared/crow-floor.ts';
import { Game,data } from '../src/shared/game.ts';
import { CONTENT_REVISION,PROTOCOL } from '../src/shared/protocol.ts';
import { catalogBeforeCrow, catalogBeforeComet } from './helpers/pre-balance-content.ts';
import issued from './fixtures/crow-issued134.json';

const hash=(item:unknown)=>createHash('sha256').update(JSON.stringify(item)).digest('hex');
test('Crow Shepherd keeps the issued grade, home route, timing and other boss rows',()=>{
  assert.equal(PROTOCOL,138);
  const grade=bossThreat('crow-shepherd');
  assert.equal(threatCode(grade.level,grade.subtier),issued.grade);
  assert.equal(hash(data),CONTENT_REVISION);
  assert.equal(hash(catalogBeforeCrow(data)),issued.revision);
  for(const [id,digest] of Object.entries(issued.allOtherBosses))assert.equal(hash(catalogBeforeComet(data).bosses.find(row=>row.id===id)),digest,id);
  const boss=data.bosses.find(row=>row.id==='crow-shepherd')!;
  assert.deepEqual([boss.timer,boss.healthFactor,boss.route,boss.arenaIds.length],[120,.88,'long',6]);
  assert.deepEqual(boss.mechanics,boss.signature.parameters);
  assert.deepEqual([boss.mechanics.flocks,boss.mechanics.birdsPerFlock],[3,5]);
  assert.equal(boss.mechanics.flockSpacingSeconds,crowRules.spacing);
  assert.equal(boss.mechanics.roostRadiusPx,crowFloor.perchRadius);
});

test('Practice restores the same Crow Shepherd forms, arena and inventory without accepting forged editions',()=>{
  for(const variant of ['normal','brutal','crazed'] as const){
    const game=new Game({mode:'standard',difficulty:'normal',arenaSelection:'fixed',openingArenaId:'ossuary-works',
      maxPlayers:1,seed:2011,freePlay:{openingBossId:'crow-shepherd',variant}});
    game.addPlayer('solo','Flight','soldier');
    const current=game.offlineCheckpoint();assert(current);
    const prior={...current,protocolVersion:issued.protocol,contentRevision:issued.revision};
    const restored=Game.restoreOffline(prior);
    assert.deepEqual(restored.offlineCheckpoint(),current);
    assert(restored.start());
    assert.deepEqual([restored.boss.id,restored.boss.variant,restored.arena.id],['crow-shepherd',variant,'ossuary-works']);
    for(const altered of [{practiceOnly:false},{serverOnly:true},{protocolVersion:138},{contentRevision:'forged'}])
      assert.throws(()=>Game.restoreOffline({...prior,...altered}),/versionMismatch/);
  }
});
