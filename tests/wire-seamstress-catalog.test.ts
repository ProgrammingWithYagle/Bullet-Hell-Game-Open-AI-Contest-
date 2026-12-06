import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';
import { bossThreat, threatCode } from '../src/shared/boss-threat.ts';
import { seamFloor } from '../src/shared/seam-floor.ts';
import { seamRules } from '../src/shared/wire-seamstress.ts';
import { Game, data } from '../src/shared/game.ts';
import { CONTENT_REVISION, PROTOCOL } from '../src/shared/protocol.ts';
import { catalogBeforeSeamstress, catalogBeforeDigger } from './helpers/pre-balance-content.ts';
import issued from './fixtures/seamstress-issued123.json';

const hash=(item:unknown)=>createHash('sha256').update(JSON.stringify(item)).digest('hex');
test('Wire Seamstress preserves the issued grade, route and all other bosses',()=>{
  assert.equal(PROTOCOL,131);
  const grade=bossThreat('wire-seamstress');
  assert.equal(threatCode(grade.level,grade.subtier),issued.grade);
  assert.equal(hash(data),CONTENT_REVISION);
  assert.equal(hash(catalogBeforeSeamstress(data)),issued.revision);
  for(const [id,digest] of Object.entries(issued.allOtherBosses))assert.equal(hash(catalogBeforeDigger(data).bosses.find(row=>row.id===id)),digest,id);
  const boss=data.bosses.find(row=>row.id==='wire-seamstress')!;
  assert.deepEqual([boss.timer,boss.healthFactor,boss.route,boss.arenaIds.length],[150,.88,'long',6]);
  assert.deepEqual(boss.mechanics,boss.signature.parameters);
  assert.deepEqual(boss.mechanics.gapWidthsPx,seamFloor.gaps);
  assert.equal(boss.mechanics.needleDelaySeconds,seamRules.needleDelay);
  assert.equal(boss.mechanics.openingSeconds,seamRules.rest);
});

test('Issued Practice boundaries retain Wire Seamstress selections in all forms and reject forged editions',()=>{
  for(const variant of ['normal','brutal','crazed'] as const){
    const game=new Game({mode:'standard',difficulty:'normal',arenaSelection:'fixed',openingArenaId:'crown-crypt',
      maxPlayers:1,seed:1373,freePlay:{openingBossId:'wire-seamstress',variant}});
    game.addPlayer('solo','Hem','soldier');
    const current=game.offlineCheckpoint();
    assert(current);
    const prior={...current,protocolVersion:issued.protocol,contentRevision:issued.revision};
    const restored=Game.restoreOffline(prior);
    assert.deepEqual(restored.offlineCheckpoint(),current);
    assert(restored.start());
    assert.deepEqual([restored.boss.id,restored.boss.variant,restored.arena.id],['wire-seamstress',variant,'crown-crypt']);
    for(const changed of [{practiceOnly:false},{serverOnly:true},{protocolVersion:131},{contentRevision:'forged'}])
      assert.throws(()=>Game.restoreOffline({...prior,...changed}),/versionMismatch/);
  }
});
