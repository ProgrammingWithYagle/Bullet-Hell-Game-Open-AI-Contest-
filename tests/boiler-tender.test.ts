import assert from 'node:assert/strict';
import test from 'node:test';
import type { SignatureContext } from '../src/shared/boss-director.ts';
import { clearCaliperFloor } from '../src/shared/anatomist-floor.ts';
import { boilerFloor,pressurePlan,steamContact } from '../src/shared/boiler-floor.ts';
import { BoilerTender,boilerRules } from '../src/shared/boiler-tender.ts';
import { distance } from '../src/shared/geometry.ts';
import type { Vec } from '../src/shared/protocol.ts';
import { boilerFrame } from '../src/client/boiler-presentation.ts';
import { boilerGuide,boilerHint } from '../src/client/boiler-text.ts';
import { isBellSound } from '../src/client/bell-sound.ts';

const origin={x:794,y:308},bounds={x:72,y:58,width:1456,height:884};
function fighter(id:string,x=811,y=617){return {id,x,y,oldX:x,oldY:y,connected:true,dashUntil:0};}
function place(p:ReturnType<typeof fighter>,q:Vec){Object.assign(p,{x:q.x,y:q.y,oldX:q.x,oldY:q.y});}
function fight(variant:'normal'|'brutal'|'crazed'='normal',phase=0){
  const tender=new BoilerTender(),p=fighter('p'),q=fighter('q',991,682);
  let serial=0;
  const shots:{point:Vec;angle:number;speed:number;at:number;range:number|undefined}[]=[],tones:string[]=[];
  const c:SignatureContext={bossId:'boiler-tender',boss:{...origin},bounds,radius:58,targets:[p,q],obstacles:[],hazardCircles:[],
    tick:0,phase,variant,brutal:variant!=='normal',damageScale:1,id:()=>++serial,damage:()=>{},spawnRat:()=>{},
    interactors:[],cueSound:key=>tones.push(key),
    emitHostile:(point,angle,speed,_damage,_radius,range)=>{shots.push({point,angle,speed,at:c.tick,range});}};
  const step=(until:number)=>{while(c.tick<until){c.tick++;tender.step(c);}};
  const charge=()=>tender.cues().find(row=>row.kind==='district-boiler-charge');
  const valves=()=>tender.cues().filter(row=>row.kind==='district-boiler-valve');
  const steam=()=>tender.cues().filter(row=>row.kind==='district-boiler-steam');
  const opening=()=>tender.cues().find(row=>row.kind==='district-boiler-open');
  const next=()=>{
    for(let n=0;n<480&&!charge();n++)step(c.tick+1);
    const cue=charge();assert(cue);return cue;
  };
  tender.cast(c,p);
  return {tender,p,q,c,step,charge,valves,steam,opening,next,shots,tones};
}

test('Three independent valve pads, the bypass and all emitted steam fit clear arena terrain',()=>{
  const f=fight('brutal'),floor={...f.c,obstacles:[{x:625,y:399,width:73,height:95}],hazardCircles:[{x:1106,y:631,radius:44}]};
  const plan=pressurePlan(floor,f.p,1);assert(plan&&plan.outlets.length===3);
  assert(clearCaliperFloor(floor,plan.dry.from,plan.dry.to,boilerFloor.dryPad));
  for(const outlet of plan.outlets){
    assert(clearCaliperFloor(floor,outlet.valve,outlet.valve,boilerFloor.interactRange+1));
    assert(outlet.beats.length===2);
    for(const rays of outlet.beats)for(const ray of rays){
      assert(clearCaliperFloor(floor,outlet.source,ray.to,ray.radius));
      assert(!steamContact(plan.dry.from,plan.dry.to,outlet.source,ray,boilerFloor.dryPad));
      assert(plan.outlets.every(other=>other===outlet||!steamContact(other.valve,other.valve,outlet.source,ray,boilerFloor.interactRange)));
    }
  }
});

