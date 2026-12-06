import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { gunzipSync } from 'node:zlib';
import { Game, data } from '../src/shared/game.ts';
import { CONTENT_REVISION, PROTOCOL, implementedClassIds } from '../src/shared/protocol.ts';
import { parseProfile } from '../src/client/profile.ts';
import { practiceRecords } from '../src/client/progress.ts';
import { catalogBeforeFreePlayBalance, messagesBeforeFreePlayBalance } from './helpers/pre-balance-content.ts';
import binding from './fixtures/alchemist-issued107-bindings.json';

const zipped = readFileSync(new URL('./fixtures/alchemist-issued107.json.gz',import.meta.url));
const raw = gunzipSync(zipped), issued = JSON.parse(raw.toString('utf8'));
const hash = (value: string | Buffer) => createHash('sha256').update(value).digest('hex');

test('protocol 108 restores 26,693 issued protocol 107 local Practice ownership fixtures', () => {
  assert.equal(PROTOCOL, 132);
  assert.equal(issued.protocol,107);
  assert.equal(issued.sourceCommit,binding.sourceCommit);
  assert.equal(issued.contentRevision,binding.sourceRevision);
  assert.equal(hash(raw),binding.fixtureSha256);
  assert.equal(hash(zipped),binding.gzipSha256);
  assert.equal(raw.length,binding.rawBytes);
  assert.equal(zipped.length,binding.gzipBytes);
  assert(issued.controlledLocalFixture && !issued.onlineProof && !issued.privateRecordsRead);
  assert.equal(hash(JSON.stringify(catalogBeforeFreePlayBalance(data))),binding.sourceRevision);
  assert.deepEqual(data.specializationSkills.map(card=>card.id),issued.issuedSpecializationIds);
  assert.deepEqual(data.generalSkills.map(card=>card.id),issued.issuedGeneralIds);
  assert.deepEqual([issued.sourcePushWorkflow,issued.sourcePullWorkflow],binding.sourceWorkflowIds);
  assert.equal(issued.frozenWorkflowCases,binding.checkedFrozenCases);
  assert.equal(issued.restorativeBuilds.length,2557);

  const counts = Object.entries(issued.counts);
  assert.equal(counts.reduce((n,[,count])=>n+Number(count),0),binding.ownershipFixtures);
  for (const [group,count] of counts) {
    assert.equal(issued[group].length,count);
    for (const row of issued[group]) {
      const input = structuredClone(row.checkpoint);
      const game = Game.restoreOffline(input);
      const {skills,classId,totalSp,weapon,coins,ammo,health,maxHealth} = game.players.get('solo')!;
      assert.deepEqual({skills,classId,totalSp,weapon,coins,ammo,health,maxHealth,phase:game.phase},row.restored,row.name);
      assert.deepEqual(input,row.checkpoint);
      assert.equal(game.offlineCheckpoint()!.contentRevision,CONTENT_REVISION);
      assert.equal(game.offlineCheckpoint()!.protocolVersion,PROTOCOL);
      assert(!game.fieldSurgery.hasTreatments);
      if (skills.includes('alchemist-set-dressing-1')) assert(game.kitStatus('solo').alchemyDressing);
      if (skills.includes('alchemist-stow-flask-1')) assert(game.kitStatus('solo').alchemyReserve);
      if (skills.includes('alchemist-flash-reaction-1')) assert(game.kitStatus('solo').alchemyReaction);
    }
  }
});

test('a legal saved Iron Rain ID carries forward while mismatched editions and non-Practice input fail', () => {
  const saved = issued.restorativeBuilds[0].checkpoint;
  const mutations = [{id:'iron-rain',remaining:2}];
  const revised = Game.restoreOffline({...saved,mutations});
  const unmutated = Game.restoreOffline(saved);
  assert.deepEqual(revised.mutations,mutations);
  const original = unmutated.stats(unmutated.players.get('solo')!);
  const active = revised.stats(revised.players.get('solo')!);
  assert(Math.abs(active.damage-original.damage*.95)<.0001);
  assert.equal(active.extraShots,original.extraShots+1);
  for (const change of [{protocolVersion:106},{protocolVersion:108},{contentRevision:CONTENT_REVISION},
    {practiceOnly:false},{serverOnly:true},{players:[]},{transactions:[]}]) {
    assert.throws(()=>Game.restoreOffline({...saved,...change}),/versionMismatch/);
  }
});

test('issued 107 preserves both layouts, remaps, all twelve roster entries and locally earned Practice records', () => {
  assert.deepEqual(issued.profiles.map(({layout}: {layout:string})=>layout),['grouped','separate']);
  for (const {profile,parsed,history} of issued.profiles) {
    const newProfile = parseProfile(JSON.stringify(profile));
    assert.deepEqual(newProfile.settings,parsed.settings);
    assert.deepEqual(newProfile.controls,parsed.controls);
    assert.deepEqual(newProfile.runs,parsed.runs);
    assert.deepEqual(newProfile.runs.map(row=>row.classId),implementedClassIds);
    assert.deepEqual(newProfile.legacyCampaigns,history);
    assert.equal(newProfile.contentRevision,CONTENT_REVISION);
    const wrong = history.map((row:{id:string})=>({...row,id:'wrong-'+row.id,protocol:108}));
    assert.deepEqual(practiceRecords({getItem:()=>JSON.stringify([...history,...wrong]),setItem:()=>assert.fail()}),history);
  }
});

test('all fifteen issued dictionaries reconstruct exactly outside the deliberate balance copy', () => {
  assert.equal(Object.keys(issued.dictionaries).length,15);
  for (const [locale,prior] of Object.entries(issued.dictionaries)) {
    const {messages} = JSON.parse(readFileSync(new URL('../locales/'+locale+'.json',import.meta.url),'utf8'));
    assert.match(messages['skill.alchemist-short-wick-1.description'],/within 230 units/);
    assert.equal(messages['skill.alchemist-short-wick-1.description'],messages['pathway.alchemist-short-wick-1.summary']);
    assert(messages['ui.ironRain.coverage']);
    assert.equal(hash(JSON.stringify(messagesBeforeFreePlayBalance(messages))),prior,locale);
  }
});
