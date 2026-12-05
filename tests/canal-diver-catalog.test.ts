import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';
import { bossThreat, threatCode } from '../src/shared/boss-threat.ts';
import { canalRules } from '../src/shared/canal-diver.ts';
import { canalFloor } from '../src/shared/canal-floor.ts';
import { Game, data } from '../src/shared/game.ts';
import { CONTENT_REVISION, PROTOCOL } from '../src/shared/protocol.ts';
import { catalogBeforeDiver, catalogBeforeClock } from './helpers/pre-balance-content.ts';
import issued from './fixtures/diver-issued121.json';

const hash=(value:unknown)=>createHash('sha256').update(JSON.stringify(value)).digest('hex');
test('Canal Diver preserves its grade, route, timer and every other encounter identity',()=>{
  assert.equal(PROTOCOL,128);
  const grade=bossThreat('canal-diver');
  assert.equal(threatCode(grade.level,grade.subtier),issued.grade);
  assert.equal(hash(data),CONTENT_REVISION);
  assert.equal(hash(catalogBeforeDiver(data)),issued.revision);
  for(const [id,digest] of Object.entries(issued.allOtherBosses)) assert.equal(hash(catalogBeforeClock(data).bosses.find(row=>row.id===id)),digest,id);
  const boss=data.bosses.find(row=>row.id==='canal-diver')!;
  assert.equal(boss.timer,120);
  assert.equal(boss.healthFactor,.704);
  assert.equal(boss.route,'long');
  assert.equal(boss.arenaIds.length,6);
  assert.deepEqual(boss.mechanics,boss.signature.parameters);
  assert.equal(boss.mechanics.puddleRadiusPx,canalFloor.surfaceRadii[0]);
  assert.equal(boss.mechanics.floatHealth,canalRules.floatHealth);
  assert.equal(boss.mechanics.cutRecoverySeconds,canalRules.severedRecovery);
});

test('Issued Practice boundaries retain Canal Diver selections in all forms and exclude forged editions',()=>{
  for(const variant of ['normal','brutal','crazed'] as const){
    const game=new Game({mode:'standard',difficulty:'normal',arenaSelection:'fixed',openingArenaId:'crown-crypt',
      maxPlayers:1,seed:1213,freePlay:{openingBossId:'canal-diver',variant}});
    game.addPlayer('solo','Bank','soldier');
    const current=game.offlineCheckpoint();
    assert(current);
    const prior={...current,protocolVersion:issued.protocol,contentRevision:issued.revision};
    const restored=Game.restoreOffline(prior);
    assert.deepEqual(restored.offlineCheckpoint(),current);
    assert(restored.start());
    assert.deepEqual([restored.boss.id,restored.boss.variant,restored.arena.id],['canal-diver',variant,'crown-crypt']);
    for(const changed of [{practiceOnly:false},{serverOnly:true},{protocolVersion:128},{contentRevision:'forged'}])
      assert.throws(()=>Game.restoreOffline({...prior,...changed}),/versionMismatch/);
  }
});
