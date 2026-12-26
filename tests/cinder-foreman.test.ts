import assert from 'node:assert/strict';
import test from 'node:test';
import type { SignatureContext } from '../src/shared/boss-director.ts';
import { CinderForeman, foremanRules } from '../src/shared/cinder-foreman.ts';
import { clearForemanFloor, foremanLineup } from '../src/shared/foreman-floor.ts';
import { distance } from '../src/shared/geometry.ts';
import type { Vec } from '../src/shared/protocol.ts';
import { foremanFrame } from '../src/client/foreman-presentation.ts';
import { foremanGuide, foremanHint } from '../src/client/foreman-text.ts';
import { isBellSound } from '../src/client/bell-sound.ts';

const bounds = { x:70,y:58,width:1460,height:888 };
const origin = { x:785,y:274 }, approach = { x:811,y:628 };
const actor = (id: string) => ({ id,...approach,oldX:approach.x,oldY:approach.y,connected:true });
const place = (p:ReturnType<typeof actor>, position:Vec, from = position) =>
  Object.assign(p,{x:position.x,y:position.y,oldX:from.x,oldY:from.y});
function fight(variant:'normal'|'brutal'|'crazed'='normal',phase=0) {
  const foreman = new CinderForeman(), p = actor('lead'), helper = actor('wing');
  place(helper,{x:310,y:753});
  const hurt:{id:string;amount:number}[] = [], sounds:string[] = [];
  let serial=0;
  const c:SignatureContext={ bossId:'cinder-foreman',boss:{...origin},radius:58,tick:0,phase,variant,brutal:variant!=='normal',
    damageScale:1, targets:[p,helper],interactors:[],bounds,obstacles:[],hazardCircles:[],id:()=>++serial,
    spawnRat:()=>{},damage:(id,amount)=>hurt.push({id,amount}),cueSound:key=>sounds.push(key) };
  const step = (until:number) => { while(c.tick<until) { c.tick++; foreman.step(c); } };
  const beat = () => foreman.cues().find(cue=>cue.kind==='district-foreman-beat');
  const vents = () => foreman.cues().filter(cue=>cue.kind==='district-foreman-vent');
  const valve = () => foreman.cues().find(cue=>cue.kind==='district-foreman-valve');
  const opening = () => foreman.cues().find(cue=>cue.kind==='district-foreman-open');
  foreman.cast(c,p);
  for(let t=0;t<80&&!beat();t++) step(c.tick+1);
  assert(beat() && valve() && vents().length===3);
  return { foreman,c,p,helper,hurt,sounds,step,beat:beat()!,vents,valve,opening };
}

test('Each vent footprint stays on clear ground and leaves a reachable cold route and valve', () => {
  const floor={bounds,obstacles:[{x:753,y:431,width:105,height:132},{x:276,y:541,width:111,height:176}],
    hazardCircles:[{x:907,y:771,radius:77},{x:534,y:674,radius:72}]};
  const plan=foremanLineup(floor,origin,approach,1);
  assert(plan && plan.sites.length===3);
  assert(clearForemanFloor(floor,approach,plan.valve,9));
  assert(clearForemanFloor(floor,approach,plan.sites[plan.cold],9));
  assert(distance(approach,plan.sites[plan.cold])-plan.sites[plan.cold].radius+9<=218);
  for(const [i,site] of plan.sites.entries()) {
    assert(clearForemanFloor(floor,site,site,site.radius));
    assert(distance(site,plan.valve)>site.radius+plan.valve.radius);
    for(const other of plan.sites.slice(i+1)) assert(distance(site,other)>site.radius+other.radius);
  }
});

test('Foreman walks before setting three immutable sites and commits the issued heat cadence across a phase break', () => {
  const f=fight('brutal'), sites=f.vents().map(({x,y,radius,id})=>({x,y,radius,id}));
  assert(distance(origin,f.beat)>45 && distance(f.c.boss,f.beat)<.001);
  assert.equal(f.beat.at-f.beat.lockAt,9);
  f.step(f.beat.lockAt);
  const before=f.vents();
  f.c.phase=3;
  f.step(f.beat.at+32);
  assert.deepEqual(f.vents(),before);
  assert.deepEqual(f.vents().map(({x,y,radius,id})=>({x,y,radius,id})),sites);
  assert.equal(f.vents().flatMap(vent=>vent.pulses).length,4);
});

