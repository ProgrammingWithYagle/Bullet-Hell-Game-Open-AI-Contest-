import assert from 'node:assert/strict';
import test from 'node:test';
import type { SignatureContext } from '../src/shared/boss-director.ts';
import { CanalDiver, canalRules } from '../src/shared/canal-diver.ts';
import { canalFloor, canalLength, canalPoint, canalRoute, clearCanalFloor } from '../src/shared/canal-floor.ts';
import { distance } from '../src/shared/geometry.ts';
import type { Vec } from '../src/shared/protocol.ts';
import { canalFrame } from '../src/client/canal-presentation.ts';
import { canalGuide, canalHint } from '../src/client/canal-text.ts';
import { isBellSound } from '../src/client/bell-sound.ts';

const bounds={x:82,y:66,width:1436,height:866};
const home={x:787,y:268}, actorHome={x:813,y:611};
const actor=(id:string)=>({id,...actorHome,oldX:actorHome.x,oldY:actorHome.y,connected:true});
const place=(p:ReturnType<typeof actor>,at:Vec,from=at)=>Object.assign(p,{x:at.x,y:at.y,oldX:from.x,oldY:from.y});
function fight(variant:'normal'|'brutal'|'crazed'='normal',phase=0, origin=home, survivor=actorHome){
  const diver=new CanalDiver(), p=actor('lead'), ally=actor('bank');
  place(p,survivor); place(ally,{x:309,y:704});
  const hits:{id:string;damage:number}[]=[], sound:string[]=[];
  let serial=0;
  const c:SignatureContext={bossId:'canal-diver',boss:{...origin},radius:58,tick:0,phase,variant,brutal:variant!=='normal',
    damageScale:1,targets:[p,ally],bounds,obstacles:[],hazardCircles:[],id:()=>++serial,
    spawnRat:()=>{},damage:(id,damage)=>hits.push({id,damage}),cueSound:key=>sound.push(key)};
  const step=(until:number)=>{while(c.tick<until){c.tick++;diver.step(c);}};
  const wake=()=>diver.cues().find(cue=>cue.kind==='district-canal-dive');
  const mark=()=>diver.cues().find(cue=>cue.kind==='district-canal-surface');
  const recovery=()=>diver.cues().find(cue=>cue.kind==='district-canal-open');
  diver.cast(c,p);
  return {diver,c,p,ally,hits,sound,step,wake,mark,recovery};
}

test('A real wake and both decoys fit clear floor with separate pool footprints',()=>{
  const f=fight(), floor={...f.c,hazardCircles:[{x:953,y:484,radius:52}],obstacles:[{x:751,y:425,width:136,height:74}]};
  const route=canalRoute(floor,f.p,1,false);
  assert(route);
  assert.equal(route.pools.length,3);
  assert.equal(route.pools.filter(pool=>pool.actual).length,1);
  assert.equal(canalLength(route.points),route.length);
  assert(distance(canalPoint(route.points,route.length),route.pools.find(pool=>pool.actual)!)<.001);
  for(const [index,to] of route.points.slice(1).entries()) assert(clearCanalFloor(floor,route.points[index],to,f.c.radius));
  for(const [index,pool] of route.pools.entries()){
    assert(clearCanalFloor(floor,pool,pool,pool.radius));
    for(const other of route.pools.slice(index+1)) assert(distance(pool,other)>pool.radius+other.radius);
  }
  assert(clearCanalFloor(floor,route.float,route.float,canalFloor.floatRadius));
});

test('A distant Diver wades on legal surface floor before committing to a dive',()=>{
  const f=fight('normal',0,{x:1243,y:274},{x:236,y:775});
  assert(f.diver.cues().some(cue=>cue.kind==='district-canal-wade'));
  let travel=0;
  for(let time=0;time<260&&!f.wake();time++){
    const before={...f.c.boss}; f.step(f.c.tick+1);
    assert(!f.diver.submerged);
    const step=distance(before,f.c.boss);
    if(step>0) assert(clearCanalFloor(f.c,before,f.c.boss,f.c.radius));
    travel+=step;
  }
  assert(f.wake()&&travel>210);
});

