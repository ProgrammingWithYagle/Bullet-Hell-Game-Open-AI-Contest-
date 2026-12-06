import assert from 'node:assert/strict';
import test from 'node:test';
import type { SignatureContext } from '../src/shared/boss-director.ts';
import { clearCaliperFloor } from '../src/shared/anatomist-floor.ts';
import { chalkFloor,chalkStrokeFits,planChalkCourt } from '../src/shared/chalk-floor.ts';
import { ChalkMagistrate, chalkRules } from '../src/shared/chalk-magistrate.ts';
import { distance } from '../src/shared/geometry.ts';
import { HZ,type Vec } from '../src/shared/protocol.ts';
import { serviceBeamContact } from '../src/shared/service-director.ts';
import { chalkFrame } from '../src/client/chalk-presentation.ts';
import { chalkGuide,chalkHint } from '../src/client/chalk-text.ts';
import { isBellSound } from '../src/client/bell-sound.ts';

const xy=({x,y}:Vec)=>({x,y});
const ticks=(s:number)=>Math.ceil(s*HZ);
const actor=(id:string,x:number,y:number)=>({id,x,y,oldX:x,oldY:y,connected:true,dashUntil:0});
const place=(p:ReturnType<typeof actor>,q:Vec)=>Object.assign(p,{...xy(q),oldX:q.x,oldY:q.y});
function fight(variant:'normal'|'brutal'|'crazed'='normal'){
  const owner=new ChalkMagistrate(),p=actor('p',813,669),q=actor('q',937,636);
  let serial=0;
  const hurt:{player:string;damage:number;tick:number}[]=[],tones:string[]=[];
  const c:SignatureContext={bossId:'chalk-magistrate',boss:{x:796,y:257},radius:58,variant,brutal:variant!=='normal',
    bounds:{x:72,y:61,width:1456,height:878},obstacles:[{x:501,y:384,width:54,height:166}],
    hazardCircles:[{x:1119,y:775,radius:52}],targets:[p,q],interactors:[],
    tick:0,phase:0,damageScale:1,id:()=>++serial,spawnRat:()=>{},cueSound:id=>tones.push(id),
    damage:(player,damage)=>hurt.push({player,damage,tick:c.tick})};
  const step=(until:number)=>{while(c.tick<until){c.tick++;owner.step(c);}};
  const court=()=>owner.cues().find(row=>row.kind==='district-chalk-court');
  const opening=()=>owner.cues().find(row=>row.kind==='district-chalk-open');
  const rulings=()=>owner.cues().filter(row=>row.kind==='district-chalk-ruling');
  const from=xy(c.boss);
  owner.cast(c,p);
  for(let tick=1;tick<360&&!court();tick++)step(tick);
  assert(court());
  return {owner,c,p,q,from,hurt,tones,step,court,opening,rulings};
}

test('The four drawn sides, erased crossing and interior seal each fit the real floor',()=>{
  const f=fight('crazed'),court=f.court()!,{gate,center}=court;
  assert(distance(f.from,f.c.boss)>30);
  assert(court.edges.length===4&&court.eraseAt-court.at===ticks(chalkRules.erase));
  assert(court.wallAt-court.at===ticks(chalkRules.first));
  assert.notDeepEqual(gate.inside,gate.outside);
  assert(clearCaliperFloor(f.c,gate.inside,gate.outside,chalkFloor.crossingClearance));
  assert(clearCaliperFloor(f.c,f.p,gate.inside,8.95));
  assert(clearCaliperFloor(f.c,center,center,court.radius+1));
  assert(court.edges.every(line=>chalkStrokeFits(f.c,line)));
  const beams=f.rulings();
  assert.deepEqual(beams.map(row=>row.beat),[0,0,0,1,2,3]);
  assert(beams.every(row=>chalkStrokeFits(f.c,row)&&!serviceBeamContact(gate.inside,gate.outside,row,13)));
  assert.equal(beams.filter(row=>row.beat===1&&serviceBeamContact(center,center,row)).length,1);
});

test('Walking through the erased edge keeps health while the three live walls really register contact',()=>{
  const f=fight(),court=f.court()!,{gate}=court;
  const wall=f.rulings().find(row=>row.beat===0)!;
  place(f.q,{x:(wall.x1+wall.x2)/2,y:(wall.y1+wall.y2)/2});
  place(f.p,gate.inside);
  f.step(court.wallAt-1);
  assert.equal(f.hurt.length,0);
  Object.assign(f.p,{x:gate.outside.x,y:gate.outside.y});
  f.step(court.wallAt);
  place(f.p,gate.outside);
  f.step(court.lastRulingUntil);
  assert(!f.hurt.some(row=>row.player===f.p.id));
  assert.deepEqual(f.hurt.filter(row=>row.player===f.q.id&&row.tick<court.cutAt),[{player:f.q.id,damage:16,tick:court.wallAt}]);
  assert.equal(f.opening(),undefined);
});