test('A new living survivor entry uses the cold plate before the lock while a retinue and late entry cannot change it', () => {
  const f=fight(), pet=actor('retinue:72'), fallback=f.vents().find(vent=>vent.cold)!;
  const first=f.vents().find(vent=>!vent.cold && distance(vent,f.p)>vent.radius)!;
  place(pet,first);
  f.c.targets.push(pet);
  f.step(f.c.tick+1);
  assert.equal(f.vents().find(vent=>vent.cold)?.id,fallback.id);
  place(f.p,first);
  f.step(f.c.tick+1);
  assert.equal(f.vents().find(vent=>vent.cold)?.id,first.id);
  f.step(f.beat.lockAt+1);
  place(f.helper,fallback);
  f.step(f.beat.at);
  assert.equal(f.vents().find(vent=>vent.cold)?.id,first.id);
  assert(!f.vents().find(vent=>vent.cold)?.pulses.length);
});

test('A vent hits a swept survivor once per live pulse and a cold plate stays safe', () => {
  const f=fight('crazed',2);
  f.step(f.beat.lockAt);
  const vent=f.vents().find(row=>!row.cold)!, cold=f.vents().find(row=>row.cold)!;
  const from={x:vent.x-vent.radius-18,y:vent.y},to={x:vent.x+vent.radius+18,y:vent.y};
  place(f.p,from); place(f.helper,cold);
  f.step(f.beat.at-1);
  place(f.p,to,from);
  f.step(f.beat.at);
  place(f.p,vent);
  f.step(f.beat.at+15);
  assert.deepEqual(f.hurt,[{id:f.p.id,amount:foremanRules.advancedDamage}]);
});

test('The valve accepts exactly one continuous living operator after the first release', () => {
  const f=fight(), valve=f.valve()!;
  place(f.p,valve); place(f.helper,valve);
  f.c.interactors=[f.p.id];
  f.step(f.beat.at-1);
  assert.equal(f.valve()?.progress,0);
  f.step(f.beat.at+16);
  assert.equal(f.valve()?.progress,17);
  f.c.interactors=[f.helper.id];
  f.step(f.c.tick+16);
  assert.equal(f.valve()?.progress,16);
  f.helper.connected=false;
  f.step(f.c.tick+1);
  assert.equal(f.valve()?.progress,0);
  f.c.interactors=[f.p.id];
  f.step(f.c.tick+35);
  assert(!f.opening());
  f.step(f.c.tick+1);
  const opening=f.opening();
  assert(opening && opening.valve===valve.id);
  assert.equal(f.valve()?.progress,36);
  assert(f.vents().every(vent=>vent.spent));
  assert.equal(opening.until-opening.at,80);
  assert.equal(f.foreman.multiplier(opening.at),1.38);
  assert.equal(f.foreman.multiplier(opening.until),1);
});

test('Normal opens with paired pressure, Brutal staggers two hot plates and Crazed adds a late pair', () => {
  for(const variant of ['normal','brutal','crazed'] as const) {
    const f=fight(variant,2);
    f.step(f.beat.lockAt);
    const pulses=f.vents().flatMap(row=>row.pulses), first=pulses.filter(row=>row.at===f.beat.at);
    assert.equal(first.length,variant==='brutal'?1:2);
    assert.equal(new Set(pulses.map(row=>row.at)).size,{normal:2,brutal:3,crazed:4}[variant]);
    assert(pulses.every(row=>row.until-row.at===24));
  }
});

test('The active valve uses the saved Interact label and foreman cues keep a static presentation', () => {
  const f=fight();
  f.step(f.beat.at);
  const cues=f.foreman.cues();
  assert.match(foremanHint('en',f.c.tick,cues,'Key K / Pad 6'),/Key K \/ Pad 6/);
  assert.equal(foremanFrame(cues,f.c.tick,true),0);
  assert.equal(foremanFrame(cues,f.c.tick,false),5);
  const locales=['en','ar','bn','de','es','fr','hi','id','ja','ko','pt-BR','ru','ur','zh-Hans','zh-Hant'];
  assert.equal(new Set(locales.map(foremanGuide)).size,15);
  assert(['foreman-shift','foreman-vent','foreman-valve','foreman-open'].every(isBellSound));
});
