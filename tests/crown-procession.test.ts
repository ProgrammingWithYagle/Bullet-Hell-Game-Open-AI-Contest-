import test from 'node:test';
import assert from 'node:assert/strict';
import type { SignatureContext } from '../src/shared/boss-director.ts';
import { RaidDirector, type RaidProp } from '../src/shared/raid-director.ts';
import { HZ, idleInput, type BossVariant } from '../src/shared/protocol.ts';
import { Game, data } from '../src/shared/game.ts';
import { distance } from '../src/shared/geometry.ts';
import { clearCaliperFloor } from '../src/shared/anatomist-floor.ts';
import { litterCorner, litterClear, royalCarpet, carpetExit } from '../src/shared/procession-floor.ts';
import { serviceBeamContact } from '../src/shared/service-director.ts';
import { viewOf } from '../src/shared/view.ts';
import { runtimeArena } from '../src/shared/arena-layouts.ts';
import { isBellSound } from '../src/client/bell-sound.ts';
import { processionGuide, processionHint } from '../src/client/procession-text.ts';
import { processionFrame, processionSignals, attendantFrame } from '../src/client/procession-presentation.ts';

const id='crown-procession';
function rehearsal(variant:BossVariant='normal',phase=0,party=1) {
  const raid=new RaidDirector();
  raid.reset(id,true);
  let serial=1;
  const harm:{id:string;damage:number;tick:number}[]=[], sounds:string[]=[];
  const c:SignatureContext={
    tick:0,bossId:id,boss:Object.assign({x:800,y:265},{privateMark:'private-ruler'}),
    radius:58,targets:Array.from({length:party},(_,i)=>{
      const x=690+(i%4)*125,y=692-Math.floor(i/4)*43;
      return {id:'secret-player-'+i,x,y,oldX:x,oldY:y,privateMark:'private-player'};
    }),
    obstacles:[],bounds:{x:0,y:0,width:1600,height:1000},
    damageScale:variant==='normal'?1:2,brutal:variant!=='normal',variant,phase,
    id:()=>serial++,damage:(id,damage)=>harm.push({id,damage,tick:c.tick}),
    cueSound:note=>sounds.push(note),spawnRat:()=>{},
  };
  const cast=()=>raid.cast(c,c.targets[0],{kind:'fan',count:20,speed:150,damage:14,telegraph:1.4,interval:7});
  const step=(to:number)=>{while(c.tick<to){c.tick++;raid.step(c);}};
  const state=()=>processionSignals(raid.cues(),c.tick);
  const props=()=>raid.cues().filter((cue):cue is RaidProp=>cue.kind==='raid-prop'&&cue.role==='attendant');
  assert(cast());
  return {raid,c,cast,step,state,props,harm,sounds};
}

test('All five bodies wait for the call, sweep at 65 px/s and keep the four corners on a single bearing',()=>{
  const f=rehearsal(), w=f.state().walk!, start={x:f.c.boss.x,y:f.c.boss.y};
  assert.equal(w.at,51);assert.equal(w.restAt-w.at,240);assert.equal(w.until-w.restAt,120);
  assert.equal(f.raid.nextSignatureAt,420);
  f.step(w.at-1);assert.equal(distance(start,f.c.boss),0);
  f.step(w.at+20);assert(Math.abs(distance(start,f.c.boss)-21*65/HZ)<1e-6);
  for(const p of f.props()){
    assert.equal(p.health,90);
    assert.equal(distance(p,litterCorner(f.c.boss,p.index)),0);
    assert(Math.abs(distance(p,{x:p.oldX,y:p.oldY})-65/HZ)<1e-6);
  }
});

test('Normal carpets grow from one line into a T then a cross, followed by three axes in the last advanced phase',()=>{
  for(let phase=0;phase<4;phase++){
    const f=rehearsal(phase===3?'brutal':'normal',phase);
    const call=f.state().order!,mark=call.prints[0];
    assert.deepEqual([call.warnAt,call.at,call.until],[0,51,57]);
    assert.equal(mark.carpets.length,[1,2,2,3][phase]);
    const p=f.c.targets[0];
    assert(mark.carpets.every(c=>serviceBeamContact(p,p,c)));
    if(phase===1)assert.equal(distance(p,{x:mark.carpets[1].x1,y:mark.carpets[1].y1}),0);
    if(phase===2)assert(mark.carpets.every(c=>distance(p,{x:c.x1,y:c.y1})>100));
    assert(mark.carpets.every(c=>!serviceBeamContact(mark.exit,mark.exit,c,17)));
    f.step(50);assert.equal(f.harm.length,0);
    f.step(57);assert.deepEqual(f.harm,[{id:p.id,tick:51,damage:phase===3?34:17}]);
  }
});

