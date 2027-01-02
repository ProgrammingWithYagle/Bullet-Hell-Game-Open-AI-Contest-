import assert from 'node:assert/strict';
import test from 'node:test';
import { clearCaliperFloor } from '../src/shared/anatomist-floor.ts';
import type { SignatureContext } from '../src/shared/boss-director.ts';
import { distance } from '../src/shared/geometry.ts';
import { hiveFloor, hivePlan, swarmRayContact } from '../src/shared/spore-floor.ts';
import { hiveRules, SporeBeekeeper } from '../src/shared/spore-beekeeper.ts';
import type { Vec } from '../src/shared/protocol.ts';
import { hiveFrame } from '../src/client/spore-presentation.ts';
import { hiveGuide, hiveHint } from '../src/client/spore-text.ts';
import { isBellSound } from '../src/client/bell-sound.ts';

const bounds={x:60,y:60,width:1480,height:880}, origin={x:790,y:275};
function fight(variant:'normal'|'brutal'|'crazed'='normal',phase=0) {
  const hive=new SporeBeekeeper(), p={id:'pilot',x:814,y:660,oldX:814,oldY:660,connected:true};
  const shots=new Map<number,{from:Vec;angle:number;speed:number;range:number|undefined;radius:number;at:number}>();
  const removed=new Set<number>(), tones:{key:string;at:number}[]=[];
  let serial=0;
  const c:SignatureContext={bossId:'spore-beekeeper',boss:{...origin},radius:58,tick:0,phase,variant,brutal:variant!=='normal',
    damageScale:1,targets:[p],bounds,obstacles:[],hazardCircles:[],id:()=>++serial,spawnRat:()=>{},damage:()=>{},
    cueSound:key=>tones.push({key,at:c.tick}),
    emitHostile:(from,angle,speed,_damage,radius,range)=>{
      const id=++serial;
      shots.set(id,{from:{x:from.x,y:from.y},angle,speed,radius,range,at:c.tick});
      return id;
    },
    removeHostile:id=>{if(shots.delete(id))removed.add(id);},
  };
  const step=(until:number)=>{while(c.tick<until){c.tick++;hive.step(c);}};
  const score=()=>hive.cues().find(cue=>cue.kind==='district-hive-score');
  const dispatch=()=>hive.cues().filter(cue=>cue.kind==='district-hive-dispatch');
  const volleys=()=>hive.cues().filter(cue=>cue.kind==='district-hive-volley');
  const opening=()=>hive.cues().find(cue=>cue.kind==='district-hive-open');
  const next=()=>{
    for(let n=0;n<490&&!score();n++)step(c.tick+1);
    const row=score();
    assert(row);return row;
  };
  hive.cast(c,p);
  return {hive,c,p,shots,removed,tones,step,score,dispatch,volleys,opening,next};
}

test('Three separated drone routes and all of their clipped rays leave the marked walking lane clear',()=>{
  const f=fight('brutal'), terrain={...f.c,obstacles:[{x:576,y:416,width:97,height:89}],hazardCircles:[{x:1031,y:510,radius:57}]};
  const plan=hivePlan(terrain,f.p,1,false);
  assert(plan&&plan.routes.length===3);
  assert(clearCaliperFloor(terrain,plan.fallback.from,plan.fallback.to,hiveFloor.fallbackPadding));
  for(const route of plan.routes){
    assert(distance(route.from,route.post)>38&&clearCaliperFloor(terrain,route.from,route.post,hiveFloor.droneRadius));
    for(const volley of route.sets)for(const ray of volley){
      assert(clearCaliperFloor(terrain,route.post,ray.to,ray.radius));
      assert(!swarmRayContact(plan.fallback.from,plan.fallback.to,route.post,ray,10));
    }
  }
  assert(plan.routes.some(route=>route.sets[0].some(ray=>swarmRayContact(f.p,f.p,route.post,ray,10))));
});

test('Each drone has real intermediate positions, arrives before the volley and keeps the issued path through a phase change',()=>{
  const f=fight(), score=f.next(), dispatch=f.dispatch();
  assert(distance(origin,f.c.boss)>55&&dispatch.length===3);
  assert(dispatch.some(row=>distance(row.from,row.post)>65));
  f.step(dispatch[0].arrives-10);
  assert(f.hive.weakPoints().every(p=>dispatch.some(row=>row.drone===p.id&&distance(p,row.from)>20&&distance(p,row.post)>20)));
  f.c.phase=2;
  f.p.x+=100;
  f.step(score.at-1);
  assert.deepEqual(f.dispatch(),dispatch);
  assert(f.hive.weakPoints().every(p=>dispatch.some(row=>row.drone===p.id&&distance(p,row.post)<.001)));
  assert(f.shots.size===0);
});

