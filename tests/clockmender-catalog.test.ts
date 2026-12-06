import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';
import { bossThreat, threatCode } from '../src/shared/boss-threat.ts';
import { clockFloor } from '../src/shared/clock-floor.ts';
import { clockRules } from '../src/shared/clockmender.ts';
import { Game, data } from '../src/shared/game.ts';
import { CONTENT_REVISION, PROTOCOL } from '../src/shared/protocol.ts';
import { catalogBeforeClock, catalogBeforeSeamstress } from './helpers/pre-balance-content.ts';
import issued from './fixtures/clock-issued122.json';

const hash=(item:unknown)=>createHash('sha256').update(JSON.stringify(item)).digest('hex');
test('Clockmender preserves its grade, long route and all other encounter identities',()=>{
  assert.equal(PROTOCOL,132);
  const grade=bossThreat('clockmender');
  assert.equal(threatCode(grade.level,grade.subtier),issued.grade);
  assert.equal(hash(data),CONTENT_REVISION);
  assert.equal(hash(catalogBeforeClock(data)),issued.revision);
  for(const [id,digest] of Object.entries(issued.allOtherBosses))assert.equal(hash(catalogBeforeSeamstress(data).bosses.find(row=>row.id===id)),digest,id);
  const boss=data.bosses.find(row=>row.id==='clockmender')!;
  assert.equal(boss.timer,150);
  assert.equal(boss.healthFactor,.88);
  assert.equal(boss.route,'long');
  assert.equal(boss.arenaIds.length,6);
  assert.deepEqual(boss.mechanics,boss.signature.parameters);
  assert.equal(boss.mechanics.stationarySeconds,clockRules.stillSeconds);
  assert.equal(boss.mechanics.gateHalfAngle,clockFloor.gateHalfAngle);
  assert.equal(boss.mechanics.openingSeconds,clockRules.openingSeconds);
});

test('Issued Practice boundaries retain Clockmender selections in every form and reject forged editions',()=>{
  for(const variant of ['normal','brutal','crazed'] as const){
    const game=new Game({mode:'standard',difficulty:'normal',arenaSelection:'fixed',openingArenaId:'crown-crypt',
      maxPlayers:1,seed:1291,freePlay:{openingBossId:'clockmender',variant}});
    game.addPlayer('solo','Minute','soldier');
    const current=game.offlineCheckpoint();
    assert(current);
    const prior={...current,protocolVersion:issued.protocol,contentRevision:issued.revision};
    const restored=Game.restoreOffline(prior);
    assert.deepEqual(restored.offlineCheckpoint(),current);
    assert(restored.start());
    assert.deepEqual([restored.boss.id,restored.boss.variant,restored.arena.id],['clockmender',variant,'crown-crypt']);
    for(const changed of [{practiceOnly:false},{serverOnly:true},{protocolVersion:132},{contentRevision:'forged'}])
      assert.throws(()=>Game.restoreOffline({...prior,...changed}),/versionMismatch/);
  }
});