test('One uninterrupted hold closes exactly the linked pipe and pays at the actual release',()=>{
  for(const variant of ['normal','brutal','crazed'] as const){
    const f=fight(variant),charge=f.next(),valve=f.valves()[0];
    assert(distance(f.c.boss,origin)>50&&f.valves().length===3);
    place(f.p,valve);
    f.c.interactors=[f.p.id];
    f.step(f.c.tick+35);
    assert.equal(f.valves()[0].held,35);
    assert.equal(f.charge()?.operator,undefined);
    f.c.interactors=[];f.step(f.c.tick+1);
    assert.equal(f.valves()[0].held,0);
    f.c.interactors=[f.p.id];f.step(f.c.tick+36);
    assert.equal(f.charge()?.operator,f.p.id);
    assert.equal(f.charge()?.valve,valve.id);
    assert.deepEqual(f.charge()?.dry,charge.dry);
    assert.equal(f.opening(),undefined);
    const steam=f.steam();
    assert(steam.filter(row=>row.valve===valve.id).every(row=>row.vented));
    assert(steam.filter(row=>row.valve!==valve.id).every(row=>!row.vented));
    f.step(charge.firstAt-1);assert(!f.shots.length);
    f.step(charge.firstAt);
    const opening=f.opening();assert(opening?.valve===valve.id&&opening.player===f.p.id&&opening.at===charge.firstAt);
    assert.equal(opening.until-opening.at,94);
    assert.equal(f.tender.multiplier(f.c.tick),variant==='normal'?1.45:1.57);
    for(const at of new Set(steam.map(row=>row.at))){
      f.step(at);
      const expected=steam.filter(row=>row.at===at&&!row.vented).flatMap(row=>row.rays);
      const shots=f.shots.filter(row=>row.at===at);
      assert.equal(shots.length,expected.length);
      assert(shots.every(shot=>expected.some(ray=>ray.angle===shot.angle&&ray.range===shot.range)));
    }
    f.step(opening.until);
    assert.equal(f.tender.multiplier(f.c.tick),1);
  }
});

test('Different survivors cannot combine their valve holds or turn a second pipe after claiming one',()=>{
  const f=fight('brutal'),charge=f.next(),[first,second]=f.valves();
  place(f.p,first);place(f.q,first);
  f.c.interactors=[f.p.id];f.step(f.c.tick+20);
  f.c.interactors=[f.q.id];f.step(f.c.tick+20);
  assert.equal(f.charge()?.operator,undefined);
  assert.equal(f.valves()[0].held,20);
  f.step(f.c.tick+16);assert.equal(f.charge()?.operator,f.q.id);
  place(f.p,second);f.c.interactors=[f.p.id];f.step(charge.firstAt);
  assert.equal(f.valves().filter(row=>row.vented).length,1);
  assert.equal(f.opening()?.player,f.q.id);
});

test('Wrong position, dodge, disconnected and non-survivor actors cannot vent',()=>{
  for(const mode of ['wrong','dodge','disconnect','retinue'] as const){
    const f=fight(),charge=f.next(),valve=f.valves()[0],p=mode==='retinue'?fighter('retinue:12'):f.p;
    if(mode==='retinue')f.c.targets.push(p);
    if(mode==='disconnect')p.connected=false;
    if(mode==='dodge')p.dashUntil=charge.firstAt;
    place(p,mode==='wrong'?{x:valve.x-60,y:valve.y-46}:valve);
    f.c.interactors=[p.id];f.step(charge.firstAt);
    assert.equal(f.charge()?.operator,undefined,mode);
    assert.equal(f.opening(),undefined,mode);
  }
});

test('A phase change preserves the warning and an unvented late advanced boiler can answer once',()=>{
  const f=fight('crazed',2),charge=f.next(),streams=f.steam();
  assert.equal(charge.firstAt-charge.at,116);
  assert.equal(streams.length,6);
  assert(streams.every(row=>row.at===charge.firstAt+row.beat*31));
  f.c.phase=3;
  f.step(charge.firstAt-1);
  assert.deepEqual(f.steam(),streams);
  f.step(charge.until);
  const reply=f.next();
  assert(reply.reply&&reply.id!==charge.id&&reply.firstAt-reply.at===111);
  f.step(reply.until+22);
  assert(!f.tender.busy());
  f.tender.reset(true);
  assert(!f.tender.cues().length);
});

test('The Boiler Tender’s controls, visual timing and sound use the same cues',()=>{
  const f=fight(),charge=f.next();
  assert.equal(boilerFrame([charge],charge.at,false),3);
  assert.equal(boilerFrame([charge],charge.at,true),0);
  assert.match(boilerHint('en',charge.at,[charge]),/Hold Interact/);
  assert.match(boilerHint('en',charge.firstAt,[charge]),/green bypass/);
  assert.equal(new Set(['en','ar','bn','de','es','fr','hi','id','ja','ko','pt-BR','ru','ur','zh-Hans','zh-Hant'].map(boilerGuide)).size,15);
  assert(['boiler-charge','boiler-steam','boiler-vent','boiler-open'].every(isBellSound));
  assert.equal(boilerRules.hold,1.2);
});
