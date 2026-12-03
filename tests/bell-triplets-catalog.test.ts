import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';
import { tripletGuide, tripletHint } from '../src/client/bell-triplets-text.ts';
import { Game, data } from '../src/shared/game.ts';
import { bossThreat, threatCode } from '../src/shared/boss-threat.ts';
import { CONTENT_REVISION, PROTOCOL } from '../src/shared/protocol.ts';
import { catalogBeforeBellTriplets, catalogBeforeHourglassWidow } from './helpers/pre-balance-content.ts';
import binding from './fixtures/bell-triplets-issued110.json';

const digest = (value: unknown) => createHash('sha256').update(JSON.stringify(value)).digest('hex');

test('only the issued Bell Triplets signature changes in the catalog', () => {
  assert.equal(PROTOCOL,121);
  assert.equal(digest(data),CONTENT_REVISION);
  const {level,subtier}=bossThreat('bell-triplets');
  assert.equal(threatCode(level,subtier),binding.grade);
  const restored = catalogBeforeBellTriplets(data);
  assert.equal(digest(restored),binding.revision);
  for (const [id,sha] of Object.entries(binding.allOtherBosses)) {
    assert.equal(digest(catalogBeforeHourglassWidow(data).bosses.find(boss=>boss.id===id)),sha,id);
  }
  const encounter=data.bosses.find(boss=>boss.id==='bell-triplets')!;
  assert.equal(encounter.timer,210);
  assert.equal(encounter.healthFactor,.88);
  assert.deepEqual(encounter.arenaIds,['ossuary-works','bell-foundry','crown-crypt']);
  assert.deepEqual(encounter.signature.parameters,encounter.mechanics);
});

test('all fifteen Bell Triplets guides have distinct phase instructions and explicit advanced replies', () => {
  const guides=new Set<string>();
  for (const {id} of data.locales) {
    const help=tripletGuide(id);
    assert(help.length>25,id);
    assert(!guides.has(help),id);
    guides.add(help);
    const guidance=[tripletHint(0,'normal',id),tripletHint(1,'normal',id),tripletHint(2,'normal',id),
      tripletHint(3,'brutal',id),tripletHint(0,'crazed',id),tripletHint(3,'crazed',id)];
    assert(guidance.every(line=>line.length>20),id);
    assert.equal(new Set(guidance).size,6,id);
  }
  assert.equal(guides.size,15);
  assert.match(tripletGuide('en'),/highlighted keeper.*marked gap/);
  assert.match(tripletHint(1,'crazed','en'),/purple warnings/);
  assert.match(tripletHint(3,'crazed','en'),/third ring.*purple/);
});

test('the old local Bell Triplets practice boundary keeps its exact selection without online promotion', () => {
  for (const variant of ['normal','brutal','crazed'] as const) {
    const original=new Game({mode:'raid',difficulty:'normal',seed:65,maxPlayers:1,arenaSelection:'fixed',
      openingArenaId:'crown-crypt',freePlay:{openingBossId:'bell-triplets',variant}});
    original.addPlayer('solo','First bell','soldier');
    const current=original.offlineCheckpoint();
    assert(current);
    const archived={...current,protocolVersion:binding.protocol,contentRevision:binding.revision};
    const restored=Game.restoreOffline(archived);
    assert.deepEqual(restored.offlineCheckpoint(),current);
    assert(restored.start());
    assert.equal(restored.boss.id,'bell-triplets');
    assert.equal(restored.boss.variant,variant);
    assert.equal(restored.arena.id,'crown-crypt');
    for (const changed of [{practiceOnly:false},{serverOnly:true},{protocolVersion:121},{contentRevision:'different'}]) {
      assert.throws(()=>Game.restoreOffline({...archived,...changed}),/versionMismatch/);
    }
  }
});
