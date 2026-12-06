import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { gunzipSync } from 'node:zlib';
import { Game, data } from '../src/shared/game.ts';
import { CONTENT_REVISION, PROTOCOL, implementedClassIds } from '../src/shared/protocol.ts';
import { parseProfile } from '../src/client/profile.ts';
import { practiceRecords } from '../src/client/progress.ts';
import { catalogBeforeCloseStitch, messagesBeforeCloseStitch } from './helpers/pre-balance-content.ts';
import binding from './fixtures/summoner-issued109-bindings.json';

const packed = readFileSync(new URL('./fixtures/summoner-issued109.json.gz',import.meta.url));
const bytes = gunzipSync(packed);
const issued = JSON.parse(bytes.toString('utf8'));
const digest = (value: string | Buffer) => createHash('sha256').update(value).digest('hex');

test('Close Stitch preserves issued protocol 109 Practice equipment, purchases and spend', () => {
  assert.equal(PROTOCOL,131);
  assert.equal(issued.protocol,109);
  assert.equal(issued.revision,binding.revision);
  assert.equal(digest(JSON.stringify(catalogBeforeCloseStitch(data))),issued.revision);
  assert.equal(issued.source,binding.source);
  assert.equal(issued.pilot,binding.pilot);
  assert.equal(issued.frozen,binding.frozen);
  assert.deepEqual(issued.workflows,binding.workflows);
  assert.equal(digest(packed),binding.gzipSha256);
  assert.equal(digest(bytes),binding.rawSha256);
  let total = 0;
  for (const [group,count] of Object.entries(issued.counts)) {
    assert.equal(issued.groups[group].length,count);
    for (const row of issued.groups[group]) {
      const checkpoint=structuredClone(row.checkpoint);
      const game=Game.restoreOffline(checkpoint);
      const {skills,classId,totalSp,weapon,coins,ammo,health,maxHealth} = game.players.get('solo')!;
      assert.deepEqual({skills,classId,totalSp,weapon,coins,ammo,health,maxHealth,phase:game.phase},row.result,row.name);
      assert.deepEqual(checkpoint,row.checkpoint,row.name);
      const restored=game.offlineCheckpoint();
      assert(restored && restored.protocolVersion===PROTOCOL && restored.contentRevision===CONTENT_REVISION);
      total++;
    }
  }
  assert.equal(total,26693);
});

test('the old Close Stitch edition remains valid only for local Practice saves and records', () => {
  assert.deepEqual(issued.profiles.map(({layout}:{layout:string})=>layout),['grouped','separate']);
  for (const {profile} of issued.profiles) {
    const loaded=parseProfile(JSON.stringify(profile));
    assert.deepEqual(loaded.settings,profile.settings);
    assert.deepEqual(loaded.controls,profile.controls);
    assert.deepEqual(loaded.runs,profile.runs);
    assert.deepEqual(loaded.runs.map(row=>row.classId),implementedClassIds);
    assert.equal(loaded.contentRevision,CONTENT_REVISION);
    const forged=profile.legacyCampaigns.map((row:{id:string})=>({...row,id:'wrong-'+row.id,protocol:131}));
    const rows=practiceRecords({getItem:()=>JSON.stringify([...forged,...profile.legacyCampaigns]),setItem:()=>assert.fail()});
    assert.deepEqual(rows,profile.legacyCampaigns);
  }
  const row=issued.groups.individual.find((entry:{name:string})=>entry.name==='summoner-bond-close-stitch-1');
  assert(row);
  const saved=row.checkpoint;
  for (const changed of [{protocolVersion:131},{contentRevision:CONTENT_REVISION},{practiceOnly:false},
    {serverOnly:true},{players:[]},{transactions:[]}]) {
    assert.throws(()=>Game.restoreOffline({...saved,...changed}),/versionMismatch/);
  }
});

test('Close Stitch changes only its two reach descriptions in all fifteen issued dictionaries', () => {
  assert.equal(Object.keys(issued.dictionaries).length,15);
  for (const [locale,hash] of Object.entries(issued.dictionaries)) {
    const {messages}=JSON.parse(readFileSync(new URL('../locales/'+locale+'.json',import.meta.url),'utf8'));
    assert.equal(digest(JSON.stringify(messagesBeforeCloseStitch(messages))),hash,locale);
    assert.match(messages['skill.summoner-bond-close-stitch-1.description'],/^Stay within 154 units/);
    assert.equal(messages['pathway.summoner-bond-close-stitch-1.summary'],messages['skill.summoner-bond-close-stitch-1.description']);
  }
});
