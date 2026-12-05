import assert from 'node:assert/strict';
import test from 'node:test';
import type { SignatureContext } from '../src/shared/boss-director.ts';
import { clearCaliperFloor } from '../src/shared/anatomist-floor.ts';
import { districtMovement, freshTerrain } from '../src/shared/district-director.ts';
import { freezerFloor, freezerPlan, iceRayContact } from '../src/shared/ice-floor.ts';
import { IceCustodian, freezerRules } from '../src/shared/ice-custodian.ts';
import { distance } from '../src/shared/geometry.ts';
import type { Vec } from '../src/shared/protocol.ts';
import { freezerFrame } from '../src/client/ice-presentation.ts';
import { freezerGuide, freezerHint } from '../src/client/ice-text.ts';
import { isBellSound } from '../src/client/bell-sound.ts';

const origin={x:791,y:302}, bounds={x:60,y:58,width:1480,height:884};
function fighter(id:string,x=814,y=656){
  return {id,x,y,oldX:x,oldY:y,connected:true,dashUntil:0,terrain:freshTerrain()};
}
function place(p:ReturnType<typeof fighter>,to:Vec,from=to){Object.assign(p,{x:to.x,y:to.y,oldX:from.x,oldY:from.y});}
function fight(variant:'normal'|'brutal'|'crazed'='normal',phase=0){
  const keeper=new IceCustodian(),p=fighter('driver'),q=fighter('friend',710,753);
  let serial=0;
  const tones:{key:string;tick:number}[]=[],shots:{from:Vec;angle:number;speed:number;range:number|undefined;tick:number}[]=[];
  const c:SignatureContext={bossId:'ice-custodian',boss:{...origin},bounds,radius:58,targets:[p,q],obstacles:[],
    hazardCircles:[],tick:0,phase,variant,brutal:variant!=='normal',damageScale:1,id:()=>++serial,damage:()=>{},spawnRat:()=>{},
    cueSound:key=>tones.push({key,tick:c.tick}),
    emitHostile:(from,angle,speed,_damage,_radius,range)=>{shots.push({from,angle,speed,range,tick:c.tick});}};
  const step=(at:number)=>{while(c.tick<at){c.tick++;keeper.step(c);}};
  const score=()=>keeper.cues().find(cue=>cue.kind==='district-freeze-floor');
  const sprays=()=>keeper.cues().filter(cue=>cue.kind==='district-freeze-spray');
  const opening=()=>keeper.cues().find(cue=>cue.kind==='district-freeze-open');
  const next=()=>{
    for(let n=0;n<490&&!score();n++)step(c.tick+1);
    const mark=score();
    assert(mark);return mark;
  };
  keeper.cast(c,p);
  return {keeper,p,q,c,tones,shots,step,score,sprays,opening,next};
}

function cross(f:ReturnType<typeof fight>,p=f.p){
  const score=f.score();
  assert(score);
  place(p,score.drive.from);
  f.step(score.at);
  for(let n=0;n<28&&!f.score()?.braked;n++){
    const move=districtMovement(f.keeper.cues(),p,p.id,f.c.tick+1,p.terrain,score.drive.direction,false);
    const step={x:(180*score.drive.direction.x+move.x)/30,y:(180*score.drive.direction.y+move.y)/30};
    place(p,{x:p.x+step.x,y:p.y+step.y},p);
    f.step(f.c.tick+1);
  }
}

test('The walk, three ice rectangles, dry lane and clipped rays keep clear of terrain',()=>{
  const f=fight('brutal'), floor={...f.c,obstacles:[{x:642,y:360,width:97,height:100}],hazardCircles:[{x:1092,y:633,radius:54}]};
  const plan=freezerPlan(floor,f.p,1,false);
  assert(plan&&plan.strips.length===3&&plan.waves.length===2);
  assert(clearCaliperFloor(floor,plan.dry.from,plan.dry.to,13));
  assert(clearCaliperFloor(floor,plan.drive.from,plan.drive.to,12));
  for(const group of plan.waves)for(const ray of group){
    assert(clearCaliperFloor(floor,plan.source,ray.to,ray.radius));
    assert(!iceRayContact(plan.dry.from,plan.dry.to,plan.source,ray,13));
  }
});

test('Movement settings use the same bounded drift through warning, active ice, dodge and dry ground',()=>{
  const f=fight(), mark=f.next(), p=f.p, direction=mark.drive.direction;
  place(p,mark.drive.from);
  const move=(now:number,dodging=false)=>districtMovement(f.keeper.cues(),p,p.id,now,p.terrain,direction,dodging);
  assert.equal(Math.hypot(move(mark.at-1).x,p.terrain.iceY),0);
  for(let n=0;n<35;n++)move(mark.at+n);
  assert(Math.abs(Math.hypot(p.terrain.iceX,p.terrain.iceY)-45)<.001);
  assert.deepEqual(move(mark.at+37,true),{x:0,y:0,multiplier:1});
  move(mark.at+38);
  assert(Math.hypot(p.terrain.iceX,p.terrain.iceY)>0);
  place(p,mark.dry.to);
  assert.deepEqual(move(mark.at+39),{x:0,y:0,multiplier:1});
});

