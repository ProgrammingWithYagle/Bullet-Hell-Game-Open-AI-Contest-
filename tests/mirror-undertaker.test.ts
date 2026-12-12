import assert from 'node:assert/strict';
import test from 'node:test';
import type { SignatureContext } from '../src/shared/boss-director.ts';
import { clearCaliperFloor } from '../src/shared/anatomist-floor.ts';
import { distance } from '../src/shared/geometry.ts';
import { mirrorFloor,mirrorLandingClear,mirrorRayContact } from '../src/shared/mirror-floor.ts';
import { MirrorUndertaker,mirrorRules } from '../src/shared/mirror-undertaker.ts';
import { HZ,type Vec } from '../src/shared/protocol.ts';
import { mirrorFrame } from '../src/client/mirror-presentation.ts';
import { mirrorGuide,mirrorHint } from '../src/client/mirror-text.ts';
import { isBellSound } from '../src/client/bell-sound.ts';

const origin={x:790,y:277};
const point=({x,y}:Vec)=>({x,y});
const actor=(id:string,x:number,y:number)=>({id,x,y,oldX:x,oldY:y,connected:true,dashUntil:0});
function fight(variant:'normal'|'brutal'|'crazed'='normal'){
  const owner=new MirrorUndertaker(),p=actor('p',778,629),q=actor('q',873,639),decoy=actor('decoy:p',805,623);
  let serial=0;
  const shots:{from:Vec;angle:number;speed:number;at:number;range:number|undefined}[]=[],tones:string[]=[],warps:Vec[]=[];
  const c:SignatureContext={bossId:'mirror-undertaker',boss:{...origin},radius:58,variant,brutal:variant!=='normal',
    bounds:{x:71,y:66,width:1458,height:864},obstacles:[{x:570,y:350,width:62,height:124}],
    hazardCircles:[{x:1141,y:781,radius:43}],targets:[p,q],aimTargets:[p,q,decoy],
    tick:0,phase:0,damageScale:1,id:()=>++serial,damage:()=>assert.fail('No direct or reflected damage'),spawnRat:()=>{},
    relocateBoss:to=>{warps.push(point(to));Object.assign(c.boss,to);},cueSound:id=>tones.push(id),
    emitHostile:(from,angle,speed,_damage,_radius,range)=>{shots.push({from:point(from),angle,speed,at:c.tick,range});}};
  const step=(until:number)=>{while(c.tick<until){c.tick++;owner.step(c);}};
  const warp=()=>owner.cues().find(row=>row.kind==='district-mirror-warp');
  const opening=()=>owner.cues().find(row=>row.kind==='district-mirror-open');
  const volleys=()=>owner.cues().filter(row=>row.kind==='district-mirror-volley');
  owner.cast(c,p);
  assert(warp());
  return {owner,c,p,q,decoy,shots,tones,warps,step,warp,opening,volleys};
}

test('The disclosed landing, silver mark and green passage fit the floor and each drawn shot path',()=>{
  const f=fight(),warp=f.warp()!,{landing,watch,escape}=warp;
  assert.equal(warp.landAt,Math.ceil(HZ*mirrorRules.tell));
  assert(mirrorLandingClear(f.c,landing));
  assert(clearCaliperFloor(f.c,f.p,watch,8.95)&&clearCaliperFloor(f.c,watch,watch,warp.radius+1));
  assert(clearCaliperFloor(f.c,f.p,escape.from,8.95)&&clearCaliperFloor(f.c,escape.from,escape.to,mirrorFloor.passagePad));
  const first=f.volleys()[0];
  assert.deepEqual(point(first),landing);
  assert(first.rays.length>=3);
  assert(first.rays.some(ray=>mirrorRayContact(watch,watch,landing,ray,9)));
  for(const ray of first.rays){
    assert(clearCaliperFloor(f.c,landing,ray.to,mirrorFloor.shotRadius));
    assert(!mirrorRayContact(escape.from,escape.to,landing,ray,mirrorFloor.passagePad));
  }
});

test('The copy has no body, does not move the real body twice and casts no shot from its old position',()=>{
  const f=fight(),warp=f.warp()!,first=f.volleys()[0];
  f.step(warp.landAt-1);
  assert.deepEqual(f.c.boss,origin);
  assert(!f.owner.cues().some(row=>row.kind==='district-mirror-reflection'));
  f.step(warp.landAt);
  const copy=f.owner.cues().find(row=>row.kind==='district-mirror-reflection');
  assert(copy&&copy.opacity===mirrorRules.opacity&&!('targetId'in copy)&&!('damage'in copy));
  assert.deepEqual(point(copy),origin);
  assert.deepEqual(f.warps,[warp.landing]);
  f.step(first.at);
  assert.equal(f.shots.length,first.rays.length);
  assert(f.shots.every(row=>distance(row.from,warp.landing)<.001&&row.at===first.at));
  f.step(warp.until);
  assert.deepEqual(f.warps,[warp.landing]);
  assert(!f.owner.cues().some(row=>row.kind==='district-mirror-reflection'));
});