test('A marked shoulder transfers only capped actual hits and a pre-impact break erases its order',()=>{
  const f=rehearsal(),p=f.props().find(p=>p.active)!;
  assert.equal(f.raid.transfer(p.id),1.5);
  assert.equal(f.raid.hit(p.id,89,0),89);f.step(50);
  assert.equal(f.raid.bodyMultiplier(50),.55);
  assert.equal(f.raid.hit(p.id,10000,50),1);
  assert.equal(f.raid.hit(p.id,1,50),0);
  assert.equal(f.raid.transfer(p.id),0);assert(!f.state().order);
  assert(!f.raid.weakPoints().includes(p));
  assert.equal(attendantFrame(p,f.state().walk,undefined,50,false),7);
  f.step(57);assert.deepEqual(f.harm,[]);
  f.step(62);assert(!f.props().some(q=>q.id===p.id));
  assert.equal(f.raid.bodyMultiplier(199),1.5);
  assert.equal(f.raid.bodyMultiplier(200),.55);
  assert.equal(f.sounds.filter(n=>n==='crown-lower').length,1);
});

test('Dropping an unmarked carrier lowers the throne but leaves the order intact',()=>{
  const f=rehearsal(), p=f.props().find(p=>!p.active)!;
  const w=f.state().walk!, order=structuredClone(f.state().order);
  assert.equal(f.raid.transfer(p.id),0);
  assert.equal(f.raid.hit(p.id,90,0),90);
  const start={...f.c.boss};
  f.step(51);assert.deepEqual(f.state().order,order);
  assert.equal(f.harm[0].tick,51);assert.equal(f.raid.bodyMultiplier(51),1.5);
  f.step(149);assert.equal(distance(start,f.c.boss),0);
  f.step(150);assert(distance(start,f.c.boss)>0);
  assert.equal(w.restAt,291);
});

test('Breaking the first bearer keeps Brutal from calling it back. Crazed still warns its own last word',()=>{
  for(const variant of ['brutal','crazed'] as const){
    const f=rehearsal(variant), first=f.state().order!.bearer;
    f.step(54);assert.equal(f.raid.transfer(first),0);
    f.raid.hit(first,90,54);
    assert.equal(f.harm.length,1);
    f.step(variant==='crazed'?171:216);assert(!f.state().order);
    if(variant==='crazed'){
      f.step(228);
      const last=f.state().order!;
      assert.equal(last.style,'last-word');assert.equal(last.bearer,0);
      assert.equal(last.at-f.c.tick,51);
      for(const leg of f.props())f.raid.hit(leg.id,leg.health,f.c.tick);
      f.step(279);assert.equal(f.harm.at(-1)?.damage,42);
    }
    f.step(291);
    assert.equal(f.sounds.includes('crown-reply'),false);
    assert.equal(f.harm.length,variant==='crazed'?4:3);
  }
});

test('The Brutal reply retains its first bearer and takes a fresh ground lock',()=>{
  const f=rehearsal('brutal'),first=f.state().order!;
  f.step(210);const p=f.c.targets[0];p.oldX=p.x=1185;
  f.step(216);const echo=f.state().order!;
  assert.equal(echo.style,'reply');assert.equal(echo.bearer,first.bearer);
  assert.equal(echo.at-f.c.tick,51);assert.notDeepEqual(first.prints,echo.prints);
  f.step(267);assert.equal(f.harm.at(-1)?.damage,38);
  assert.equal(f.harm.length,4);
});

test('Impact removes transfer, uses swept player contact and rejects a late cancellation',()=>{
  const f=rehearsal(), p=f.c.targets[0], call=f.state().order!;
  f.step(50);const line=call.prints[0].carpets[0];
  const theta=Math.atan2(line.y2-line.y1,line.x2-line.x1)+Math.PI/2;
  const x=p.x,y=p.y;
  p.oldX=x-100*Math.cos(theta);p.oldY=y-100*Math.sin(theta);
  p.x=x+100*Math.cos(theta);p.y=y+100*Math.sin(theta);
  assert(!serviceBeamContact(p,p,line));
  f.step(51);assert.equal(f.harm.length,1);
  assert.equal(f.raid.transfer(call.bearer),0);f.raid.hit(call.bearer,90,51);
  assert(!call.cancelled);f.step(56);assert.equal(f.harm.length,1);
});

