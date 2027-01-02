import assert from 'node:assert/strict';
import test from 'node:test';
import type { SignatureContext } from '../src/shared/boss-director.ts';
import { clearCaliperFloor } from '../src/shared/anatomist-floor.ts';
import { BridgeFerryman, ferryRules } from '../src/shared/bridge-ferryman.ts';
import { districtMovement, freshTerrain } from '../src/shared/district-director.ts';
import { earthBox } from '../src/shared/gravedigger-floor.ts';
import { distance,segmentRect } from '../src/shared/geometry.ts';
import { ferryPlan,ferryRayContact } from '../src/shared/ferry-floor.ts';
import type { Vec } from '../src/shared/protocol.ts';
import { ferryFrame } from '../src/client/ferry-presentation.ts';
import { ferryGuide,ferryHint } from '../src/client/ferry-text.ts';
import { isBellSound } from '../src/client/bell-sound.ts';

const origin={x:791,y:302}, bounds={x:60,y:58,width:1480,height:884};
function fighter(id:string,x=812,y=605){return {id,x,y,oldX:x,oldY:y,connected:true,dashUntil:0};}
function place(p:ReturnType<typeof fighter>,to:Vec,from=to){Object.assign(p,{x:to.x,y:to.y,oldX:from.x,oldY:from.y});}
const middle=(from:Vec,to:Vec,t:number)=>({x:from.x+(to.x-from.x)*t,y:from.y+(to.y-from.y)*t});
function fight(variant:'normal'|'brutal'|'crazed'='normal',phase=0){
  const ferryman=new BridgeFerryman(),p=fighter('runner'),q=fighter('friend',712,704);
  let serial=0;
  const shots:{where:Vec;angle:number;speed:number;range:number|undefined;tick:number}[]=[];
  const hits:{id:string;damage:number;at:number}[]=[],tones:string[]=[];
  const c:SignatureContext={bossId:'bridge-ferryman',boss:{...origin},bounds,radius:58,targets:[p,q],obstacles:[],
    hazardCircles:[],tick:0,phase,variant,brutal:variant!=='normal',damageScale:1,id:()=>++serial,spawnRat:()=>{},
    interactors:[], damage:(id,damage)=>{hits.push({id,damage,at:c.tick});},cueSound:key=>tones.push(key),
    emitHostile:(where,angle,speed,_damage,_r,range)=>{shots.push({where,angle,speed,range,tick:c.tick});}};
  const step=(until:number)=>{while(c.tick<until){c.tick++;ferryman.step(c);}};
  const score=()=>ferryman.cues().find(row=>row.kind==='district-ferry-crossing');
  const opening=()=>ferryman.cues().find(row=>row.kind==='district-ferry-open');
  const next=()=>{
    for(let n=0;n<450&&!score();n++)step(c.tick+1);
    const cue=score();assert(cue);return cue;
  };
  ferryman.cast(c,p);
  return {ferryman,p,q,c,shots,hits,tones,step,score,opening,next};
}
function cross(f:ReturnType<typeof fight>,p=f.p){
  const bridge=f.score();assert(bridge);
  const {from,to}=bridge.lanes[bridge.open];
  place(p,from);
  f.step(Math.max(f.c.tick+1,bridge.at));
  for(let n=1;n<=30;n++){
    place(p,middle(from,to,n/30),p);
    f.step(f.c.tick+1);
  }
  place(p,to);
}

test('The crossing planner fits both alignments, dry ground, water and the exact wakes around walls and lava',()=>{
  const f=fight('brutal');
  const floor={...f.c,obstacles:[{x:581,y:450,width:84,height:145}],hazardCircles:[{x:1131,y:690,radius:44}]};
  for(const open of [0,1] as const){
    const plan=ferryPlan(floor,f.p,open);assert(plan&&plan.open===open&&plan.washes.length===2);
    const bridge=plan.lanes[open];
    assert(plan.lanes.every(path=>clearCaliperFloor(floor,path.from,path.to,path.width/2)));
    assert(plan.water.every(row=>segmentRect(bridge.from,bridge.to,earthBox(row,row),13)===null));
    assert(clearCaliperFloor(floor,plan.dry.from,plan.dry.to,15));
    assert(plan.washes.every(wake=>wake.rays.every(ray=>clearCaliperFloor(floor,wake.source,ray.to,ray.radius)&&
      !ferryRayContact(plan.dry.from,plan.dry.to,wake.source,ray,15))));
  }
});

