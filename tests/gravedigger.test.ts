import assert from 'node:assert/strict';
import test from 'node:test';
import type { SignatureContext } from '../src/shared/boss-director.ts';
import { clearEarth, clearGraveLane, digRules, earthBox, earthPosition, ridgePlan } from '../src/shared/gravedigger-floor.ts';
import { Gravedigger } from '../src/shared/gravedigger.ts';
import { distance, segmentRect } from '../src/shared/geometry.ts';
import type { Vec } from '../src/shared/protocol.ts';
import { gravediggerFrame } from '../src/client/gravedigger-presentation.ts';
import { gravediggerGuide, gravediggerHint } from '../src/client/gravedigger-text.ts';
import { isBellSound } from '../src/client/bell-sound.ts';

const bounds={x:70,y:65,width:1450,height:870}, origin={x:790,y:325};
const actor=(id:string,x=831,y=663)=>({id,x,y,oldX:x,oldY:y,connected:true});
const place=(p:ReturnType<typeof actor>,to:Vec,from=to)=>Object.assign(p,{x:to.x,y:to.y,oldX:from.x,oldY:from.y});
function fight(variant:'normal'|'brutal'|'crazed'='normal',phase=0) {
  const digger=new Gravedigger(), pilot=actor('pilot'), teammate=actor('lookout',621,704);
  const hits:{id:string;damage:number;tick:number}[]=[], tones:{key:string;tick:number}[]=[];
  const shots:{from:Vec;angle:number;speed:number;range:number|undefined;radius:number;tick:number}[]=[];
  let serial=0;
  const c:SignatureContext={bossId:'gravedigger',boss:{...origin},radius:58,tick:0,phase,variant,brutal:variant!=='normal',
    damageScale:1,targets:[pilot,teammate],bounds,obstacles:[],hazardCircles:[],id:()=>++serial,spawnRat:()=>{},
    damage:(id,damage)=>hits.push({id,damage,tick:c.tick}),cueSound:key=>tones.push({key,tick:c.tick}),
    emitHostile:(from,angle,speed,_damage,radius,range)=>shots.push({from,angle,speed,range,radius,tick:c.tick})};
  const step=(until:number)=>{while(c.tick<until){c.tick++;digger.step(c);}};
  const lift=()=>digger.cues().find(cue=>cue.kind==='district-digger-lift');
  const pit=()=>digger.cues().find(cue=>cue.kind==='district-digger-pit');
  const dust=()=>digger.cues().find(cue=>cue.kind==='district-digger-dust');
  const opening=()=>digger.cues().find(cue=>cue.kind==='district-digger-open');
  const nextLift=()=>{
    for(let n=0;n<400&&!lift();n++)step(c.tick+1);
    const cue=lift();
    assert(cue);return cue;
  };
  digger.cast(c,pilot);
  return {digger,c,pilot,teammate,hits,tones,shots,step,lift,pit,dust,opening,nextLift};
}

test('Gravedigger has full swept ridge clearance and legal clipped rays on obstructed floor',()=>{
  const f=fight(), floor={...f.c,obstacles:[{x:925,y:413,width:135,height:87}],hazardCircles:[{x:673,y:584,radius:49}]};
  const plan=ridgePlan(floor,f.pilot,false,1);
  assert(plan&&plan.rays.length>=3&&plan.exits.length);
  assert(clearEarth(floor,plan.from,plan.to,plan));
  assert(clearEarth(floor,plan.landing,plan.landing,plan.landing));
  for(const exit of plan.exits)assert(clearGraveLane(floor,exit.from,exit.to,10));
  for(const ray of plan.rays)assert(clearGraveLane(floor,plan.source,ray.to,ray.radius));
  const bad={...floor,obstacles:[earthBox(plan.from,plan)]};
  assert(!clearEarth(bad,plan.from,plan.to,plan));
});

test('The warned ridge is physically absent until lift and catches the dust along the swept footprint',()=>{
  const f=fight(), walk=f.digger.cues().find(row=>row.kind==='district-digger-walk'), lift=f.nextLift(), dust=f.dust();
  assert(walk&&dust&&distance(origin,f.c.boss)>55);
  assert.equal(lift.at-lift.bornAt,47);
  f.step(lift.at-1);
  assert.equal(f.digger.coverContact(lift.from,lift.from,1),null);
  assert.equal(f.digger.weakPoints().length,0);
  f.step(lift.at);
  const ridge=f.digger.weakPoints()[0];
  assert.equal(ridge.id,lift.ridge);
  assert.equal(f.digger.coverContact(lift.from,lift.from,1),0);
  f.step(dust.at-1);
  assert.equal(f.shots.length,0);
  f.step(dust.at);
  assert.equal(f.shots.length,dust.rays.length);
  assert(distance(ridge,lift.from)>20);
  assert(f.shots.every(shot=>shot.tick===dust.at&&shot.speed===digRules.dustSpeed));
  const caught=new Set<number>();
  for(let tick=dust.at;tick<dust.until;tick++){
    f.step(tick);
    for(const [index,ray] of dust.rays.entries()){
      const fraction=(tick-dust.at)*dust.speed/(30*ray.range);
      if(fraction>=1)continue;
      if(f.digger.coverContact(earthPosition(dust,ray.to,fraction),
        earthPosition(dust,ray.to,fraction+dust.speed/(30*ray.range)),ray.radius)!==null)caught.add(index);
    }
  }
  assert(caught.size>=2&&caught.size<dust.rays.length);
});

