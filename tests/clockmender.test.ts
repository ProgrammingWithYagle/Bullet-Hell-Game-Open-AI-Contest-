import assert from 'node:assert/strict';
import test from 'node:test';
import type { SignatureContext } from '../src/shared/boss-director.ts';
import { clearClockFloor,clockPlan,clockSide,crossedClockGate } from '../src/shared/clock-floor.ts';
import { Clockmender,clockRules } from '../src/shared/clockmender.ts';
import { distance } from '../src/shared/geometry.ts';
import type { Vec } from '../src/shared/protocol.ts';
import { clockFrame } from '../src/client/clock-presentation.ts';
import { clockGuide,clockHint } from '../src/client/clock-text.ts';
import { isBellSound } from '../src/client/bell-sound.ts';

const bounds={x:75,y:65,width:1450,height:878};
const origin={x:789,y:313}, started={x:815,y:659};
const actor=(id:string)=>({id,...started,oldX:started.x,oldY:started.y,connected:true});
const place=(p:ReturnType<typeof actor>,to:Vec,from=to)=>Object.assign(p,{x:to.x,y:to.y,oldX:from.x,oldY:from.y});
function fight(variant:'normal'|'brutal'|'crazed'='normal',phase=0) {
  const clock=new Clockmender(), p=actor('hour'), helper=actor('minute');
  place(helper,{x:626,y:717});
  const shots=new Map<number,{angle:number;vx:number;vy:number;emitted:number;from:Vec}>(), tones:{key:string;at:number}[]=[];
  let serial=0;
  const c:SignatureContext={bossId:'clockmender',boss:{...origin},radius:58,tick:0,phase,variant,brutal:variant!=='normal',
    damageScale:1,targets:[p,helper],bounds,obstacles:[],hazardCircles:[],id:()=>++serial,
    spawnRat:()=>{},damage:()=>{},cueSound:key=>tones.push({key,at:c.tick}),
    emitControlled:(start,angle,speed)=>{
      const id=++serial;
      shots.set(id,{angle,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,emitted:c.tick,from:{x:start.x,y:start.y}});
      return id;
    },
    controlShot:(id,vx,vy)=>{
      const shot=shots.get(id);
      if(!shot)return false;
      Object.assign(shot,{vx,vy}); return true;
    },
    removeHostile:id=>{shots.delete(id);},
  };
  const step=(until:number)=>{while(c.tick<until){c.tick++;clock.step(c);}};
  const ring=()=>clock.cues().find(cue=>cue.kind==='district-clock-ring');
  const opening=()=>clock.cues().find(cue=>cue.kind==='district-clock-open');
  const nextRing=()=>{
    for(let n=0;n<240&&!ring();n++)step(c.tick+1);
    const mark=ring();
    assert(mark);return mark;
  };
  clock.cast(c,p);
  return {clock,c,p,helper,shots,tones,step,ring,opening,nextRing};
}

test('The ring chooses a legal crossing framed by two actual rays and clips each ray before terrain',()=>{
  const f=fight();
  const floor={...f.c,obstacles:[{x:894,y:447,width:139,height:82}],hazardCircles:[{x:614,y:416,radius:53}]};
  const plan=clockPlan(floor,f.p,1,false);
  assert(plan&&plan.rays.length>=6);
  assert(clearClockFloor(floor,f.p,plan.gate.outer,8.95)&&clearClockFloor(floor,plan.gate.outer,plan.gate.inner,9));
  assert(crossedClockGate(floor,plan.gate.outer,plan.gate.inner,floor.boss,plan.stopRadius,plan.gate));
  assert(crossedClockGate(floor,plan.gate.inner,plan.gate.outer,floor.boss,plan.stopRadius,plan.gate));
  for(const ray of plan.rays){
    assert(clearClockFloor(floor,floor.boss,ray.end,ray.radius));
    assert(Math.abs(distance(floor.boss,ray.rest)-plan.stopRadius)<.001);
  }
});

test('Clockmender leaves its start point and holds the warned pattern through a phase change',()=>{
  const f=fight('brutal'), ring=f.nextRing();
  assert(distance(origin,ring)>58 && distance(f.c.boss,ring)<.001);
  assert.equal(ring.at-ring.bornAt,44);
  assert.equal(ring.restart-ring.stop,60);
  assert.equal(ring.restart-ring.warningAt,36);
  f.c.phase=3;
  f.step(ring.at-1);
  assert.deepEqual(f.ring(),ring);
  assert(!f.shots.size);
});

