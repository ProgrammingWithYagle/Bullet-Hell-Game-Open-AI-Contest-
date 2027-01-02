import { messagesBeforeOrders } from './helpers/pre-balance-content.ts';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import { Game } from '../src/shared/game.ts';
import { CONTENT_REVISION, PROTOCOL, implementedClassIds } from '../src/shared/protocol.ts';
import { parseProfile } from '../src/client/profile.ts';
import { practiceRecords } from '../src/client/progress.ts';

const hash = (bytes: string | Buffer) => createHash('sha256').update(bytes).digest('hex');

test('the verified protocol 146 Practice profiles and run boundaries survive Zero-Hour Conductor', () => {
  const fixture=new URL('./fixtures/conductor-issued146.json.gz',import.meta.url);
  const receipt=new URL('./fixtures/conductor-issued146-bindings.json',import.meta.url);
  assert(existsSync(fixture) && existsSync(receipt));
  const packed=readFileSync(fixture), raw=gunzipSync(packed);
  const issued=JSON.parse(raw.toString('utf8')), binding=JSON.parse(readFileSync(receipt,'utf8'));
  assert.equal(PROTOCOL,153);
  assert.equal(issued.protocol,146);
  assert(binding.passed && /^[0-9a-f]{40}$/.test(issued.source));
  assert.equal(binding.source,issued.source);
  assert.equal(binding.revision,issued.revision);
  assert.deepEqual(binding.workflows,issued.workflows);
  assert.equal(hash(packed),binding.gzipSha256);
  assert.equal(hash(raw),binding.rawSha256);
  assert.equal(issued.frozen,14);
  let restored=0;
  for (const [name,count] of Object.entries(issued.counts)) {
    assert.equal(issued.groups[name].length,count);
    for (const row of issued.groups[name]) {
      const checkpoint=structuredClone(row.checkpoint);
      const game=Game.restoreOffline(checkpoint);
      const {skills,classId,totalSp,weapon,coins,ammo,health,maxHealth} = game.players.get('solo')!;
      assert.deepEqual({skills,classId,totalSp,weapon,coins,ammo,health,maxHealth,phase:game.phase},row.result,row.name);
      assert.deepEqual(checkpoint,row.checkpoint,row.name);
      const after=game.offlineCheckpoint();
      assert(after && after.protocolVersion===PROTOCOL && after.contentRevision===CONTENT_REVISION);
      restored++;
    }
  }
  assert.equal(restored,issued.total);
  assert.equal(restored,26693);
  assert.deepEqual(issued.profiles.map((row:{layout:string})=>row.layout),['grouped','separate']);
  for (const {profile} of issued.profiles) {
    const current=parseProfile(JSON.stringify(profile));
    assert.deepEqual(current.settings,profile.settings);
    assert.deepEqual(current.controls,profile.controls);
    assert.deepEqual(current.runs,profile.runs);
    assert.deepEqual(current.runs.map(row=>row.classId),implementedClassIds);
    const invalid=profile.legacyCampaigns.map((row:{id:string})=>({...row,id:'wrong-'+row.id,protocol:153}));
    assert.deepEqual(practiceRecords({getItem:()=>JSON.stringify([...invalid,...profile.legacyCampaigns]),setItem:()=>assert.fail()}),profile.legacyCampaigns);
  }
  assert.equal(Object.keys(issued.dictionaries).length,15);
  for (const [language,oldHash] of Object.entries(issued.dictionaries)) {
    const {messages}=JSON.parse(readFileSync(new URL('../locales/'+language+'.json',import.meta.url),'utf8'));
    assert.equal(hash(JSON.stringify(messagesBeforeOrders(messages))),oldHash,language);
  }
});
