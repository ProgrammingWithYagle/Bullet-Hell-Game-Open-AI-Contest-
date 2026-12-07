import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';
import { bossThreat,threatCode } from '../src/shared/boss-threat.ts';
import { chalkRules } from '../src/shared/chalk-magistrate.ts';
import { chalkFloor } from '../src/shared/chalk-floor.ts';
import { Game,data } from '../src/shared/game.ts';
import { CONTENT_REVISION,PROTOCOL } from '../src/shared/protocol.ts';
import { catalogBeforeChalk, catalogBeforeHarp } from './helpers/pre-balance-content.ts';
import issued from './fixtures/chalk-issued132.json';

const hash=(item:unknown)=>createHash('sha256').update(JSON.stringify(item)).digest('hex');
test('Chalk Magistrate retains the issued grade, route and all other boss rows',()=>{
  assert.equal(PROTOCOL,136);
  const grade=bossThreat('chalk-magistrate');
  assert.equal(threatCode(grade.level,grade.subtier),issued.grade);
  assert.equal(hash(data),CONTENT_REVISION);
  assert.equal(hash(catalogBeforeChalk(data)),issued.revision);
  for(const [id,digest] of Object.entries(issued.allOtherBosses))assert.equal(hash(catalogBeforeHarp(data).bosses.find(row=>row.id===id)),digest,id);
  const boss=data.bosses.find(row=>row.id==='chalk-magistrate')!;
  assert.deepEqual([boss.timer,boss.healthFactor,boss.route,boss.arenaIds.length],[150,.88,'long',6]);
  assert.deepEqual(boss.mechanics,boss.signature.parameters);
  assert.equal(boss.mechanics.appealHoldSeconds,chalkRules.appeal);
  assert.equal(boss.mechanics.appealRadiusPx,chalkFloor.appealRadius);
});

test('Issued Practice retains Chalk Magistrate in all forms and rejects forged editions',()=>{
  for(const variant of ['normal','brutal','crazed'] as const){
    const game=new Game({mode:'standard',difficulty:'normal',arenaSelection:'fixed',openingArenaId:'ossuary-works',
      maxPlayers:1,seed:1801,freePlay:{openingBossId:'chalk-magistrate',variant}});
    game.addPlayer('solo','Inscription','soldier');
    const current=game.offlineCheckpoint();assert(current);
    const prior={...current,protocolVersion:issued.protocol,contentRevision:issued.revision};
    const restored=Game.restoreOffline(prior);
    assert.deepEqual(restored.offlineCheckpoint(),current);
    assert(restored.start());
    assert.deepEqual([restored.boss.id,restored.boss.variant,restored.arena.id],['chalk-magistrate',variant,'ossuary-works']);
    for(const changed of [{practiceOnly:false},{serverOnly:true},{protocolVersion:136},{contentRevision:'forged'}])
      assert.throws(()=>Game.restoreOffline({...prior,...changed}),/versionMismatch/);
  }
});
