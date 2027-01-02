import assert from 'node:assert/strict';
import test from 'node:test';
import type { SignatureContext } from '../src/shared/boss-director.ts';
import { clearCaliperFloor } from '../src/shared/anatomist-floor.ts';
import { runtimeArena } from '../src/shared/arena-layouts.ts';
import { crowFloor,planCrowFlight } from '../src/shared/crow-floor.ts';
import { CrowShepherd,crowRules } from '../src/shared/crow-shepherd.ts';
import { distance } from '../src/shared/geometry.ts';
import { HZ,type Vec } from '../src/shared/protocol.ts';
import { serviceBeamContact } from '../src/shared/service-director.ts';
import { crowFrame } from '../src/client/crow-presentation.ts';
import { crowGuide,crowHint } from '../src/client/crow-text.ts';
import { isBellSound } from '../src/client/bell-sound.ts';

const ticks=(seconds:number)=>Math.ceil(seconds*HZ);
const xy=({x,y}:Vec)=>({x,y});
const actor=(id:string,x:number,y:number)=>({id,x,y,oldX:x,oldY:y,connected:true});
const place=(p:ReturnType<typeof actor>,v:Vec)=>Object.assign(p,{x:v.x,y:v.y,oldX:v.x,oldY:v.y});
function encounter(variant:'normal'|'brutal'|'crazed'='normal'){
  const crow=new CrowShepherd(),owner=actor('owner',813,669),ally=actor('ally',937,636);
  const damage:{id:string;amount:number;at:number}[]=[],sounds:string[]=[];
  let serial=0;
  const context:SignatureContext={bossId:'crow-shepherd',boss:{x:796,y:257},radius:58,variant,brutal:variant!=='normal',
    bounds:{x:72,y:61,width:1456,height:878},obstacles:[{x:501,y:384,width:54,height:166}],hazardCircles:[{x:1119,y:775,radius:52}],
    targets:[owner,ally],tick:0,phase:0,damageScale:1,id:()=>++serial,spawnRat:()=>{},cueSound:id=>sounds.push(id),
    damage:(id,amount)=>damage.push({id,amount,at:context.tick})};
  const step=(until:number)=>{while(context.tick<until){context.tick++;crow.step(context);}};
  const flight=()=>crow.cues().find(cue=>cue.kind==='district-crow-flight');
  const birds=()=>crow.cues().filter(cue=>cue.kind==='district-bird');
  const opening=()=>crow.cues().find(cue=>cue.kind==='district-crow-open');
  const origin=xy(context.boss);
  crow.cast(context,owner);
  for(let tick=1;tick<360&&!flight();tick++)step(tick);
  const visible=flight();assert(visible);
  const [perch]=crow.weakPoints();assert(perch);
  return {crow,context,owner,ally,step,flight,birds,opening,origin,visible,perch,damage,sounds};
}

test('Each flock has its own five terrain-clear warning trails and the outer route misses them all',()=>{
  const f=encounter('crazed'),{visible,context,owner,perch}=f;
  const birds=f.birds();assert.equal(birds.length,20);
  assert(distance(f.origin,context.boss)>26);
  assert.equal(visible.gatherAt-visible.at,ticks(crowRules.warning)+2*ticks(crowRules.spacing));
  assert.equal(visible.reserveAt!-visible.gatherAt,ticks(crowRules.reserveSpacing));
  assert.equal(perch.until,visible.gatherAt);
  assert(clearCaliperFloor(context,perch,perch,perch.radius+1)&&clearCaliperFloor(context,owner,perch,4));
  const {from,to}=visible.bypass;
  assert(clearCaliperFloor(context,owner,from,8.95)&&clearCaliperFloor(context,from,to,crowFloor.bypassClearance));
  assert.equal(new Set(birds.map(bird=>bird.from.x+','+bird.from.y)).size,20);
  for(const bird of birds){
    const end={x:bird.endX,y:bird.endY};
    assert(clearCaliperFloor(context,bird.from,end,bird.radius));
    assert(!serviceBeamContact(from,to,{x1:bird.from.x,y1:bird.from.y,x2:end.x,y2:end.y,width:bird.radius*2},13));
  }
});