test('Open and bypass movement stays dry while the closed crossing slows and damages at the issued cadence',()=>{
  const f=fight(),bridge=f.next(),closed=bridge.lanes[1-bridge.open];
  const move=(p:Vec,tick:number)=>districtMovement(f.ferryman.cues(),p,'runner',tick,freshTerrain(),{x:1,y:0},false);
  const wet=middle(closed.from,closed.to,.5);
  assert.equal(move(wet,bridge.at-1).multiplier,1);
  assert.equal(move(wet,bridge.at).multiplier,.8);
  for(const dry of [bridge.lanes[bridge.open],bridge.dry])assert.equal(move(middle(dry.from,dry.to,.5),bridge.at).multiplier,1);
  place(f.p,wet);
  f.step(bridge.at+15);
  assert.deepEqual(f.hits,[{id:f.p.id,damage:4,at:bridge.at},{id:f.p.id,damage:4,at:bridge.at+15}]);
  place(f.p,bridge.dry.to);
  f.step(bridge.at+16);
  assert.equal(move(f.p,bridge.at+16).multiplier,1);
});

test('A single survivor must walk the whole bridge and finish one uninterrupted mooring hold',()=>{
  for(const variant of ['normal','brutal','crazed'] as const){
    const f=fight(variant),bridge=f.next();
    assert(distance(f.c.boss,origin)>55);
    cross(f);
    f.c.interactors=[f.p.id];
    f.step(f.c.tick+bridge.holdTicks-1);
    assert.equal(f.score()?.progress,bridge.holdTicks-1);
    assert(!f.opening());
    f.c.interactors=[];f.step(f.c.tick+1);
    assert.equal(f.score()?.progress,0);
    f.c.interactors=[f.p.id];f.step(f.c.tick+bridge.holdTicks);
    const opening=f.opening();
    assert(opening?.crossing===bridge.id&&opening.player===f.p.id&&opening.at===f.score()?.claimedAt);
    assert.equal(opening.until-opening.at,92);
    assert.equal(f.ferryman.multiplier(opening.at),variant==='normal'?1.42:1.55);
    f.step(opening.until);
    assert.equal(f.ferryman.multiplier(f.c.tick),1);
  }
});

test('Starting at the far end, splitting the actions, dodging and retinue cannot complete the tie',()=>{
  for(const mode of ['far-end','split','dodge','retinue','disconnect'] as const){
    const f=fight(),bridge=f.next(),path=bridge.lanes[bridge.open];
    const helper=mode==='retinue'?fighter('retinue:5'):f.p;
    if(mode==='retinue')f.c.targets.push(helper);
    if(mode==='disconnect')helper.connected=false;
    if(mode==='dodge')helper.dashUntil=bridge.at+94;
    if(mode==='far-end'){place(helper,path.to);f.step(bridge.at);}
    else cross(f,helper);
    const holder=mode==='split'?f.q:helper;
    place(holder,path.to);f.c.interactors=[holder.id];f.step(f.c.tick+bridge.holdTicks+3);
    assert(!f.opening(),mode);
    assert.equal(f.score()?.progress,0,mode);
  }
});

test('A phase change preserves marked wake trajectories and a later untouched crossing can reply once',()=>{
  const f=fight('crazed',2),bridge=f.next(),wakes=f.ferryman.cues().filter(row=>row.kind==='district-ferry-current');
  assert.equal(bridge.at-bridge.bornAt,50);
  assert.equal(wakes.length,2);
  assert.equal(wakes[0].at-bridge.at,21);
  assert.equal(wakes[1].at-bridge.at,51);
  f.c.phase=3;f.step(wakes[0].at-1);
  assert.deepEqual(f.ferryman.cues().filter(row=>row.kind==='district-ferry-current'),wakes);
  assert(!f.shots.length);
  f.step(wakes[1].at);
  for(const wake of wakes){
    const shots=f.shots.filter(row=>row.tick===wake.at);
    assert.equal(shots.length,wake.rays.length);
    assert(shots.every(shot=>distance(wake,shot.where)<.001&&shot.speed===ferryRules.advancedSpeed&&
      wake.rays.some(ray=>ray.angle===shot.angle&&ray.range===shot.range)));
  }
  f.step(bridge.until);
  assert(!f.score());
  const reply=f.next();
  assert(reply.reply&&reply.open!==bridge.open);
  f.step(reply.until+36);
  assert(!f.ferryman.busy());
  f.ferryman.reset(true);
  assert(!f.ferryman.cues().length);
});

test('Practice instructions, markers and sounds come from the same crossing and opening',()=>{
  const f=fight(),bridge=f.next();
  assert.equal(ferryFrame([bridge],bridge.bornAt,false),3);
  assert.equal(ferryFrame([bridge],bridge.bornAt,true),0);
  assert.match(ferryHint('en',bridge.at-1,[bridge]),/green arrows/);
  assert.match(ferryHint('en',bridge.at,[bridge]),/hold Interact/);
  assert.equal(new Set(['en','ar','bn','de','es','fr','hi','id','ja','ko','pt-BR','ru','ur','zh-Hans','zh-Hant'].map(ferryGuide)).size,15);
  assert(['ferry-mark','ferry-lower','ferry-wake','ferry-cleat','ferry-open'].every(isBellSound));
});