test('A late break extends past the scheduled rest. Surviving attendants kneel and release the firing lane',()=>{
  const f=rehearsal(),w=f.state().walk!;
  f.step(290);const p=f.props()[1];f.raid.hit(p.id,p.health,290);
  f.step(291);const at={...f.c.boss};assert.equal(w.until,440);
  assert.equal(f.raid.weakPoints().length,0);
  const survivor=f.props().find(p=>p.health>0)!;
  assert.equal(attendantFrame(survivor,w,undefined,291,false),7);
  assert.equal(f.raid.hit(survivor.id,1000,291),0);
  f.step(439);assert.equal(distance(f.c.boss,at),0);
  assert.equal(f.raid.bodyMultiplier(439),1.5);
  f.step(440);assert.equal(f.raid.bodyMultiplier(440),.55);
  assert.deepEqual(f.raid.cues(),[]);
});

test('A second cast, higher phase or departed target cannot replace a committed route, clock, damage or footprint',()=>{
  const f=rehearsal('normal',0,2);
  const start=structuredClone(f.state());
  f.step(5);f.c.phase=3;f.c.brutal=true;f.c.variant='crazed';f.c.damageScale=5;
  f.c.targets.shift();f.cast();f.step(46);assert.deepEqual(f.state(),start);
  assert(f.props().every(p=>p.maxHealth===108));
  f.step(290);assert.equal(f.sounds.filter(n=>n==='crown-order').length,3);
  assert(f.harm.length>0&&f.harm.every(h=>h.damage===17));
  assert(!f.sounds.includes('crown-last'));
});

test('Cover introduced under one forward shoulder stops the entire litter without rolling the other bodies through it',()=>{
  const f=rehearsal(),w=f.state().walk!, p=f.c.boss;
  const a=Math.atan2(w.endY-p.y,w.endX-p.x),x=Math.cos(a),y=Math.sin(a);
  const first=f.props().sort((a,b)=>x*(b.x-a.x)+y*(b.y-a.y))[0];
  f.c.obstacles.push({x:first.x+70*x-2,y:first.y+70*y-2,width:4,height:4});
  assert(litterClear(f.c,p,p));
  const origin={...p};f.step(190);
  assert(distance(p,origin)>0&&distance(p,origin)<70);
  assert.equal(distance(p,{x:w.endX,y:w.endY}),0);
  assert(litterClear(f.c,origin,p));
});

test('Restricted passages contain every strip, both exits and the whole player body on all four phase shapes',()=>{
  const a=runtimeArena('crown-crypt','normal'), floor={...a,hazardCircles:a.lavaPits};
  const p={x:210.7,y:303.75},other={x:p.x,y:268},eye={x:211.1665,y:-36.25};
  for(const phase of [0,1,2,3]){
    const result=royalCarpet(floor,eye,p,phase,[p,other]);
    assert(result);
    const q=carpetExit(floor,other,result.carpets);
    assert(q);
    for(const c of result.carpets){
      assert(clearCaliperFloor(floor,{x:c.x1,y:c.y1},{x:c.x2,y:c.y2},c.width/2));
      assert(!serviceBeamContact(result.exit,result.exit,c,17.9));
      assert(!serviceBeamContact(q,q,c,17.9));
    }
    assert(clearCaliperFloor(floor,p,result.exit,8.98));
    assert(clearCaliperFloor(floor,other,q,8.98));
  }
});

test('Mixed parties share bounded marks with reachable exits and no player identity, actor object or repeated hit',()=>{
  for(const party of [1,2,3,8,9,16,50]){
    const f=rehearsal('crazed',3,party), order=f.state().order!;
    assert(order.prints.length>=1&&order.prints.length<=(party<3?1:party<9?2:3));
    const lines=order.prints.flatMap(p=>p.carpets);
    for(const p of f.c.targets)assert(carpetExit(f.c,p,lines));
    assert(!/secret-player|privateMark|private-ruler|private-player/.test(JSON.stringify(f.raid.cues())));
    assert.deepEqual(Object.keys(order).sort(),['at','bearer','cancelled','id','kind','prints','style','until','warnAt']);
    for(const q of order.prints){
      assert.deepEqual(Object.keys(q.exit).sort(),['x','y']);
      assert(lines.every(l=>!serviceBeamContact(q.exit,q.exit,l,18)));
    }
    f.step(56);assert(f.harm.length>0);
    assert.equal(new Set(f.harm.map(h=>h.id)).size,f.harm.length);
  }
});

test('Reset removes telegraphs and marked transfers. A new fight can deploy with a new owner',()=>{
  const f=rehearsal(),id=f.state().order!.bearer;
  f.raid.hit(id,27,0);f.raid.reset('crown-procession');
  f.step(120);
  assert.deepEqual(f.raid.cues(),[]);assert.equal(f.raid.transfer(id),0);assert(!f.harm.length);
  f.cast();assert(f.state().order!.bearer!==id);
  f.raid.reset('city-eater',true);
  assert.deepEqual(f.raid.weakPoints(),[]);assert(!f.raid.procession.busy);
});

