import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';
import { bossThreat, threatCode } from '../src/shared/boss-threat.ts';
import { inkFloor } from '../src/shared/ink-floor.ts';
import { inkRules } from '../src/shared/ink-notary.ts';
import { Game, data } from '../src/shared/game.ts';
import { CONTENT_REVISION, PROTOCOL } from '../src/shared/protocol.ts';
import { catalogBeforeNotary, catalogBeforeHive } from './helpers/pre-balance-content.ts';
import issued from './fixtures/notary-issued125.json';

const hash=(item:unknown)=>createHash('sha256').update(JSON.stringify(item)).digest('hex');
test('Ink Notary preserves the issued grade, route and all other boss rows',()=>{
  assert.equal(PROTOCOL,138);
  const grade=bossThreat('ink-notary');
  assert.equal(threatCode(grade.level,grade.subtier),issued.grade);
  assert.equal(hash(data),CONTENT_REVISION);
  assert.equal(hash(catalogBeforeNotary(data)),issued.revision);
  for(const [id,digest] of Object.entries(issued.allOtherBosses))assert.equal(hash(catalogBeforeHive(data).bosses.find(row=>row.id===id)),digest,id);
  const boss=data.bosses.find(row=>row.id==='ink-notary')!;
  assert.deepEqual([boss.timer,boss.healthFactor,boss.route,boss.arenaIds.length],[120,.88,'long',6]);
  assert.deepEqual(boss.mechanics,boss.signature.parameters);
  assert.equal(boss.mechanics.strokeWidthPx,inkFloor.strokeWidth);
  assert.equal(boss.mechanics.sealHoldSeconds,inkRules.hold);
});

test('Issued Practice boundaries retain all Ink Notary forms and reject forged editions',()=>{
  for(const variant of ['normal','brutal','crazed'] as const){
    const game=new Game({mode:'standard',difficulty:'normal',arenaSelection:'fixed',openingArenaId:'crown-crypt',
      maxPlayers:1,seed:1471,freePlay:{openingBossId:'ink-notary',variant}});
    game.addPlayer('solo','Pen','soldier');
    const current=game.offlineCheckpoint();
    assert(current);
    const prior={...current,protocolVersion:issued.protocol,contentRevision:issued.revision};
    const restored=Game.restoreOffline(prior);
    assert.deepEqual(restored.offlineCheckpoint(),current);
    assert(restored.start());
    assert.deepEqual([restored.boss.id,restored.boss.variant,restored.arena.id],['ink-notary',variant,'crown-crypt']);
    for(const changed of [{practiceOnly:false},{serverOnly:true},{protocolVersion:138},{contentRevision:'forged'}])
      assert.throws(()=>Game.restoreOffline({...prior,...changed}),/versionMismatch/);
  }
});
