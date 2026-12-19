import assert from 'node:assert/strict';
import test from 'node:test';
import type { SignatureContext } from '../src/shared/boss-director.ts';
import { clearInkFloor, inkFloor, inkPlan, inkStrokeContact, throughInkMouth } from '../src/shared/ink-floor.ts';
import { InkNotary, inkRules } from '../src/shared/ink-notary.ts';
import { distance } from '../src/shared/geometry.ts';
import type { Vec } from '../src/shared/protocol.ts';
import { inkFrame } from '../src/client/ink-presentation.ts';
import { inkGuide, inkHint } from '../src/client/ink-text.ts';
import { isBellSound } from '../src/client/bell-sound.ts';

const bounds={x:70,y:62,width:1460,height:876};
const start={x:791,y:312};
const actor=(id:string,x=805,y=645)=>({id,x,y,oldX:x,oldY:y,connected:true});
const place=(p:ReturnType<typeof actor>,to:Vec,from=to)=>Object.assign(p,{x:to.x,y:to.y,oldX:from.x,oldY:from.y});
const polar=(p:Vec,a:number,r:number)=>({x:p.x+Math.cos(a)*r,y:p.y+Math.sin(a)*r});
function fight(variant:'normal'|'brutal'|'crazed'='normal',phase=0) {
  const notary=new InkNotary(), p=actor('scribe'), partner=actor('partner',599,781);
  const hits:{player:string;amount:number;tick:number}[]=[], notes:{key:string;tick:number}[]=[];
  let serial=0;
  const c:SignatureContext={bossId:'ink-notary',boss:{...start},radius:58,phase,variant,brutal:variant!=='normal',
    tick:0,damageScale:1,targets:[p,partner],bounds,obstacles:[],hazardCircles:[],id:()=>++serial,spawnRat:()=>{},
    damage:(player,amount)=>hits.push({player,amount,tick:c.tick}),cueSound:key=>notes.push({key,tick:c.tick})};
  const step=(tick:number)=>{while(c.tick<tick){c.tick++;notary.step(c);}};
  const diagram=()=>notary.cues().find(cue=>cue.kind==='district-ink-diagram');
  const stamp=()=>notary.cues().find(cue=>cue.kind==='district-ink-signature');
  const opening=()=>notary.cues().find(cue=>cue.kind==='district-ink-open');
  const next=()=>{
    for(let i=0;i<225&&!diagram();i++)step(c.tick+1);
    const row=diagram();
    assert(row);return row;
  };
  notary.cast(c,p);
  return {notary,c,p,partner,hits,notes,step,diagram,stamp,opening,next};
}

test('A clipped spiral retains a full mouth and reachable stamp with walls and lava nearby',()=>{
  const f=fight(),floor={...f.c,obstacles:[{x:920,y:414,width:118,height:113}],hazardCircles:[{x:710,y:740,radius:47}]};
  const plan=inkPlan(floor,f.p,1,false);
  assert(plan&&plan.strokes.length>=13);
  assert(clearInkFloor(floor,plan.mark,plan.mark,35)&&clearInkFloor(floor,plan.blot,plan.blot,plan.blot.radius));
  const exit=polar(plan.center,plan.mouth.angle,plan.mouth.outerRadius+6);
  assert(throughInkMouth(floor,plan.mouth.from,exit,plan.center,plan.mouth));
  for(const stroke of plan.strokes){
    assert(clearInkFloor(floor,stroke.from,stroke.to,stroke.width/2));
    assert(!inkStrokeContact(plan.mouth.from,exit,stroke,11));
  }
});

test('The walker commits its drawing and a transformation cannot move the warned geometry or its ticks',()=>{
  const f=fight('brutal'), first=f.next();
  assert(distance(start,f.c.boss)>53);
  assert.equal(first.drawAt-first.bornAt,29);
  assert.equal(first.setAt-first.drawAt,48);
  assert.equal(first.blotAt-first.setAt,38);
  f.c.phase=3;
  place(f.p,{x:794,y:773});
  f.step(first.setAt-1);
  assert.deepEqual(f.diagram(),first);
  assert(!f.stamp()&&!f.hits.length);
});

test('Leaving while wet avoids the spiral and leaves no carried seal or opening',()=>{
  const f=fight(), plan=f.next();
  place(f.p,plan.mark);
  f.step(plan.drawAt+7);
  const outside=polar(plan.center,plan.mouth.angle,plan.mouth.outerRadius+12);
  place(f.p,outside,plan.mouth.from);
  f.step(plan.setAt-1);
  place(f.p,outside);
  f.step(plan.until+2);
  assert(!f.stamp()&&!f.opening());
  assert(!f.hits.some(hit=>hit.player===f.p.id));
});