test('The deployed first bearer and throne both use their real windup, release, channel and recovery poses',()=>{
  const f=rehearsal('crazed'),a=new Set<number>(),b=new Set<number>();
  const p=f.props().find(p=>p.active)!;
  for(const now of [0,21,49,51,55,292]){
    f.step(now);const {order,walk}=f.state();
    a.add(processionFrame(f.raid.cues(),now,false));
    b.add(attendantFrame(p,walk,order,now,false));
    assert.equal(processionFrame(f.raid.cues(),now,true),0);
    assert.equal(attendantFrame(p,walk,order,now,true),now>=291?7:0);
  }
  assert.deepEqual([...a],[1,2,3,4,5,6]);assert.deepEqual([...b],[1,2,3,4,5,7]);
  assert.deepEqual(new Set(f.sounds),new Set(['crown-stamp','crown-order','crown-reply','crown-lift','crown-last','crown-lower']));
  assert(f.sounds.every(isBellSound));
});

test('Fifteen guides distinguish moving off a carpet, interrupting, attacking the exposed ruler and the unstoppable strike',()=>{
  const locales=['en','ar','bn','de','es','fr','hi','id','ja','ko','pt-BR','ru','ur','zh-Hans','zh-Hant'];
  const f=rehearsal('crazed');
  const first=structuredClone(f.raid.cues()), exit=f.state().order!.prints[0].exit, p=f.c.targets[0];
  f.step(228);const last=structuredClone(f.raid.cues());f.step(291);
  assert.equal(new Set(locales.map(processionGuide)).size,15);
  for(const locale of locales){
    const prompts=[processionHint(locale,1,first,p),processionHint(locale,1,first,exit),
      processionHint(locale,228,last,p),processionHint(locale,291,f.raid.cues(),p)];
    assert(prompts.every(s=>s.length>0&&s.length<80));assert.equal(new Set(prompts).size,4);
  }
  assert.equal(processionGuide('constructor'),processionGuide('en'));
});

test('All six arenas retain the five sweeps under normal, extra cover and lava layouts through a full first rest',()=>{
  for(const arena of data.arenas)for(const difficulty of ['baby','normal','hellish'] as const){
    const game=new Game({mode:'raid',arenaSelection:'fixed',openingArenaId:arena.id,difficulty,
      freePlay:{openingBossId:id,variant:'normal'},seed:1523});
    const p=game.addPlayer('s','Courier','soldier');assert(game.start());
    const floor={...game.arena,hazardCircles:game.arena.lavaPits};
    let moved=0,rests=0;
    for(let i=0;i<475;i++){
      p.invulnerableUntil=game.combatTick+2;
      const prev={x:game.boss.x,y:game.boss.y};game.step();game.drainEvents();
      assert(litterClear(floor,prev,game.boss),arena.id);
      moved+=distance(prev,game.boss);
      const cues=game.bossCues(), {walk}=processionSignals(cues,game.combatTick);
      assert(!cues.some(c=>c.kind==='variant-pressure'||c.kind==='brutal-echo'));
      assert.equal(game.warnings.length,0);
      if(walk&&walk.progress){
        rests++;assert.equal(game.director.raids.weakPoints().length,0);
        assert.equal(game.director.raids.bodyMultiplier(game.combatTick),1.5);
      }
    }
    assert(moved>50);assert.equal(rests,120);
  }
});

test('A real Soldier using only primary fire can cancel the first order and deal actual shared throne damage',()=>{
  const g=new Game({mode:'raid',difficulty:'normal',maxPlayers:1,openingArenaId:'gatehouse',arenaSelection:'fixed',
    freePlay:{openingBossId:id},seed:53});
  const p=g.addPlayer('solo','Watch','soldier');
  assert(g.transact(p.id,{kind:'weapon',item:'soldier-1',id:'equip'}).ok);
  assert(g.start());const start=g.boss.health;
  let paid=0, broken=false;
  for(let i=1;i<=111;i++){
    const v=viewOf(g,p.id),now=v.combatTick;
    const bearer=v.bossCues.find((q):q is RaidProp=>q.kind==='raid-prop'&&q.active);
    if(bearer){
      assert.equal(g.director.raids.transfer(bearer.id),1.5);
      paid=Math.max(paid,90-bearer.health);
    }
    assert(g.submitInput(p.id,{...idleInput(),sequence:i,clientTick:now,
      aim:bearer?Math.atan2(bearer.y-p.y,bearer.x-p.x):0,fire:!!bearer}));
    g.step();g.drainEvents();
    if(g.bossCues().some(q=>q.kind==='raid-carpet'&&q.cancelled)){broken=true;break;}
  }
  assert(paid>0&&broken);
  assert(Math.abs(start-g.boss.health-135)<.001);
  assert.equal(g.director.raids.bodyMultiplier(g.combatTick),1.5);
});