test('One connected survivor reads the real landing and only the linked first volley is cut',()=>{
  for(const variant of ['normal','brutal','crazed'] as const){
    const f=fight(variant),warp=f.warp()!;
    f.step(warp.landAt-warp.needed);
    Object.assign(f.q,warp.watch);
    f.step(warp.landAt-1);
    assert.equal(f.warp()?.held,warp.needed-1);
    assert.equal(f.opening(),undefined);
    f.step(warp.landAt);
    const opening=f.opening();assert(opening);
    assert.equal(opening.reader,f.q.id);
    assert.equal(opening.warp,warp.id);
    assert.equal(opening.until-opening.at,Math.ceil(HZ*mirrorRules.opening));
    assert.equal(f.owner.multiplier(f.c.tick),variant==='normal'?1.44:1.55);
    const [first,reply]=f.volleys();
    assert(first.skipped&&first.beat===0);
    f.step(first.at);
    assert.equal(f.shots.length,0);
    if(variant==='normal'){assert.equal(reply,undefined);continue;}
    assert(reply.beat===1&&!reply.skipped);
    assert(reply.at-first.at===Math.ceil(HZ*mirrorRules.answer));
    assert(reply.rays.every(ray=>!mirrorRayContact(warp.escape.from,warp.escape.to,reply,ray,mirrorFloor.passagePad)));
    f.step(reply.at);
    assert.equal(f.shots.length,reply.rays.length);
    assert(f.shots.every(shot=>shot.at===reply.at&&distance(shot.from,warp.landing)<.001));
    f.step(opening.until);assert.equal(f.owner.multiplier(f.c.tick),1);
  }
});

test('Switching bodies, disconnected players, late dash and decoy feet cannot pass the landing read between them',()=>{
  const f=fight(),warp=f.warp()!;
  f.step(warp.landAt-8);Object.assign(f.p,warp.watch);
  f.step(warp.landAt-4);f.p.connected=false;Object.assign(f.q,warp.watch);
  f.q.dashUntil=warp.landAt-1;
  f.c.targets.push({...f.decoy,...warp.watch},actor('retinue:22',warp.watch.x,warp.watch.y));
  f.step(warp.landAt);
  assert.equal(f.opening(),undefined);
  assert.equal(f.volleys()[0].skipped,false);
  assert(f.warp()!.held<warp.needed);
});

test('A blocked landing retires its notice and scheduled shots, and a reset clears the opening',()=>{
  const f=fight('crazed'),warp=f.warp()!;
  f.step(warp.landAt-1);
  f.c.hazardCircles!.push({...warp.landing,radius:15});
  f.step(warp.landAt);
  assert.equal(f.warps.length,0);
  assert.deepEqual(f.owner.cues(),[]);
  f.step(warp.until+150);
  assert.equal(f.shots.length,0);
  const next=fight('crazed'),plan=next.warp()!;
  Object.assign(next.p,plan.watch);next.step(plan.landAt);
  assert(next.opening());
  next.owner.reset(true);
  assert.deepEqual(next.owner.cues(),[]);assert.equal(next.owner.multiplier(next.c.tick),1);
  next.step(plan.until+150);assert.equal(next.shots.length,0);
});

test('The real landing and attack advice remains available with reduced motion in all locale slots',()=>{
  const f=fight('brutal'),warp=f.warp()!;
  assert.equal(mirrorFrame(f.owner.cues(),warp.at,true),0);
  assert.equal(mirrorFrame(f.owner.cues(),warp.landAt-1,false),3);
  for(const locale of ['en','ar','bn','de','es','fr','hi','id','ja','ko','pt-BR','ru','ur','zh-Hans','zh-Hant']){
    assert(mirrorGuide(locale).includes(mirrorHint(locale,warp.at,f.owner.cues())));
    if(locale!=='en')assert.notEqual(mirrorGuide(locale),mirrorGuide('en'));
  }
  Object.assign(f.p,warp.watch);f.step(warp.landAt);
  assert.deepEqual(f.tones,['mirror-tell','mirror-landing','mirror-open']);
  assert(f.tones.every(isBellSound)&&isBellSound('mirror-throw'));
  assert.match(mirrorHint('en',f.c.tick,f.owner.cues()),/marked reply/);
});