test('A living carrier charges a seal, crosses the real mouth and stays outside for the team opening',()=>{
  for(const variant of ['normal','brutal','crazed'] as const){
    const f=fight(variant,2), plan=f.next();
    place(f.p,plan.mark);
    f.step(plan.setAt+14);
    assert.equal(f.stamp()?.progress,15);
    assert(!f.stamp()?.carrying);
    f.step(plan.setAt+15);
    const ready=f.stamp();
    assert(ready?.carrying&&ready.player===f.p.id&&ready.diagram===plan.id);
    assert(ready.x===plan.mark.x&&ready.y===plan.mark.y);
    const outside=polar(plan.center,plan.mouth.angle,plan.mouth.outerRadius+12);
    place(f.p,outside,plan.mouth.from);
    f.step(f.c.tick+1);
    place(f.p,outside);
    assert(!f.stamp());
    f.step(plan.until);
    const earned=f.opening();
    assert(earned&&earned.player===f.p.id&&earned.diagram===plan.id);
    assert.equal(earned.until-earned.at,87);
    assert.equal(f.notary.multiplier(earned.at),variant==='normal'?1.38:1.52);
    f.step(earned.until+10);
    assert.equal(f.notary.multiplier(f.c.tick),1);
  }
});

test('Wrong-side, ink-contact, reversed, disconnected and retinue exits cannot file a seal',()=>{
  for(const mode of ['wrong','ink','reversed','missing','retinue'] as const){
    const f=fight(), plan=f.next(), p=mode==='retinue'?actor('retinue:23'):f.p;
    place(f.p,{x:94,y:96});
    if(mode==='retinue')f.c.targets.push(p);
    place(p,plan.mark);
    f.step(plan.setAt+15);
    if(mode!=='retinue')assert(f.stamp()?.carrying);
    const exit=polar(plan.center,plan.mouth.angle+(mode==='wrong'?1.15:0),plan.mouth.outerRadius+15);
    if(mode==='ink'){
      place(p,plan.blot);
      f.step(plan.blotAt);
      assert(!f.stamp()&&f.hits.some(hit=>hit.player===p.id&&hit.amount===inkRules.blotDamage));
    }
    place(p,exit,plan.mouth.from);
    f.step(f.c.tick+1);
    place(p,exit);
    if(mode==='missing')p.connected=false;
    if(mode==='reversed')place(p,plan.mouth.from,exit);
    f.step(plan.until);
    assert(!f.opening(),mode);
  }
});

test('Strokes are harmless while drawn and swept contact with the active sketch hits a survivor once',()=>{
  const f=fight(), plan=f.next(), stroke=plan.strokes[Math.floor(plan.strokes.length/3)];
  const center={x:(stroke.from.x+stroke.to.x)/2,y:(stroke.from.y+stroke.to.y)/2};
  const a=polar(center,Math.atan2(stroke.to.y-stroke.from.y,stroke.to.x-stroke.from.x)+Math.PI/2,39);
  const b={x:2*center.x-a.x,y:2*center.y-a.y};
  place(f.partner,b,a);
  f.step(plan.setAt-1);
  assert(!f.hits.length);
  f.step(plan.setAt);
  place(f.partner,a,b);
  f.step(plan.setAt+3);
  assert.deepEqual(f.hits.filter(hit=>hit.player===f.partner.id),
    [{player:f.partner.id,amount:inkRules.strokeDamage,tick:plan.setAt}]);
});

test('An unanswered advanced score can reply once with a fresh drawing and reset removes it',()=>{
  for(const [variant,phase,expected] of [['normal',2,false],['brutal',2,false],['brutal',3,true],['crazed',1,true]] as const){
    const f=fight(variant,phase), first=f.next();
    f.step(first.until);
    for(let n=0;n<180&&!f.diagram();n++)f.step(f.c.tick+1);
    assert.equal(Boolean(f.diagram()),expected);
    if(expected){
      assert(f.diagram()?.reply);
      assert.notDeepEqual(f.diagram()?.mouth,first.mouth);
    }
    f.notary.reset(false);
    assert(!f.notary.busy()&&!f.notary.cues().length);
  }
});

test('Ink help and poses use the actual timed cues, with static floor warnings available',()=>{
  const f=fight(), plan=f.next();
  assert.equal(inkFrame([plan],plan.drawAt,true),0);
  assert.equal(inkFrame([plan],plan.drawAt,false),4);
  assert.match(inkHint('en',plan.setAt,[plan]),/Stand in the seal/);
  assert.equal(new Set(['en','ar','bn','de','es','fr','hi','id','ja','ko','pt-BR','ru','ur','zh-Hans','zh-Hant'].map(inkGuide)).size,15);
  assert(['notary-draw','notary-set','notary-carry','notary-blot','notary-open'].every(isBellSound));
});