test('Every real projectile freezes and restarts with its original velocity and own termination tick',()=>{
  const f=fight(), ring=f.nextRing();
  f.step(ring.at);
  const original=structuredClone(f.shots);
  assert.equal(original.size,ring.rays.length);
  f.step(ring.stop);
  assert.deepEqual([...f.shots.keys()],[...original.keys()]);
  assert([...f.shots.values()].every(ray=>ray.vx===0&&ray.vy===0));
  const [removed]=f.shots.keys();
  f.shots.delete(removed); original.delete(removed);
  f.step(ring.restart);
  assert.deepEqual(f.shots,original);
  assert.deepEqual(f.tones.filter(row=>row.key==='clockmender-tick').map(row=>row.at),
    [ring.warningAt,ring.warningAt+12,ring.warningAt+24]);
  f.step(ring.until);
  assert(!f.shots.size);
});

test('A living survivor can earn one opening by crossing the stationary ring in either direction',()=>{
  for(const outward of [false,true]) {
    const f=fight(), ring=f.nextRing();
    const start=outward?ring.gate.inner:ring.gate.outer, end=outward?ring.gate.outer:ring.gate.inner;
    place(f.p,start);
    f.step(ring.stop+5);
    place(f.p,end,start);
    f.step(f.c.tick+1);
    place(f.p,end);
    f.step(ring.until);
    const opening=f.opening();
    assert(opening&&opening.ring===ring.id);
    assert.equal(opening.until-opening.at,87);
    assert.equal(f.clock.multiplier(opening.at),clockRules.multiplier);
    assert.equal(f.clock.multiplier(opening.until),1);
  }
});

test('Off-gap, early, late, reversed and companion crossings cannot open Clockmender',()=>{
  for(const mode of ['late','early','off','reversed','companion','disconnected','empty'] as const){
    const f=fight(), ring=f.nextRing(), p=mode==='companion'?actor('retinue:12'):f.p;
    if(mode==='companion')f.c.targets.push(p);
    const {inner,outer}=ring.gate;
    const opposite=(point:Vec)=>({x:2*ring.x-point.x,y:2*ring.y-point.y});
    const start=mode==='off'?opposite(outer):outer, end=mode==='off'?opposite(inner):inner;
    place(p,start);
    if(mode==='empty'){f.step(ring.stop-1);f.shots.clear();}
    f.step(mode==='early'?ring.stop-2:mode==='late'?ring.restart-1:ring.stop+5);
    place(p,end,start);
    f.step(f.c.tick+1);
    place(p,end);
    if(mode==='reversed'){place(p,start,end);f.step(f.c.tick+1);place(p,start);}
    if(mode==='disconnected')p.connected=false;
    f.step(ring.until);
    assert(!f.opening(),mode);
  }
});

test('A later Crazed reply changes the gap and a real reset clears all remaining projectiles',()=>{
  const f=fight('crazed',2), first=f.nextRing();
  f.step(first.until+14);
  const reply=f.nextRing();
  assert(reply.reply&&reply.bornAt>first.until&&distance(first,reply)>45);
  assert(distance(first.gate.outer,reply.gate.outer)>60);
  assert(reply.speed!==first.speed&&clockSide(reply.gate.inner,reply,reply.stopRadius)<0);
  f.step(reply.stop);
  assert(f.shots.size);
  f.clock.reset(false);
  f.step(f.c.tick+1);
  assert(!f.shots.size&&!f.clock.cues().length);
});

test('The frozen gate has a static cue, a restart count and distinct authored encounter notes',()=>{
  const f=fight(), ring=f.nextRing();
  assert.match(clockHint('en',ring.stop,[ring]),/Cross through the gap/);
  assert.equal(clockFrame([ring],ring.stop,true),0);
  assert.equal(clockFrame([ring],ring.stop,false),4);
  const locales=['en','ar','bn','de','es','fr','hi','id','ja','ko','pt-BR','ru','ur','zh-Hans','zh-Hant'];
  assert.equal(new Set(locales.map(clockGuide)).size,15);
  assert(['clockmender-wind','clockmender-hold','clockmender-tick','clockmender-restart','clockmender-open'].every(isBellSound));
});
