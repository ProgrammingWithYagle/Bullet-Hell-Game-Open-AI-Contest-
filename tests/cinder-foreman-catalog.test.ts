import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';
import { bossThreat, threatCode } from '../src/shared/boss-threat.ts';
import { foremanRules } from '../src/shared/cinder-foreman.ts';
import { foremanFloor } from '../src/shared/foreman-floor.ts';
import { Game, data } from '../src/shared/game.ts';
import { CONTENT_REVISION, PROTOCOL } from '../src/shared/protocol.ts';
import { catalogBeforeForeman, catalogBeforeDiver } from './helpers/pre-balance-content.ts';
import issued from './fixtures/foreman-issued120.json';

const hash = (item:unknown) => createHash('sha256').update(JSON.stringify(item)).digest('hex');

test('Cinder Foreman keeps its fixed grade, long route and all other encounter identities', () => {
  assert.equal(PROTOCOL,125);
  const grade=bossThreat('cinder-foreman');
  assert.equal(threatCode(grade.level,grade.subtier),issued.grade);
  assert.equal(hash(data),CONTENT_REVISION);
  assert.equal(hash(catalogBeforeForeman(data)),issued.revision);
  for(const [id,digest] of Object.entries(issued.allOtherBosses)) assert.equal(hash(catalogBeforeDiver(data).bosses.find(row=>row.id===id)),digest,id);
  const boss=data.bosses.find(row=>row.id==='cinder-foreman')!;
  assert.equal(boss.timer,150);
  assert.equal(boss.route,'long');
  assert.equal(boss.healthFactor,.88);
  assert.equal(boss.arenaIds.length,6);
  assert.deepEqual(boss.mechanics,boss.signature.parameters);
  assert.equal(boss.mechanics.coolHoldSeconds,foremanRules.hold);
  assert.equal(boss.mechanics.openingSeconds,foremanRules.opening);
  assert.equal(boss.mechanics.ventRadiusPx,foremanFloor.ventRadii[0]);
});

test('Issued Practice boundaries retain Cinder Foreman selections in all forms and reject forged records', () => {
  for(const variant of ['normal','brutal','crazed'] as const) {
    const game=new Game({ mode:'standard', difficulty:'normal', arenaSelection:'fixed', openingArenaId:'crown-crypt',
      maxPlayers:1, seed:1123, freePlay:{ openingBossId:'cinder-foreman',variant } });
    game.addPlayer('solo','Shift','soldier');
    const current=game.offlineCheckpoint();
    assert(current);
    const prior={...current,protocolVersion:issued.protocol,contentRevision:issued.revision};
    const restored=Game.restoreOffline(prior);
    assert.deepEqual(restored.offlineCheckpoint(),current);
    assert(restored.start());
    assert.deepEqual([restored.boss.id,restored.boss.variant,restored.arena.id],['cinder-foreman',variant,'crown-crypt']);
    for(const changed of [{practiceOnly:false},{serverOnly:true},{protocolVersion:125},{contentRevision:'forged'}])
      assert.throws(()=>Game.restoreOffline({...prior,...changed}),/versionMismatch/);
  }
});
