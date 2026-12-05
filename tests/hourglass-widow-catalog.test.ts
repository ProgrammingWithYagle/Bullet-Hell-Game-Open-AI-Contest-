import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';
import { hourglassGuide, hourglassHint } from '../src/client/hourglass-widow-text.ts';
import { Game, data } from '../src/shared/game.ts';
import { bossThreat, threatCode } from '../src/shared/boss-threat.ts';
import { hourglassRules } from '../src/shared/hourglass-widow.ts';
import { CONTENT_REVISION, PROTOCOL } from '../src/shared/protocol.ts';
import { catalogBeforeChainColossus, catalogBeforeHourglassWidow } from './helpers/pre-balance-content.ts';
import issued from './fixtures/hourglass-widow-issued111.json';

const hash=(value:unknown)=>createHash('sha256').update(JSON.stringify(value)).digest('hex');

test('the Hourglass Widow pass keeps the exact grades, stages and other bosses from protocol 111', () => {
  assert.equal(PROTOCOL,129);
  assert.equal(hash(data),CONTENT_REVISION);
  const {level,subtier}=bossThreat('hourglass-widow');
  assert.equal(threatCode(level,subtier),issued.grade);
  assert.equal(hash(catalogBeforeHourglassWidow(data)),issued.revision);
  for(const [id,digest] of Object.entries(issued.allOtherBosses)) {
    assert.equal(hash(catalogBeforeChainColossus(data).bosses.find(boss=>boss.id===id)),digest,id);
  }
  const boss=data.bosses.find(row=>row.id==='hourglass-widow')!;
  assert.equal(boss.timer,150);
  assert.equal(boss.healthFactor,.88);
  assert.deepEqual(boss.mechanics,boss.signature.parameters);
  assert.equal(boss.mechanics.recoverySeconds,hourglassRules.recoverySeconds);
  assert.equal(boss.mechanics.advancedRecoveryDamageMultiplier,hourglassRules.advancedRecoveryMultiplier);
});

test('every issued language explains the replay, advanced fan and marked recovery', () => {
  for(const {id} of data.locales) {
    assert.equal(new Set([hourglassHint(0,'normal',id),hourglassHint(1,'normal',id),
      hourglassHint(2,'brutal',id),hourglassHint(1,'crazed',id,true)]).size,4,id);
    assert(hourglassGuide(id,'crazed').length>hourglassGuide(id).length,id);
  }
  assert.match(hourglassGuide('en','brutal'),/solid fan.*dashed fan.*dotted fan.*double chevron/);
});

test('issued local Widow selections still restore without accepting forged or server saves', () => {
  for(const variant of ['normal','brutal','crazed'] as const) {
    const game=new Game({mode:'endless',difficulty:'normal',maxPlayers:1,seed:213,openingArenaId:'crown-crypt',
      arenaSelection:'fixed',freePlay:{openingBossId:'hourglass-widow',variant}});
    game.addPlayer('solo','Widow trial','tank');
    const current=game.offlineCheckpoint();
    assert(current);
    const previous={...current,protocolVersion:issued.protocol,contentRevision:issued.revision};
    const restored=Game.restoreOffline(previous);
    assert.deepEqual(restored.offlineCheckpoint(),current);
    assert(restored.start());
    assert.deepEqual([restored.boss.id,restored.boss.variant,restored.arena.id],['hourglass-widow',variant,'crown-crypt']);
    for(const changed of [{practiceOnly:false},{serverOnly:true},{protocolVersion:129},{contentRevision:'forged'}]) {
      assert.throws(()=>Game.restoreOffline({...previous,...changed}),/versionMismatch/);
    }
  }
});
