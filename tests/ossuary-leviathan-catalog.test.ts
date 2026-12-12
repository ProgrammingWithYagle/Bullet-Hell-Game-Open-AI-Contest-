import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';
import { bossThreat, threatCode } from '../src/shared/boss-threat.ts';
import { Game, data } from '../src/shared/game.ts';
import { ribRadius, spineRadius } from '../src/shared/leviathan-floor.ts';
import { leviathanRules } from '../src/shared/ossuary-leviathan.ts';
import { CONTENT_REVISION, PROTOCOL } from '../src/shared/protocol.ts';
import { catalogBeforeLeviathan, catalogBeforeTaxer } from './helpers/pre-balance-content.ts';
import issued from './fixtures/leviathan-issued136.json';

const hash = (value: unknown) => createHash('sha256').update(JSON.stringify(value)).digest('hex');

test('Leviathan preserves the issued grade, route, timer and every other boss entry', () => {
  assert.equal(PROTOCOL,138);
  const grade=bossThreat('ossuary-leviathan');
  assert.equal(threatCode(grade.level,grade.subtier),issued.grade);
  assert.equal(hash(data),CONTENT_REVISION);
  assert.equal(hash(catalogBeforeLeviathan(data)),issued.revision);
  for(const [id,digest] of Object.entries(issued.allOtherBosses))assert.equal(hash(catalogBeforeTaxer(data).bosses.find(boss=>boss.id===id)),digest,id);
  const boss=data.bosses.find(row=>row.id==='ossuary-leviathan')!;
  assert.deepEqual([boss.timer,boss.healthFactor,boss.route,boss.arenaIds],
    [210,.704,'raid',['ossuary-works','bell-foundry','crown-crypt']]);
  assert.deepEqual(boss.phases.map(row=>row.healthThreshold),[1,.75,.4]);
  assert.deepEqual(boss.mechanics,boss.signature.parameters);
  assert.equal(boss.mechanics.ribsToOpenCasket,2);
  assert.equal(boss.mechanics.weakPointRadiusPx,ribRadius);
  assert.equal(boss.mechanics.spineRadiusPx,spineRadius);
  assert.equal(boss.mechanics.weakPointDamageMultiplier,leviathanRules.weakTransfer);
  assert.equal(boss.mechanics.bodyDamageMultiplier,leviathanRules.platedMultiplier);
  assert.equal(boss.mechanics.casketDamageMultiplier,leviathanRules.openingMultiplier);
  assert.equal(boss.mechanics.advancedCasketDamageMultiplier,leviathanRules.advancedOpeningMultiplier);
  assert.equal(boss.mechanics.casketOpeningSeconds,leviathanRules.openingSeconds);
});

test('Issued Practice preserves the selected Leviathan, arena, form, class and pre-fight inventory', () => {
  for(const variant of ['normal','brutal','crazed'] as const){
    const g=new Game({mode:'raid',difficulty:variant==='crazed'?'hellish':'normal',arenaSelection:'fixed',openingArenaId:'ossuary-works',
      maxPlayers:1,seed:2251,freePlay:{openingBossId:'ossuary-leviathan',variant}});
    const p=g.addPlayer('solo','Rib Reader','soldier');
    assert(g.transact(p.id,{kind:'weapon',item:'soldier-1',id:'leviathan-carbine'}).ok);
    const current=g.offlineCheckpoint();
    assert(current);
    const previous={...current,protocolVersion:issued.protocol,contentRevision:issued.revision};
    const restored=Game.restoreOffline(previous);
    assert.deepEqual(restored.offlineCheckpoint(),current);
    assert(restored.start());
    assert.deepEqual([restored.boss.id,restored.boss.variant,restored.arena.id,restored.players.get('solo')?.weapon],
      ['ossuary-leviathan',variant,'ossuary-works','soldier-1']);
    for(const change of [{practiceOnly:false},{serverOnly:true},{protocolVersion:PROTOCOL},{contentRevision:'forged'}])
      assert.throws(()=>Game.restoreOffline({...previous,...change}),/versionMismatch/);
  }
});
