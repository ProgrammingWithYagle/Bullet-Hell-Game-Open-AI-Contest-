import assert from 'node:assert/strict';
import test from 'node:test';
import type { SignatureContext } from '../src/shared/boss-director.ts';
import { clearCaliperFloor } from '../src/shared/anatomist-floor.ts';
import { runtimeArena } from '../src/shared/arena-layouts.ts';
import { crossedString,harpFloor,planHarp } from '../src/shared/harp-floor.ts';
import { distance } from '../src/shared/geometry.ts';
import { HZ,type Vec } from '../src/shared/protocol.ts';
import { serviceBeamContact } from '../src/shared/service-director.ts';
import { WireHarpist,harpRules } from '../src/shared/wire-harpist.ts';
import { harpFrame } from '../src/client/harp-presentation.ts';
import { harpGuide,harpHint } from '../src/client/harp-text.ts';
import { isBellSound } from '../src/client/bell-sound.ts';

const xy=({x,y}:Vec)=>({x,y});
const ticks=(seconds:number)=>Math.ceil(seconds*HZ);
const midpoint=(a:Vec,b:Vec)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2});
const actor=(id:string,x:number,y:number)=>({id,x,y,oldX:x,oldY:y,connected:true,dashUntil:0});
const place=(p:ReturnType<typeof actor>,q:Vec)=>Object.assign(p,{...xy(q),oldX:q.x,oldY:q.y});
function encounter(variant:'normal'|'brutal'|'crazed'='normal'){
  const harp=new WireHarpist(),owner=actor('owner',813,669),ally=actor('ally',937,636);
  const damage:{id:string;amount:number;at:number}[]=[],sounds:string[]=[];
  let serial=0;
  const context:SignatureContext={bossId:'wire-harpist',boss:{x:796,y:257},radius:58,variant,brutal:variant!=='normal',
    bounds:{x:72,y:61,width:1456,height:878},obstacles:[{x:501,y:384,width:54,height:166}],
    hazardCircles:[{x:1119,y:775,radius:52}],targets:[owner,ally],interactors:[],tick:0,phase:0,damageScale:1,
    id:()=>++serial,spawnRat:()=>{},cueSound:id=>sounds.push(id),damage:(id,amount)=>damage.push({id,amount,at:context.tick})};
  const step=(until:number)=>{while(context.tick<until){context.tick++;harp.step(context);}};
  const score=()=>harp.cues().find(cue=>cue.kind==='district-harp-score');
  const notes=()=>harp.cues().filter(cue=>cue.kind==='district-harp-note');
  const opening=()=>harp.cues().find(cue=>cue.kind==='district-harp-open');
  const origin=xy(context.boss);
  harp.cast(context,owner);
  for(let tick=1;tick<360&&!score();tick++)step(tick);
  const issued=score();assert(issued);
  const plan=issued;
  function cross(p:ReturnType<typeof actor>,index:number,extra=0,reverse=false){
    const after=plan.firstAt+index*plan.spacing+plan.length+extra;
    const from=plan.steps[index+(reverse?1:0)],to=plan.steps[index+(reverse?0:1)];
    place(p,from);step(after-1);
    Object.assign(p,to);step(after);place(p,to);
  }
  return {harp,context,owner,ally,step,score,notes,opening,origin,plan,cross,damage,sounds};
}

test('Harp strings, center crossings, outer route and post-hold exit all fit the drawn floor',()=>{
  const f=encounter('crazed'),{context,origin,plan}=f,{strings,steps,bridge,rest}=plan;
  assert(distance(origin,context.boss)>26);
  assert.equal(strings.length,3);assert.equal(steps.length,4);assert.deepEqual(rest,steps[3]);
  assert(clearCaliperFloor(context,f.owner,steps[0],8.95));
  assert(clearCaliperFloor(context,f.owner,bridge.from,8.95));
  for(const [from,to] of [[steps[0],rest],[bridge.from,bridge.to],[rest,bridge.to]])
    assert(clearCaliperFloor(context,from,to,harpFloor.bridgeClearance));
  for(const [index,line] of strings.entries()){
    assert(clearCaliperFloor(context,{x:line.x1,y:line.y1},{x:line.x2,y:line.y2},line.width/2));
    assert(serviceBeamContact(steps[index],steps[index+1],line));
    assert(!serviceBeamContact(bridge.from,bridge.to,line,harpFloor.bridgeClearance));
    assert(!serviceBeamContact(rest,bridge.to,line,harpFloor.bridgeClearance));
  }
  assert.deepEqual(f.notes().map(note=>note.string),[0,1,2,1,0]);
  assert.equal(plan.firstAt-plan.at,ticks(harpRules.warning));
  assert.equal(plan.restEnds-plan.restAt,ticks(harpRules.restWindow));
});

test('A low string takes health once during its live note and the bypass remains safe',()=>{
  const f=encounter(),{plan,owner,ally}=f,first=f.notes()[0];
  const center=midpoint(plan.steps[0],plan.steps[1]);
  place(ally,center);place(owner,plan.bridge.from);f.step(first.at-1);
  assert.deepEqual(f.damage,[]);
  Object.assign(owner,plan.bridge.to);f.step(first.at);place(owner,plan.bridge.to);
  f.step(first.until+1);
  assert.deepEqual(f.damage,[{id:ally.id,amount:16,at:first.at}]);
  assert.deepEqual(f.score()?.crossings,[]);
  assert(!f.notes().some(note=>note.id===first.id));
});