test('The real moving flock can hit once and cannot hit along its path before takeoff',()=>{
  const f=encounter(),{visible,owner,ally}=f,lead=f.birds().find(b=>b.flock===0&&b.order===2)!;
  place(owner,visible.bypass.from);place(ally,lead.from);
  f.step(lead.at-1);assert.deepEqual(f.damage,[]);
  Object.assign(owner,visible.bypass.to);f.step(lead.at);place(owner,visible.bypass.to);
  f.step(lead.at+10);
  assert.deepEqual(f.damage,[{id:ally.id,amount:12,at:lead.at}]);
  assert(f.birds().some(b=>b.id===lead.id&&distance(b,lead.from)>30));
});

test('Owned damage to the intact perch dismisses only the queued third flock',()=>{
  for(const form of ['normal','brutal','crazed'] as const){
    const f=encounter(form),{perch,crow,visible,owner,context}=f;
    const before=f.birds().map(b=>b.id),third=f.birds().filter(b=>b.flock===2).map(b=>b.id);
    assert.equal(crow.hit(perch.id+100,80,context.tick,owner.id),0);
    assert.equal(crow.hit(perch.id,80,context.tick),0);
    assert.equal(crow.hit(perch.id,NaN,context.tick,owner.id),0);
    assert.equal(crow.hit(perch.id,20,context.tick,owner.id),20);
    assert.equal(crow.hit(perch.id,1000,context.tick,owner.id),perch.maxHealth-20);
    assert.equal(crow.hit(perch.id,12,context.tick,owner.id),0);
    assert.deepEqual(f.birds().map(b=>b.id),before.filter(id=>!third.includes(id)));
    assert(f.flight()?.scattered&&!f.opening());
    f.step(context.tick+1);
    const open=f.opening();assert(open&&open.flight===visible.id&&open.player===owner.id);
    assert.equal(open.until-open.at,ticks(crowRules.opening));
    assert.equal(crow.multiplier(context.tick),form==='normal'?1.48:1.59);
    assert.equal(crow.multiplier(open.until),1);
    if(visible.reserveAt){f.step(visible.reserveAt);assert(f.birds().some(b=>b.flock===3&&distance(b,b.from)>0));}
  }
});

test('A late attack leaves a launched third flock in play and cannot open the boss',()=>{
  const f=encounter('brutal'),{perch,visible,crow,owner}=f;
  f.step(visible.gatherAt);
  assert.deepEqual(crow.weakPoints(),[]);
  assert.equal(crow.hit(perch.id,100,visible.gatherAt,owner.id),0);
  assert(f.birds().some(b=>b.flock===2&&distance(b,b.from)>0));
  assert(!f.opening());
});

test('Paused motion and phase cleanup preserve neither damage nor a stale opening',()=>{
  const f=encounter('crazed'),{perch,crow,context,owner}=f;
  const at=f.birds()[0].at;
  f.step(at-1);const before=f.birds();
  context.tick=at;context.paused=true;crow.step(context);
  assert.deepEqual(f.birds(),before);
  context.paused=false;crow.step(context);
  assert.notDeepEqual(f.birds(),before);
  assert(crow.hit(perch.id,999,context.tick,owner.id));
  crow.reset(false);f.step(context.tick+1);
  assert.deepEqual(crow.weakPoints(),[]);assert.deepEqual(crow.cues(),[]);assert.equal(crow.multiplier(context.tick),1);
});

test('The Hellish Ossuary can fit the five-bird groups and a separate route without cutting through lava',()=>{
  const f=encounter('crazed'),arena=runtimeArena('ossuary-works','hellish');
  const floor={...f.context,boss:arena.bossSpawn,bounds:arena.bounds,obstacles:arena.obstacles,hazardCircles:arena.lavaPits};
  const plan=planCrowFlight(floor,arena.playerSpawn,1);assert(plan);
  assert.deepEqual(plan.groups.map(group=>group.length),[5,5,5,5]);
  assert(plan.groups.flat().every(trail=>clearCaliperFloor(floor,trail.from,trail.to,8)));
});

test('The presentation exposes flock order, audio cues and an accessible perch hint',()=>{
  const f=encounter('crazed'),{visible}=f;
  assert.match(crowGuide('en'),/green path.*marked perch/i);
  assert.match(crowHint('en',f.context.tick,f.crow.cues()),/before the third flock/);
  f.step(f.birds()[0].at);
  assert.equal(crowFrame(f.crow.cues(),f.context.tick,false),5);
  assert.equal(crowFrame(f.crow.cues(),f.context.tick,true),0);
  f.step(visible.reserveAt!);
  assert(f.sounds.includes('crow-warn')&&f.sounds.includes('crow-reserve')&&f.sounds.every(isBellSound));
});