test('The swimming body advances through every part of the announced route and remains untargetable underwater',()=>{
  const f=fight(), dive=f.wake(), surface=f.mark();
  assert(dive&&surface&&dive.until===surface.at);
  f.step(dive.at-1);
  assert(!f.diver.submerged && distance(f.c.boss,dive.points[0])===0);
  for(let t=dive.at;t<dive.until;t++){
    const before={...f.c.boss}; f.step(t);
    assert(f.diver.submerged && f.diver.multiplier(t)===0);
    assert(distance(before,f.c.boss)<10);
    const expected=canalPoint(dive.points,dive.length*Math.min(1,(t-dive.at+1)/(dive.until-dive.at)));
    assert(distance(expected,f.c.boss)<.001);
  }
  f.step(surface.at);
  assert(!f.diver.submerged && distance(f.c.boss,surface)<.001 && f.diver.multiplier(f.c.tick)===1);
});

test('Surfacing makes one swept wash hit and a survivor already outside takes no damage',()=>{
  const f=fight(), mark=f.mark()!;
  const left={x:mark.x-mark.radius-22,y:mark.y}, right={x:mark.x+mark.radius+22,y:mark.y};
  place(f.p,left);place(f.ally,right);
  f.step(mark.at-1);
  place(f.p,right,left);
  f.step(mark.at);
  place(f.p,mark);
  f.step(mark.until);
  assert.deepEqual(f.hits,[{id:f.p.id,damage:18}]);
  assert.equal(f.recovery()?.multiplier,1.13);
  assert.equal(f.recovery()!.until-f.recovery()!.at,120);
});

test('Only the live float accepts a hit and cutting it cancels its wash and the next deep pass',()=>{
  const f=fight('crazed',2), mark=f.mark()!, dive=f.wake()!;
  const falsePool=f.diver.cues().find(cue=>cue.kind==='district-canal-pool'&&!cue.actual)!;
  f.step(dive.at);
  assert.deepEqual(f.diver.weakPoints(),[]);
  assert.equal(f.diver.hit(mark.float,100,f.c.tick),0);
  place(f.p,mark);
  f.step(dive.at+7);
  const [float]=f.diver.weakPoints();
  assert(float&&float.id===mark.float&&float.health===canalRules.advancedFloatHealth);
  assert.equal(f.diver.hit(falsePool.id,100,f.c.tick),0);
  assert.equal(f.diver.hit(float.id,30,f.c.tick),30);
  assert(!f.mark()?.broken);
  assert.equal(f.diver.hit(float.id,100,f.c.tick),40);
  assert(f.mark()?.broken);
  f.step(mark.until+18);
  assert(!f.hits.length&&!f.wake());
  const opening=f.recovery();
  assert(opening?.broken);
  assert.equal(opening.multiplier,1.49);
  assert.equal(opening.until-opening.at,134);
  assert(f.sound.includes('canal-cut') && !f.sound.includes('canal-surface'));
  assert.equal(f.diver.hit(float.id,10,f.c.tick),0);
});

test('Crazed’s later return commits a second real wake and separately warned surfacing',()=>{
  const f=fight('crazed',2), first=f.mark()!;
  f.c.phase=0;
  f.step(first.until+18);
  const second=f.mark(), wake=f.wake();
  assert(second&&wake&&wake.returning&&first.until<second.bornAt);
  assert(second.float!==first.float&&distance(first,second)>85);
  assert(distance(wake.points[0],first)<.001);
  assert(wake.until-wake.at>=50);
});

test('The real float and recovery remain readable with reduced motion and all authored copy',()=>{
  const f=fight(), dive=f.wake()!;
  f.step(dive.at+8);
  const cues=f.diver.cues();
  assert.match(canalHint('en',f.c.tick,cues),/Shoot the float/);
  assert.equal(canalFrame(cues,f.c.tick,true),0);
  assert.equal(canalFrame(cues,f.c.tick,false),4);
  const locales=['en','ar','bn','de','es','fr','hi','id','ja','ko','pt-BR','ru','ur','zh-Hans','zh-Hant'];
  assert.equal(new Set(locales.map(canalGuide)).size,15);
  assert(['canal-dive','canal-warning','canal-surface','canal-cut'].every(isBellSound));
});
