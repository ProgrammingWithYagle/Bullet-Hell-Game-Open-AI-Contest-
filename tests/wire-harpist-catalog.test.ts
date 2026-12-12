import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';
import { bossThreat,threatCode } from '../src/shared/boss-threat.ts';
import { harpRules } from '../src/shared/wire-harpist.ts';
import { harpFloor } from '../src/shared/harp-floor.ts';
import { Game,data } from '../src/shared/game.ts';
import { CONTENT_REVISION,PROTOCOL } from '../src/shared/protocol.ts';
import { catalogBeforeHarp, catalogBeforeCrow } from './helpers/pre-balance-content.ts';
import issued from './fixtures/harp-issued133.json';

const hash=(item:unknown)=>createHash('sha256').update(JSON.stringify(item)).digest('hex');
test('Wire Harpist retains the issued grade, route and all other boss rows',()=>{
  assert.equal(PROTOCOL,138);
  const grade=bossThreat('wire-harpist');
  assert.equal(threatCode(grade.level,grade.subtier),issued.grade);
  assert.equal(hash(data),CONTENT_REVISION);
  assert.equal(hash(catalogBeforeHarp(data)),issued.revision);
  for(const [id,digest] of Object.entries(issued.allOtherBosses))assert.equal(hash(catalogBeforeCrow(data).bosses.find(row=>row.id===id)),digest,id);
  const boss=data.bosses.find(row=>row.id==='wire-harpist')!;
  assert.deepEqual([boss.timer,boss.healthFactor,boss.route,boss.arenaIds.length],[150,.88,'long',6]);
  assert.deepEqual(boss.mechanics,boss.signature.parameters);
  assert.deepEqual(boss.mechanics.sequence,[0,1,2]);
  assert.equal(boss.mechanics.spacingSeconds,harpRules.noteSpacing);
  assert.equal(boss.mechanics.restRadiusPx,harpFloor.restRadius);
});

test('Issued Practice retains Wire Harpist in all forms and rejects forged editions',()=>{
  for(const variant of ['normal','brutal','crazed'] as const){
    const game=new Game({mode:'standard',difficulty:'normal',arenaSelection:'fixed',openingArenaId:'ossuary-works',
      maxPlayers:1,seed:1871,freePlay:{openingBossId:'wire-harpist',variant}});
    game.addPlayer('solo','Rest','soldier');
    const current=game.offlineCheckpoint();assert(current);
    const prior={...current,protocolVersion:issued.protocol,contentRevision:issued.revision};
    const restored=Game.restoreOffline(prior);
    assert.deepEqual(restored.offlineCheckpoint(),current);
    assert(restored.start());
    assert.deepEqual([restored.boss.id,restored.boss.variant,restored.arena.id],['wire-harpist',variant,'ossuary-works']);
    for(const changed of [{practiceOnly:false},{serverOnly:true},{protocolVersion:138},{contentRevision:'forged'}])
      assert.throws(()=>Game.restoreOffline({...prior,...changed}),/versionMismatch/);
  }
});
