import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';
import { Game,data } from '../src/shared/game.ts';
import { bossThreat,threatCode } from '../src/shared/boss-threat.ts';
import { CONTENT_REVISION,PROTOCOL } from '../src/shared/protocol.ts';
import { catalogBeforeAnatomist, catalogBeforeChainColossus } from './helpers/pre-balance-content.ts';
import issued from './fixtures/chain-colossus-issued112.json';

const hash=(value:unknown)=>createHash('sha256').update(JSON.stringify(value)).digest('hex');

test('only the Colossus signature and counterplay change in the protocol 113 encounter catalog', () => {
  assert.equal(PROTOCOL,133);
  const {level,subtier}=bossThreat('chain-colossus');
  assert.equal(threatCode(level,subtier),issued.grade);
  assert.equal(hash(data),CONTENT_REVISION);
  assert.equal(hash(catalogBeforeChainColossus(data)),issued.revision);
  for(const [id,digest] of Object.entries(issued.allOtherBosses)) {
    assert.equal(hash(catalogBeforeAnatomist(data).bosses.find(row=>row.id===id)),digest,id);
  }
  const boss=data.bosses.find(row=>row.id==='chain-colossus')!;
  assert.equal(boss.timer,210);
  assert.deepEqual(boss.arenaIds,['ossuary-works','bell-foundry','crown-crypt']);
  assert.deepEqual(boss.mechanics,boss.signature.parameters);
  assert.equal(boss.mechanics.openingSeconds,4);
  assert.equal(boss.mechanics.pullSpeedPxPerSecond,45);
});

test('issued local Colossus openings restore their exact selection and exclude forged shared records', () => {
  for(const variant of ['normal','brutal','crazed'] as const) {
    const game=new Game({mode:'raid',difficulty:'normal',seed:413,maxPlayers:1,openingArenaId:'ossuary-works',
      arenaSelection:'fixed',freePlay:{openingBossId:'chain-colossus',variant}});
    game.addPlayer('solo','Trial','soldier');
    const current=game.offlineCheckpoint();
    assert(current);
    const previous={...current,protocolVersion:issued.protocol,contentRevision:issued.revision};
    const restored=Game.restoreOffline(previous);
    assert.deepEqual(restored.offlineCheckpoint(),current);
    assert(restored.start());
    assert.deepEqual([restored.boss.id,restored.boss.variant,restored.arena.id],['chain-colossus',variant,'ossuary-works']);
    for(const changed of [{practiceOnly:false},{serverOnly:true},{protocolVersion:133},{contentRevision:'forged'}]) {
      assert.throws(()=>Game.restoreOffline({...previous,...changed}),/versionMismatch/);
    }
  }
});
