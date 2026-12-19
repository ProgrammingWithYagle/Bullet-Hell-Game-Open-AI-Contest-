import assert from 'node:assert/strict';
import test from 'node:test';
import type { SignatureContext } from '../src/shared/boss-director.ts';
import { clearSeamFloor, seamContact, seamFloor, seamLayout } from '../src/shared/seam-floor.ts';
import { seamNeedlePosition, seamRules, WireSeamstress } from '../src/shared/wire-seamstress.ts';
import { distance } from '../src/shared/geometry.ts';
import type { Vec } from '../src/shared/protocol.ts';
import { seamFrame } from '../src/client/seam-presentation.ts';
import { seamGuide, seamHint } from '../src/client/seam-text.ts';
import { isBellSound } from '../src/client/bell-sound.ts';

const bounds={x:70,y:67,width:1450,height:868};
const source={x:790,y:309};
const actor=(id:string,x=821,y=667)=>({id,x,y,oldX:x,oldY:y,connected:true});
const place=(p:ReturnType<typeof actor>,to:Vec,from=to)=>Object.assign(p,{x:to.x,y:to.y,oldX:from.x,oldY:from.y});

function fight(variant:'normal'|'brutal'|'crazed'='normal',phase=0) {
  const seamstress=new WireSeamstress(), p=actor('cutter'), partner=actor('runner',672,673);
  const hits:{id:string;amount:number;tick:number;contact?:string}[]=[], tones:string[]=[];
  let serial=0;
  const c:SignatureContext={bossId:'wire-seamstress',boss:{...source},radius:58,tick:0,phase,variant,brutal:variant!=='normal',
    damageScale:1,targets:[p,partner],bounds,obstacles:[],hazardCircles:[],id:()=>++serial,spawnRat:()=>{},
    damage:(id,amount,contact)=>hits.push({id,amount,contact,tick:c.tick}),cueSound:key=>tones.push(key)};
  const step=(until:number)=>{while(c.tick<until){c.tick++;seamstress.step(c);}};
  const score=()=>seamstress.cues().find(cue=>cue.kind==='district-seam-score');
  const needle=()=>seamstress.cues().find(cue=>cue.kind==='district-seam-needle');
  const wires=()=>seamstress.cues().filter(cue=>cue.kind==='district-seam-wire');
  const opening=()=>seamstress.cues().find(cue=>cue.kind==='district-seam-open');
  const nextScore=()=>{
    for(let n=0;n<250&&!score();n++)step(c.tick+1);
    const next=score();
    assert(next);return next;
  };
  seamstress.cast(c,p);
  return {seamstress,c,p,partner,hits,tones,step,score,needle,wires,opening,nextScore};
}

test('All three anchors, the wires, the gap and the needle use real clear floor',()=>{
  const f=fight(), floor={...f.c,obstacles:[{x:861,y:449,width:124,height:107}],hazardCircles:[{x:611,y:561,radius:48}]};
  const pattern=seamLayout(floor,f.p,1,false);
  assert(pattern);
  assert(seamFloor.gaps.includes(pattern.gate.width as typeof seamFloor.gaps[number]));
  assert(clearSeamFloor(floor,pattern.gate.from,pattern.gate.to,15));
  assert(pattern.anchors.every(p=>clearSeamFloor(floor,p,p,seamFloor.anchorRadius)));
  for(const line of [...pattern.threads.map(row=>({...row,width:seamFloor.wireWidth})),pattern.needle]){
    assert(clearSeamFloor(floor,line.from,line.to,line.width/2));
    assert(!seamContact(pattern.gate.from,pattern.gate.to,line,12));
  }
  assert(seamContact(f.p,f.p,pattern.needle));
});

test('A legal walk precedes each fixed warning and a phase change preserves the current weave',()=>{
  const f=fight('brutal'), walk=f.seamstress.cues().find(cue=>cue.kind==='district-seam-walk');
  assert(walk&&clearSeamFloor(f.c,walk.from,walk.to,f.c.radius));
  const initial=f.nextScore();
  assert(distance(source,initial)>55);
  assert.equal(initial.at-initial.bornAt,54);
  assert.equal(initial.until-initial.at,69);
  const warned=f.seamstress.cues();
  f.c.phase=3;
  place(f.p,{x:805,y:752});
  f.step(initial.at-1);
  assert.deepEqual(f.seamstress.cues(),warned);
  assert.equal(f.hits.length,0);
});

test('The marked crossing is safe while a swept crossing of a live thread hits once per actor',()=>{
  const f=fight(), score=f.nextScore(), wire=f.wires()[0];
  place(f.p,score.gate.from);
  place(f.partner,score.gate.to);
  f.step(score.at+1);
  place(f.p,score.gate.to,score.gate.from);
  f.step(score.at+2);
  assert(!f.hits.some(hit=>hit.id===f.p.id));
  const middle={x:(wire.from.x+wire.to.x)/2,y:(wire.from.y+wire.to.y)/2};
  const length=distance(wire.from,wire.to), dx=(wire.to.y-wire.from.y)*40/length,dy=(wire.from.x-wire.to.x)*40/length;
  const a={x:middle.x+dx,y:middle.y+dy}, b={x:middle.x-dx,y:middle.y-dy};
  place(f.partner,b,a);
  f.step(score.at+3);
  place(f.partner,a,b);
  f.step(score.at+4);
  assert.deepEqual(f.hits.filter(hit=>hit.id===f.partner.id),
    [{id:f.partner.id,amount:seamRules.damage,contact:'direct',tick:score.at+3}]);
});

