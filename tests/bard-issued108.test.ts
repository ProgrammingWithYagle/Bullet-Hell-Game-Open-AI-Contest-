import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { gunzipSync } from 'node:zlib';
import { Game, data } from '../src/shared/game.ts';
import { CONTENT_REVISION, PROTOCOL, implementedClassIds } from '../src/shared/protocol.ts';
import { parseProfile } from '../src/client/profile.ts';
import { practiceRecords } from '../src/client/progress.ts';
import { catalogBeforeBardFanFeint, messagesBeforeBardFanFeint } from './helpers/pre-balance-content.ts';
import binding from './fixtures/bard-issued108-bindings.json';

const zip = readFileSync(new URL('./fixtures/bard-issued108.json.gz',import.meta.url));
const body = gunzipSync(zip);
const issued = JSON.parse(body.toString('utf8'));
const hash = (bytes: string | Buffer) => createHash('sha256').update(bytes).digest('hex');

test('issued protocol 108 local builds keep every owned choice after the Bard update', () => {
  assert.equal(PROTOCOL,133);
  assert.equal(issued.protocol,108);
  assert.equal(issued.revision,binding.revision);
  assert.equal(hash(JSON.stringify(catalogBeforeBardFanFeint(data))),issued.revision);
  assert.equal(issued.source,binding.source);
  assert.equal(issued.pilot,binding.pilot);
  assert.deepEqual(issued.ci,binding.ci);
  assert.equal(issued.frozen,binding.frozen);
  assert.equal(hash(zip),binding.gzipSha256);
  assert.equal(hash(body),binding.rawSha256);
  assert.equal(issued.total,26693);
  let total = 0;
  for (const [group,count] of Object.entries(issued.counts)) {
    assert.equal(issued.groups[group].length,count);
    for (const row of issued.groups[group]) {
      const checkpoint = structuredClone(row.checkpoint);
      const game = Game.restoreOffline(checkpoint);
      const {skills,classId,totalSp,weapon,coins,ammo,health,maxHealth} = game.players.get('solo')!;
      assert.deepEqual({skills,classId,totalSp,weapon,coins,ammo,health,maxHealth,phase:game.phase},row.result,row.name);
      assert.deepEqual(checkpoint,row.checkpoint,row.name);
      const next = game.offlineCheckpoint();
      assert(next && next.contentRevision===CONTENT_REVISION && next.protocolVersion===PROTOCOL);
      total++;
    }
  }
  assert.equal(total,issued.total);
});

test('older practice records retain their edition while preserving both layouts and all twelve roster entries', () => {
  assert.deepEqual(issued.profiles.map(({layout}: {layout:string})=>layout),['grouped','separate']);
  for (const {profile} of issued.profiles) {
    const current=parseProfile(JSON.stringify(profile));
    assert.deepEqual(current.settings,profile.settings);
    assert.deepEqual(current.controls,profile.controls);
    assert.deepEqual(current.runs,profile.runs);
    assert.deepEqual(current.runs.map(row=>row.classId),implementedClassIds);
    assert.equal(current.contentRevision,CONTENT_REVISION);
    const mismatched=profile.legacyCampaigns.map((row: {id:string})=>({...row,id:'wrong-'+row.id,protocol:133}));
    assert.deepEqual(practiceRecords({getItem:()=>JSON.stringify([...mismatched,...profile.legacyCampaigns]),setItem:()=>assert.fail()}),
      profile.legacyCampaigns);
  }
  const before=issued.groups.individual.find((row: {name:string}) => row.name==='bard-false-entrance-1').checkpoint;
  assert(Game.restoreOffline(before).players.get('solo')!.skills.includes('bard-false-entrance-1'));
  for (const overrides of [{protocolVersion:133},{contentRevision:CONTENT_REVISION},{practiceOnly:false},{serverOnly:true},{players:[]},{transactions:[]}]) {
    assert.throws(()=>Game.restoreOffline({...before,...overrides}),/versionMismatch/);
  }
});

test('all fifteen issued translations retain their prior bytes outside the targeted Bard copy', () => {
  assert.equal(Object.keys(issued.dictionaries).length,15);
  for (const [locale,previous] of Object.entries(issued.dictionaries)) {
    const { messages } = JSON.parse(readFileSync(new URL('../locales/'+locale+'.json',import.meta.url),'utf8'));
    for (const key of binding.newHud) assert.equal(typeof messages[key],'string',key);
    assert.equal(hash(JSON.stringify(messagesBeforeBardFanFeint(messages))),previous,locale);
  }
});