test('Every emitted spore originates on the exact live drone and leaves along the warned vector',()=>{
  const f=fight('brutal'), score=f.next(), volleys=f.volleys();
  assert.equal(volleys.length,6);
  f.step(Math.max(...volleys.map(row=>row.at)));
  assert.equal(f.shots.size,volleys.reduce((sum,row)=>sum+row.rays.length,0));
  for(const flight of f.shots.values()){
    const row=volleys.find(row=>row.at===flight.at&&distance(row,flight.from)<.001);
    assert(row&&row.rays.some(ray=>ray.angle===flight.angle&&ray.range===flight.range&&ray.radius===flight.radius));
    assert(f.hive.weakPoints().some(drone=>drone.id===row.drone&&distance(drone,flight.from)<.001));
    assert.equal(flight.speed,hiveRules.advancedSpeed);
  }
  assert.equal(f.tones.filter(note=>note.key==='hive-swarm').length,6);
  f.step(score.until);
  assert(!f.shots.size&&!f.hive.weakPoints().length);
});

test('Breaking one drone erases only its live IDs and cancels its second volley',()=>{
  const f=fight('brutal'), score=f.next(), volleys=f.volleys(), chosen=volleys[0];
  f.step(score.at+17);
  const owned=[...f.shots].filter(([,shot])=>distance(chosen,shot.from)<.001).map(([id])=>id);
  const others=[...f.shots.keys()].filter(id=>!owned.includes(id));
  assert(owned.length&&others.length);
  const target=f.hive.weakPoints().find(drone=>drone.id===chosen.drone);
  assert(target);
  f.hive.hit(target.id,target.health,f.c.tick);
  assert(f.hive.hasLostShots());
  f.hive.cleanup(f.c);
  assert.deepEqual([...f.removed],owned);
  assert(others.every(id=>f.shots.has(id)));
  const after=f.volleys();
  assert(after.every(cue=>cue.vacant===(cue.drone===chosen.drone)));
  assert.deepEqual(f.score(),score);
  f.step(Math.max(...after.map(row=>row.at)));
  assert([...f.shots.values()].every(shot=>distance(chosen,shot.from)>.001));
});

test('One real drone break creates a single finite team opening even when three drones are destroyed',()=>{
  for(const variant of ['normal','brutal','crazed'] as const){
    const f=fight(variant,3), score=f.next(), targets=f.hive.weakPoints();
    const [first]=targets;
    f.hive.hit(first.id,first.health-1,f.c.tick);
    assert(!f.volleys().some(cue=>cue.vacant));
    assert.equal(f.hive.hit(first.id,100,f.c.tick),1);
    assert.equal(f.hive.hit(first.id,100,f.c.tick),0);
    for(const other of targets.slice(1))f.hive.hit(other.id,1000,f.c.tick);
    f.step(score.until-1);
    assert(!f.opening());
    f.step(score.until);
    const opening=f.opening();
    assert(opening&&opening.hive===score.id&&opening.drone===first.id);
    assert.equal(opening.until-opening.at,86);
    assert.equal(f.hive.multiplier(opening.at),variant==='normal'?1.41:1.53);
    f.step(opening.until+20);
    assert(!f.hive.busy()&&f.hive.multiplier(f.c.tick)===1);
  }
});

test('An intact advanced swarm may dispatch the reply and reset removes the exact active IDs',()=>{
  const f=fight('crazed',1), score=f.next();
  f.step(score.until);
  for(let n=0;n<420&&!f.score();n++)f.step(f.c.tick+1);
  const reply=f.score();
  assert(reply&&reply.reply&&reply.id!==score.id);
  assert.notDeepEqual(reply.fallback,score.fallback);
  f.step(reply.at+15);
  assert(f.shots.size>0);
  f.hive.reset(false);
  f.step(f.c.tick+1);
  assert(!f.shots.size&&!f.hive.cues().length);
});

test('A changed obstacle cancels only the blocked drone without creating a player-earned opening',()=>{
  const f=fight(), score=f.next(), route=f.dispatch()[0];
  f.c.obstacles.push({x:route.post.x-6,y:route.post.y-6,width:12,height:12});
  f.step(score.at-1);
  assert(!f.hive.weakPoints().some(drone=>drone.id===route.drone));
  assert(f.volleys().find(cue=>cue.drone===route.drone)?.vacant);
  assert(f.hive.weakPoints().length>0);
  f.step(score.until);
  assert(!f.opening());
});

test('The moving posts, release, recovery and localized help have stable cue identities',()=>{
  const f=fight(), score=f.next();
  assert.equal(hiveFrame([score],score.bornAt,true),0);
  assert.equal(hiveFrame([score],score.bornAt,false),3);
  assert.match(hiveHint('en',score.at,[score]),/Break a drone/);
  assert.equal(new Set(['en','ar','bn','de','es','fr','hi','id','ja','ko','pt-BR','ru','ur','zh-Hans','zh-Hant'].map(hiveGuide)).size,15);
  assert(['hive-send','hive-settle','hive-swarm','hive-sever','hive-open'].every(isBellSound));
});