test('The brake requires one living player to cross on actual ice momentum and grants an exact opening',()=>{
  for(const variant of ['normal','brutal','crazed'] as const){
    const f=fight(variant,2), mark=f.next();
    assert(distance(f.c.boss,origin)>50);
    cross(f);
    assert(f.score()?.braked);
    assert(!f.opening());
    f.step(mark.until);
    const opening=f.opening();
    assert(opening?.floor===mark.id&&opening.player===f.p.id);
    assert.equal(opening.until-opening.at,92);
    assert.equal(f.keeper.multiplier(opening.at),variant==='normal'?1.4:1.54);
    f.step(opening.until);
    assert.equal(f.keeper.multiplier(f.c.tick),1);
  }
});

test('A late join at the brake, reverse direction, dry reset, dodge and retinue cannot earn the brake',()=>{
  for(const mode of ['shortcut','reverse','dry','dodge','retinue','disconnect'] as const){
    const f=fight(), mark=f.next(), driver=mode==='retinue'?fighter('retinue:5'):f.p, direction=mark.drive.direction;
    if(mode==='retinue')f.c.targets.push(driver);
    if(mode==='disconnect')driver.connected=false;
    const point=(d:number)=>({x:mark.drive.to.x+direction.x*d,y:mark.drive.to.y+direction.y*d});
    place(driver,mode==='shortcut'||mode==='reverse'?point(4):mark.drive.from);
    f.step(mark.at);
    if(mode==='dry'){place(driver,mark.dry.from);f.step(f.c.tick+1);}
    driver.terrain.iceX=mode==='reverse'?-45*direction.x:45*direction.x;
    driver.terrain.iceY=mode==='reverse'?-45*direction.y:45*direction.y;
    if(mode==='dodge')driver.dashUntil=f.c.tick+10;
    place(driver,mode==='reverse'?point(-4):point(3),mode==='reverse'?point(4):point(-7));
    f.step(f.c.tick+1);
    assert(!f.score()?.braked,mode);
  }
});

test('An intact phase change preserves its strips and the shards follow the warned release positions',()=>{
  const f=fight('brutal'), mark=f.next(), sprays=f.sprays();
  assert.equal(mark.at-mark.bornAt,49);
  assert.equal(mark.until-mark.at,126);
  assert.equal(sprays.length,2);
  assert.equal(sprays[0].at-mark.at,15);
  assert.equal(sprays[1].at-sprays[0].at,31);
  f.c.phase=3;
  f.step(sprays[0].at-1);
  assert.deepEqual(f.sprays(),sprays);
  assert(!f.shots.length);
  f.step(sprays[1].at);
  for(const spray of sprays){
    const shots=f.shots.filter(shot=>shot.tick===spray.at);
    assert.equal(shots.length,spray.rays.length);
    assert(shots.every(shot=>distance(shot.from,spray)<.001&&shot.speed===freezerRules.advancedSpeed&&
      spray.rays.some(ray=>ray.angle===shot.angle&&ray.range===shot.range)));
  }
});

test('An unclaimed later advanced set can reply once and reset clears all movement marks',()=>{
  const f=fight('crazed',1), first=f.next();
  f.step(first.until);
  for(let n=0;n<485&&!f.score();n++)f.step(f.c.tick+1);
  const reply=f.score();
  assert(reply?.reply&&reply.id!==first.id);
  assert.notDeepEqual(reply.dry,first.dry);
  f.keeper.reset(false);
  assert(!f.keeper.cues().length&&!f.keeper.busy());
});

test('The ice route, brake help and authored sounds remain distinct with motion or sound reduced',()=>{
  const f=fight(), mark=f.next();
  assert.equal(freezerFrame([mark],mark.bornAt,false),3);
  assert.equal(freezerFrame([mark],mark.bornAt,true),0);
  assert.match(freezerHint('en',mark.at,[mark]),/round mark/);
  cross(f);
  assert.match(freezerHint('en',mark.at,f.keeper.cues()),/brake is down/);
  assert.equal(new Set(['en','ar','bn','de','es','fr','hi','id','ja','ko','pt-BR','ru','ur','zh-Hans','zh-Hant']
    .map(freezerGuide)).size,15);
  assert(['ice-mark','ice-freeze','ice-spray','ice-brake','ice-open'].every(isBellSound));
});