test('Only the ordered center crossings owned by one walking survivor can earn a hold',()=>{
  const f=encounter(),{plan,owner,ally,context}=f;
  f.cross(owner,0,-1);assert.deepEqual(f.score()?.crossings,[]);
  f.cross(ally,0,0,true);assert.deepEqual(f.score()?.crossings,[]);
  f.cross(owner,0,2);assert.deepEqual(f.score()?.crossings,[{player:owner.id,notes:1}]);
  f.cross(ally,1);assert.deepEqual(f.score()?.crossings,[{player:owner.id,notes:1}]);
  owner.dashUntil=plan.firstAt+2*plan.spacing;
  f.cross(owner,1,2);assert.deepEqual(f.score()?.crossings,[{player:owner.id,notes:1}]);
  f.cross(owner,2);place(owner,plan.rest);place(ally,plan.rest);context.interactors=[owner.id,ally.id];
  f.step(plan.restEnds);assert(!f.opening());
});

test('A continuous hold opens exact damage for its owner and skips only the first advanced return',()=>{
  for(const variant of ['normal','brutal','crazed'] as const){
    const f=encounter(variant),{plan,context,owner}=f;
    for(let index=0;index<3;index++)f.cross(owner,index);
    assert.deepEqual(f.score()?.crossings,[{player:owner.id,notes:3}]);
    place(owner,plan.rest);context.interactors=[owner.id];
    f.step(plan.restAt+7);assert.equal(f.score()?.held,7);
    context.interactors=[];f.step(plan.restAt+8);assert.equal(f.score()?.held,0);
    context.interactors=[owner.id];f.step(plan.restAt+8+plan.needed-1);
    assert(!f.score()?.mutedBy);f.step(plan.restAt+8+plan.needed);
    assert.equal(f.score()?.mutedBy,owner.id);
    assert.deepEqual(f.notes().filter(note=>note.skipped).map(note=>note.beat),variant==='normal'?[]:[3]);
    const last=f.notes().find(note=>note.beat===4);
    if(last)assert(!last.skipped);
    f.step(plan.restEnds-1);assert(!f.opening());assert.equal(f.harp.multiplier(context.tick),1);
    f.step(plan.restEnds);
    const opening=f.opening();assert(opening?.player===owner.id);
    assert.equal(opening.until-opening.at,ticks(harpRules.opening));
    assert.equal(f.harp.multiplier(context.tick),variant==='normal'?1.48:1.59);
    assert.equal(f.harp.multiplier(opening.until),1);
  }
});

test('Decoys, disconnected actors and paused ticks do not complete a real survivor’s rest',()=>{
  const f=encounter('brutal'),{plan,owner,context}=f;
  for(let index=0;index<3;index++)f.cross(owner,index);
  const decoy=actor('decoy:owner',plan.rest.x,plan.rest.y);
  const retinue=actor('retinue:owner',plan.rest.x,plan.rest.y);
  place(owner,plan.rest);
  context.targets=[owner,decoy,retinue];context.interactors=[owner.id,decoy.id,retinue.id];
  f.step(plan.restAt+5);assert.equal(f.score()?.held,5);
  context.paused=true;f.harp.step(context);assert.equal(f.score()?.held,5);
  context.paused=false;owner.connected=false;
  f.step(plan.restEnds);assert(!f.opening());
  assert.equal(f.score()?.held,0);assert(!f.notes().some(note=>note.skipped));
  f.harp.reset(false);assert.deepEqual(f.harp.cues(),[]);
  assert.equal(f.harp.multiplier(context.tick),1);
});

test('The score fits the issued Hellish Ossuary player approach and lava bank',()=>{
  const f=encounter(),arena=runtimeArena('ossuary-works','hellish'),target=arena.playerSpawn;
  const floor={...f.context,boss:arena.bossSpawn,bounds:arena.bounds,obstacles:arena.obstacles,hazardCircles:arena.lavaPits};
  const plan=planHarp(floor,target,3);assert(plan);
  assert(clearCaliperFloor(floor,target,plan.steps[0],8.95));
  assert(crossedString(plan.steps[0],plan.steps[1],plan.steps,0));
  assert(!crossedString(plan.steps[1],plan.steps[0],plan.steps,0));
  assert(!crossedString(plan.bridge.from,plan.bridge.to,plan.steps,0));
  assert(plan.strings.every(line=>!serviceBeamContact(plan.rest,plan.bridge.to,line,harpFloor.bridgeClearance)));
});

test('Text, pitch cues and reduced-motion frames match the physical score',()=>{
  const f=encounter(),{plan}=f;
  assert.match(harpGuide('en'),/green path/);
  assert.match(harpHint('en',f.context.tick,f.harp.cues(),f.owner.id),/cross/i);
  for(let index=0;index<3;index++)f.step(plan.firstAt+plan.spacing*index);
  assert.deepEqual(f.sounds,['harp-score','harp-low','harp-middle','harp-high']);
  assert(f.sounds.every(isBellSound));
  assert.equal(harpFrame(f.harp.cues(),f.context.tick,false),5);
  assert.equal(harpFrame(f.harp.cues(),f.context.tick,true),0);
});