test('A real collapse remains attached to the exact frozen destination and hits once per body',()=>{
  const f=fight(), lift=f.nextLift(), pit=f.pit();
  assert(pit&&pit.ridge===lift.ridge&&distance(lift.to,pit)<.001);
  assert.equal(pit.at-pit.warnAt,45);
  assert.equal(pit.until-pit.at,90);
  place(f.pilot,pit);
  const exit=pit.exits[0];
  place(f.teammate,exit.from);
  f.step(pit.at-2);
  assert.equal(distance(f.digger.weakPoints()[0],pit),0);
  assert.deepEqual(f.pit(),pit);
  place(f.teammate,exit.to,exit.from);
  f.step(pit.at-1);
  place(f.teammate,exit.to);
  assert.equal(f.hits.length,0);
  f.step(pit.at+45);
  assert.equal(f.digger.weakPoints().length,0);
  assert.deepEqual(f.hits,[{id:f.pilot.id,damage:digRules.pitDamage,tick:pit.at}]);
  assert(f.tones.some(tone=>tone.key==='digger-fall'&&tone.tick===pit.at));
});

test('Early or last-tick breaks cancel only the linked collapse and grant a finite opening',()=>{
  for(const [variant,late] of [['normal',false],['brutal',true],['crazed',false]] as const){
    const f=fight(variant,3), lift=f.nextLift(), pit=f.pit(), dust=f.dust();
    assert(pit&&dust);
    f.step(late?pit.at-1:lift.at+3);
    const ridge=f.digger.weakPoints()[0];
    assert.equal(f.digger.hit(ridge.id,ridge.maxHealth-1,f.c.tick),ridge.maxHealth-1);
    assert.equal(f.digger.hit(ridge.id,2,f.c.tick),1);
    assert.equal(f.digger.hit(ridge.id,99,f.c.tick),0);
    assert.equal(f.digger.coverContact(ridge,ridge,2),null);
    assert(!f.pit());
    if(!late)assert(f.dust());
    f.step(f.c.tick+1);
    const opening=f.opening();
    assert(opening&&opening.ridge===ridge.id&&opening.at>dust.at&&opening.until-opening.at===84);
    assert.equal(f.digger.multiplier(opening.at-1),1);
    assert.equal(f.digger.multiplier(opening.at),variant==='normal'?1.39:1.49);
    f.step(Math.max(pit.until,opening.until)+7);
    assert.equal(f.digger.multiplier(f.c.tick),1);
    assert(!f.hits.length&&!f.pit()&&!f.lift());
    assert(f.shots.length&&f.tones.some(row=>row.key==='digger-open'));
  }
});

test('The warned score persists through transformed health and only an intact advanced collapse can repeat',()=>{
  for(const [variant,phase,reply] of [['normal',2,false],['brutal',2,false],['brutal',3,true],['crazed',1,true]] as const){
    const f=fight(variant,phase), first=f.nextLift(), pit=f.pit();
    assert(pit);
    f.c.phase=3;
    f.step(first.at+2);
    assert.deepEqual(f.lift(),first);
    f.step(pit.until);
    for(let n=0;n<195&&!f.lift();n++)f.step(f.c.tick+1);
    assert.equal(Boolean(f.lift()),reply);
    if(reply)assert(f.lift()?.reply&&f.lift()?.ridge!==first.ridge);
    f.digger.reset(false);
    assert(!f.digger.cues().length&&!f.digger.busy());
  }
});

test('A failed legal route never places a ridge across a changed obstacle',()=>{
  const f=fight(), lift=f.nextLift();
  f.step(lift.at+4);
  const ridge=f.digger.weakPoints()[0];
  f.c.obstacles.push(earthBox(ridge,ridge));
  f.step(f.c.tick+1);
  assert(!f.digger.weakPoints().length&&!f.pit());
  const ray=f.dust()?.rays[0];
  assert(ray);
  f.step(f.dust()!.at);
  assert(f.shots.every(shot=>f.c.obstacles.every(wall=>segmentRect(shot.from,{
    x:shot.from.x+Math.cos(shot.angle)*shot.range!,y:shot.from.y+Math.sin(shot.angle)*shot.range!,
  },wall,shot.radius)===null)));
});

test('Ridge help, static warning poses and distinct audio cues follow their authoritative windows',()=>{
  const f=fight(), lift=f.nextLift(), pit=f.pit();
  assert(pit);
  assert.equal(gravediggerFrame([lift],lift.bornAt,true),0);
  assert.equal(gravediggerFrame([lift],lift.bornAt,false),3);
  assert.match(gravediggerHint('en',pit.warnAt,[pit]),/Leave the marked ground/);
  assert.equal(new Set(['en','ar','bn','de','es','fr','hi','id','ja','ko','pt-BR','ru','ur','zh-Hans','zh-Hant']
    .map(gravediggerGuide)).size,15);
  assert(['digger-raise','digger-dust','digger-cover','digger-crumble','digger-fall','digger-open'].every(isBellSound));
});