test('Only the appealed center ruling is erased and each advanced reply remains a distinct contact',()=>{
  for(const form of ['normal','brutal','crazed'] as const){
    const f=fight(form),court=f.court()!;
    place(f.q,court.center);f.c.interactors=[f.q.id];
    f.step(court.wallAt-1);assert.equal(f.court()?.held,0);
    f.step(court.wallAt+22);assert.equal(f.court()?.held,23);
    f.step(court.wallAt+23);assert.equal(f.court()?.appellant,f.q.id);
    const rulings=f.rulings(),appealed=rulings.find(row=>row.beat===1)!;
    assert(appealed.skipped&&rulings.filter(row=>row.beat>1).every(row=>!row.skipped));
    f.step(court.cutAt-1);assert(!f.opening());
    f.step(court.cutAt);
    const opening=f.opening();assert(opening?.player===f.q.id&&opening.court===court.id);
    assert.equal(opening.until-opening.at,ticks(chalkRules.opening));
    assert.equal(f.owner.multiplier(f.c.tick),form==='normal'?1.44:1.56);
    assert(!f.hurt.some(row=>row.player===f.q.id));
    f.step(court.lastRulingUntil+1);
    const hits=f.hurt.filter(row=>row.player===f.q.id);
    assert.deepEqual(hits.map(row=>row.tick),rulings.filter(row=>row.beat>1).map(row=>row.at));
    f.step(opening.until);
    assert.equal(f.owner.multiplier(f.c.tick),1);
  }
});

test('Early input, lost aim, handoff, dashes and non-survivors cannot complete one appeal',()=>{
  const f=fight(),court=f.court()!;
  place(f.p,court.center);place(f.q,court.center);
  f.c.interactors=[f.p.id];
  f.step(court.wallAt-1);assert.equal(f.court()?.held,0);
  f.step(court.wallAt+15);assert.equal(f.court()?.held,16);
  f.p.connected=false;f.q.dashUntil=court.wallAt+27;
  f.c.targets.push(actor('retinue:7',court.center.x,court.center.y),actor('decoy:q',court.center.x,court.center.y));
  f.c.interactors=[f.q.id,'retinue:7','decoy:q'];
  f.step(court.wallAt+20);assert.equal(f.court()?.held,0);
  f.step(court.cutAt);
  assert.equal(f.court()?.appellant,undefined);
  assert(!f.rulings().find(row=>row.beat===1)?.skipped);
  assert(f.hurt.some(row=>row.player===f.q.id&&row.tick===court.cutAt));
});

test('The cartographer searches nearby legal shapes and never publishes a crossing covered by terrain',()=>{
  const f=fight(),target={x:777,y:643};
  f.c.obstacles=[{x:698,y:551,width:38,height:202},{x:838,y:570,width:48,height:157}];
  const planned=planChalkCourt(f.c,target,4);assert(planned);
  assert(planned.edges.every(row=>chalkStrokeFits(f.c,row)));
  assert(clearCaliperFloor(f.c,planned.gate.inside,planned.gate.outside,13));
  f.c.obstacles=[{x:690,y:560,width:165,height:166}];
  assert.equal(planChalkCourt(f.c,target,4),undefined);
});

test('Phase reset retires the court and all delayed rulings, with timed cues available in reduced motion',()=>{
  const f=fight('crazed'),court=f.court()!;
  assert.equal(chalkFrame(f.owner.cues(),court.at,true),0);
  assert.equal(chalkFrame(f.owner.cues(),court.wallAt-1,false),4);
  for(const locale of ['en','ar','bn','de','es','fr','hi','id','ja','ko','pt-BR','ru','ur','zh-Hans','zh-Hant']){
    assert(chalkGuide(locale).includes(chalkHint(locale,court.at,f.owner.cues())));
    if(locale!=='en')assert.notEqual(chalkGuide(locale),chalkGuide('en'));
  }
  f.step(court.wallAt);assert.deepEqual(f.tones,['chalk-draw','chalk-erase','chalk-ruling']);
  assert(f.tones.every(isBellSound)&&isBellSound('chalk-appeal')&&isBellSound('chalk-open'));
  f.owner.reset(false);f.step(court.until+40);
  assert.deepEqual(f.owner.cues(),[]);assert.equal(f.owner.multiplier(f.c.tick),1);
});
