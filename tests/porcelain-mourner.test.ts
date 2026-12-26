import assert from 'node:assert/strict';
import test from 'node:test';
import type { SignatureContext } from '../src/shared/boss-director.ts';
import { clearCaliperFloor } from '../src/shared/anatomist-floor.ts';
import { distance,segmentRect } from '../src/shared/geometry.ts';
import { clearEarth,earthBox } from '../src/shared/gravedigger-floor.ts';
import { maskFloor,maskRayContact,maskShields,porcelainPlan } from '../src/shared/porcelain-floor.ts';
import { maskRules,PorcelainMourner } from '../src/shared/porcelain-mourner.ts';
import type { Vec } from '../src/shared/protocol.ts';
import { porcelainFrame } from '../src/client/porcelain-presentation.ts';
import { porcelainGuide,porcelainHint } from '../src/client/porcelain-text.ts';
import { isBellSound } from '../src/client/bell-sound.ts';

const origin={x:791,y:306},bounds={x:60,y:58,width:1480,height:884};
function fighter(id:string,x=813,y=646){return {id,x,y,oldX:x,oldY:y,connected:true};}
function place(p:ReturnType<typeof fighter>,point:Vec){Object.assign(p,{...point,oldX:point.x,oldY:point.y});}
function fight(variant:'normal'|'brutal'|'crazed'='normal',phase=0){
  const mourner=new PorcelainMourner(),p=fighter('p'),other=fighter('other',702,753);
  let serial=0;
  const tones:string[]=[],shots:{from:Vec;id:number;angle:number;speed:number;range:number|undefined;tick:number}[]=[];
  const c:SignatureContext={bossId:'porcelain-mourner',boss:{...origin},bounds,radius:58,targets:[p,other],obstacles:[],
    hazardCircles:[],tick:0,phase,variant,brutal:variant!=='normal',damageScale:1,id:()=>++serial,damage:()=>{},spawnRat:()=>{},
    cueSound:key=>tones.push(key),
    emitHostile:(from,angle,speed,_damage,_radius,range)=>{const id=++serial;shots.push({from,id,angle,speed,range,tick:c.tick});return id;}};
  const step=(until:number)=>{while(c.tick<until){c.tick++;mourner.step(c);}};
  const set=()=>mourner.cues().find(row=>row.kind==='district-porcelain-set');
  const opening=()=>mourner.cues().find(row=>row.kind==='district-porcelain-open');
  const fan=()=>mourner.cues().find(row=>row.kind==='district-porcelain-volley');
  const cracks=()=>mourner.cues().filter(row=>row.kind==='district-porcelain-crack');
  const next=()=>{
    for(let n=0;n<470&&!set();n++)step(c.tick+1);
    const cue=set();assert(cue);return cue;
  };
  mourner.cast(c,p);
  return {mourner,p,other,c,tones,shots,step,set,opening,fan,cracks,next};
}

test('Four mask paths and all fixed rays fit terrain while the lead mask actually intercepts its marked shadow',()=>{
  const f=fight('brutal'),floor={...f.c,obstacles:[{x:593,y:422,width:101,height:96}],hazardCircles:[{x:1115,y:615,radius:54}]};
  const plan=porcelainPlan(floor,f.p,1);assert(plan&&plan.tracks.length===4&&plan.splits.length===4);
  assert(distance(plan.tracks[0].from,plan.tracks[0].to)>20);
  assert(plan.tracks.every(row=>clearEarth(floor,row.from,row.to,row)));
  const lead=plan.tracks[plan.cover],cover=earthBox(lead.to,lead);
  assert(plan.fan.every(ray=>clearCaliperFloor(floor,plan.source,ray.to,ray.radius)&&
    (!maskRayContact(plan.shadow,plan.shadow,plan.source,ray,19)||segmentRect(plan.source,ray.to,cover,ray.radius)!==null)));
  assert(clearCaliperFloor(floor,plan.shadow,plan.exit,13));
  assert(clearCaliperFloor(floor,plan.exit,floor.boss,3));
  assert(plan.fan.every(ray=>maskShields(plan.shadow,plan.exit,plan.source,ray,lead,19)));
  assert(plan.splits.every((rays,i)=>rays.every(ray=>!maskRayContact(plan.exit,plan.exit,plan.tracks[i].to,ray,15))));
  assert(plan.splits.every((rays,i)=>rays.every(ray=>clearCaliperFloor(floor,plan.tracks[i].to,ray.to,ray.radius))));
});

test('Moving masks expose attackable geometry only after placing and stop shots against the swept footprint',()=>{
  const f=fight(),set=f.next(),marks=f.mourner.cues().filter(row=>row.kind==='district-porcelain-route');
  const lead=marks.find(row=>row.piece===set.cover);assert(lead);
  assert(!f.mourner.weakPoints().length);
  assert.equal(f.mourner.hit(set.cover,65,f.c.tick,f.c.boss,f.p.id),0);
  assert.equal(f.mourner.coverContact(lead.from,lead.from,6,f.c.tick),undefined);
  f.step(set.at);
  const body=f.mourner.weakPoints().find(row=>row.id===set.cover);assert(body);
  assert(distance({x:body.oldX,y:body.oldY},body)>0);
  assert.equal(f.mourner.coverContact(lead.from,lead.from,6,f.c.tick)?.piece,set.cover);
  f.step(lead.until);
  assert(distance(f.mourner.weakPoints().find(row=>row.id===set.cover)!,lead.to)<.001);
});