test('The arrow commits to its warned lane and the needle reaches a stationary pilot at its visible tip',()=>{
  const f=fight(), score=f.nextScore(), needle=f.needle();
  assert(needle&&needle.at>score.at&&needle.until<score.until);
  f.step(needle.at-1);
  assert(!f.hits.some(hit=>hit.id===f.p.id&&hit.amount===seamRules.needleDamage));
  f.step(needle.until);
  const hit=f.hits.find(hit=>hit.id===f.p.id&&hit.amount===seamRules.needleDamage);
  assert(hit&&hit.tick>=needle.at&&hit.tick<needle.until);
  assert(distance(seamNeedlePosition(needle,hit.tick),f.p)<needle.width/2+9+seamRules.needleSpeed/30);
  assert.equal(f.hits.filter(hit=>hit.id===f.p.id&&hit.amount===seamRules.needleDamage).length,1);
  assert(f.tones.includes('seamstress-needle'));
});

test('A broken spool cuts only its wires and gives one timed team opening after the weave ends',()=>{
  for(const variant of ['normal','brutal','crazed'] as const){
    const f=fight(variant,2), score=f.nextScore(), props=f.seamstress.weakPoints();
    const anchor=props[0], before=f.wires();
    assert.equal(f.seamstress.hit(anchor.id,anchor.health-1,f.c.tick),anchor.maxHealth-1);
    assert.deepEqual(f.wires(),before);
    assert.equal(f.seamstress.hit(anchor.id,2,f.c.tick),1);
    assert.equal(f.seamstress.hit(anchor.id,20,f.c.tick),0);
    const after=f.wires();
    assert(after.some(wire=>wire.cut)&&after.some(wire=>!wire.cut));
    assert(after.every(wire=>wire.cut===wire.anchors.includes(anchor.id)));
    f.step(score.until-1);
    assert(!f.opening()&&f.seamstress.multiplier(f.c.tick)===1);
    f.step(score.until);
    const opening=f.opening();
    assert(opening&&opening.score===score.id&&opening.anchor===anchor.id);
    assert.equal(opening.until-opening.at,81);
    assert.equal(f.seamstress.multiplier(opening.at),variant==='normal'?1.36:1.48);
    f.step(opening.until+60);
    assert(!f.score()&&!f.opening()&&f.seamstress.multiplier(f.c.tick)===1);
  }
});

test('Only cutting the firing spool before release cancels its needle',()=>{
  for(const late of [false,true]){
    const f=fight();
    f.nextScore();
    const needle=f.needle();
    assert(needle);
    f.step(needle.at+(late?0:-1));
    const anchor=f.seamstress.weakPoints().find(prop=>prop.id===needle.anchor);
    assert(anchor);
    assert.equal(f.seamstress.hit(anchor.id,140,f.c.tick),anchor.maxHealth);
    assert.equal(f.needle()?.cut,!late);
    f.step(needle.until);
    assert.equal(f.hits.some(hit=>hit.id===f.p.id&&hit.amount===seamRules.needleDamage),late);
  }
});

test('Later Crazed and final Brutal replies have a newly marked gap and reset cleanly',()=>{
  for(const [variant,phase,hasReply] of [['normal',2,false],['brutal',2,false],
    ['brutal',3,true],['crazed',1,true]] as const){
    const f=fight(variant,phase), first=f.nextScore();
    f.step(first.until);
    for(let n=0;n<165&&!f.score();n++)f.step(f.c.tick+1);
    const reply=f.score();
    assert.equal(Boolean(reply),hasReply);
    if(reply){assert(reply.reply&&reply.bornAt>first.until);assert.notDeepEqual(reply.gate,first.gate);}
    f.seamstress.reset(false);
    assert.deepEqual(f.seamstress.cues(),[]);
    assert(!f.seamstress.busy());
  }
});

test('Stationary cues, phase help and sounds are wired to the authored encounter',()=>{
  const f=fight(), score=f.nextScore();
  assert.equal(seamFrame([score],score.bornAt,true),0);
  assert.equal(seamFrame([score],score.bornAt,false),3);
  assert.match(seamHint('en',score.bornAt,[score]),/marked gap/);
  assert.match(seamHint('en',score.at,[score]),/Shoot a spool/);
  const locales=['en','ar','bn','de','es','fr','hi','id','ja','ko','pt-BR','ru','ur','zh-Hans','zh-Hant'];
  assert.equal(new Set(locales.map(seamGuide)).size,15);
  assert(['seamstress-cast','seamstress-drawn','seamstress-needle','seamstress-cut','seamstress-open'].every(isBellSound));
});