test('A real lead-mask block protects the same living player and gives one longer team opening',()=>{
  for(const variant of ['normal','brutal','crazed'] as const){
    const f=fight(variant),set=f.next(),fan=f.fan();assert(fan);
    place(f.p,set.shadow);
    f.step(fan.at);
    const ray=fan.rays.find(ray=>maskRayContact(set.shadow,set.shadow,fan,ray,9));assert(ray);
    const shot=f.shots.find(shot=>shot.angle===ray.angle);assert(shot);
    const hit=f.mourner.coverContact(fan,ray.to,maskFloor.radius,f.c.tick);
    assert(hit?.piece===set.cover);
    f.mourner.block(shot.id,hit.piece,f.c.tick,f.c.boss,f.c.targets);
    const opening=f.opening();assert(opening?.method==='cover'&&opening.player===f.p.id&&opening.id!==set.id&&
      opening.piece===set.cover&&opening.shot===shot.id);
    assert.match(porcelainHint('en',f.c.tick,f.mourner.cues()),/green arrow/);
    assert.equal(opening.until-opening.at,93);
    assert.equal(f.mourner.multiplier(f.c.tick),variant==='normal'?1.43:1.55);
    f.mourner.hit(set.cover,65,f.c.tick,f.c.boss,f.other.id);
    assert.deepEqual(f.opening(),opening);
    f.step(opening.until);
    assert.equal(f.mourner.multiplier(f.c.tick),1);
  }
});

test('An empty mark, wrong mask, unwitnessed shot and retinue cannot claim the cover opening',()=>{
  for(const arrangement of ['empty','wrong-mask','unknown-shot','retinue','disconnected'] as const){
    const f=fight(),set=f.next(),fan=f.fan();assert(fan);
    if(arrangement!=='empty'&&arrangement!=='retinue')place(f.p,set.shadow);
    if(arrangement==='disconnected')f.p.connected=false;
    if(arrangement==='retinue')f.c.targets.push(fighter('retinue:7',set.shadow.x,set.shadow.y));
    f.step(fan.at);
    const ray=fan.rays.find(ray=>maskRayContact(set.shadow,set.shadow,fan,ray,9));assert(ray);
    const shot=f.shots.find(shot=>shot.angle===ray.angle);assert(shot);
    f.mourner.block(arrangement==='unknown-shot'?-1:shot.id,arrangement==='wrong-mask'?set.cover+1:set.cover,
      f.c.tick,f.c.boss,f.c.targets);
    assert(!f.opening(),arrangement);
  }
});

test('Breaking a mask before it cracks removes its box and its own burst while the other three still split',()=>{
  const f=fight('brutal'),set=f.next(),fan=f.fan();assert(fan);
  f.step(set.at+1);
  assert.equal(f.mourner.hit(set.cover,31,f.c.tick,f.c.boss,f.p.id),31);
  assert(!f.opening());
  assert.equal(f.mourner.hit(set.cover,40,f.c.tick,f.c.boss,f.p.id),34);
  const opening=f.opening();assert(opening?.player===f.p.id&&opening.method==='break'&&opening.piece===set.cover&&opening.until-opening.at===66);
  const cracked=f.cracks();
  assert(cracked.find(cue=>cue.piece===set.cover)?.broken);
  assert(f.mourner.weakPoints().every(row=>row.id!==set.cover));
  f.step(set.until);
  for(const row of cracked){
    const shots=f.shots.filter(shot=>shot.tick===row.until&&distance(shot.from,row)<.01);
    assert.equal(shots.length,row.broken?0:row.rays.length);
  }
});

test('Each crack warns for 45 ticks and late advanced forms can answer with one fresh set',()=>{
  const f=fight('crazed',2),set=f.next(),rows=f.cracks();
  assert(rows.every((row,index)=>row.until-row.at===45&&row.at===set.spreadAt+index*7));
  f.c.phase=3;
  f.step(set.spreadAt-1);
  assert.deepEqual(f.cracks(),rows);
  f.step(set.until);
  const reply=f.next();
  assert(reply.reply&&reply.id!==set.id);
  f.step(reply.until+30);
  assert(!f.mourner.busy());
  f.mourner.reset(true);
  assert(!f.mourner.cues().length);
});

test('Localized instructions and the cover frame change at actual warning and repair boundaries',()=>{
  const f=fight(),set=f.next();
  assert.equal(porcelainFrame([set],set.bornAt,false),3);
  assert.equal(porcelainFrame([set],set.bornAt,true),0);
  assert.match(porcelainHint('en',set.bornAt,[set]),/green mark/);
  assert.match(porcelainHint('en',set.spreadAt,f.mourner.cues()),/cracking/);
  assert.equal(new Set(['en','ar','bn','de','es','fr','hi','id','ja','ko','pt-BR','ru','ur','zh-Hans','zh-Hant']
    .map(porcelainGuide)).size,15);
  assert(['porcelain-set','porcelain-burst','porcelain-cover','porcelain-crack','porcelain-open'].every(isBellSound));
  assert.equal(maskRules.crackWarning,1.5);
});
