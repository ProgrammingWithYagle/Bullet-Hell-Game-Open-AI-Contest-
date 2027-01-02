import assert from 'node:assert/strict';
import test from 'node:test';
import { bellSoundSpecs } from '../src/client/bell-sound.ts';
import { signatureHelp } from '../src/client/extension-ui.ts';
import { drawHeart, drawHeartWheel, drawPumpLine, heartFrame } from '../src/client/heart-presentation.ts';
import { heartGuide, heartHint } from '../src/client/heart-text.ts';
import { clearCaliperFloor } from '../src/shared/anatomist-floor.ts';
import { runtimeArena } from '../src/shared/arena-layouts.ts';
import type { SignatureContext } from '../src/shared/boss-director.ts';
import { Game, data } from '../src/shared/game.ts';
import { distance } from '../src/shared/geometry.ts';
import { pressureBreak, pumpLayout, pumpSize } from '../src/shared/heart-floor.ts';
import { HZ, idleInput, type BossVariant, type Vec } from '../src/shared/protocol.ts';
import { heartRules, type HeartCue } from '../src/shared/quarantine-heart.ts';
import { RaidDirector, type RaidCue, type RaidPad, type RaidLane } from '../src/shared/raid-director.ts';
import { serviceBeamContact } from '../src/shared/service-director.ts';
import { viewOf } from '../src/shared/view.ts';

const bossId='quarantine-heart' as const;
const point=({x,y}:Vec)=>({x,y});
const actor=(id:string,x=800,y=650)=>({id,x,y,oldX:x,oldY:y,connected:true,status:'active'});
type Actor=ReturnType<typeof actor>;
function move(p:Actor,v:Vec){Object.assign(p,{...point(v),oldX:v.x,oldY:v.y});}
const pads=(cues:RaidCue[])=>cues.filter((c):c is RaidPad=>c.kind==='raid-pad');
const hoses=(cues:RaidCue[])=>cues.filter((c):c is RaidLane=>c.kind==='raid-lane');
const waves=(cues:RaidCue[])=>cues.filter((c):c is HeartCue=>c.kind==='raid-heart');
function run(variant:BossVariant='normal',phase=0,players=[actor('first')]) {
  const d=new RaidDirector();
  d.reset(bossId,true);
  const harmed:[number,string,number][]=[], credit:[string|undefined,number][]=[], audio:string[]=[];
  let id=1;
  const c:SignatureContext={
    tick:0,bossId,boss:{x:800,y:260},radius:58,phase,variant,brutal:variant!=='normal',
    targets:players,interactors:[],obstacles:[],bounds:{x:0,y:0,width:1600,height:1000},damageScale:1,
    damage:(who,n)=>harmed.push([c.tick,who,n]),hurtBoss:(n,who)=>credit.push([who,n]),
    cueSound:s=>audio.push(s),id:()=>id++,spawnRat:()=>{},
  };
  const cast=()=>d.cast(c,players[0],{kind:'zone',count:3,speed:150,damage:12,telegraph:1.5,interval:10});
  const step=(to:number)=>{while(c.tick<to){c.tick++;d.step(c);}};
  cast();
  return {d,c,players,harmed,credit,audio,step,cast,initial:d.cues(),cues:()=>d.cues()};
}

test('Heart locks four jets, moves independently and stamps only one swept hit per body',()=>{
  const f=run(), lines=hoses(f.initial), before=point(f.c.boss), p=f.players[0];
  assert.equal(lines.length,4);
  assert.equal(pads(f.initial).length,4);
  for(const line of lines){
    assert.deepEqual([line.x1,line.y1,line.width,line.at,line.until],[800,650,28,48,108]);
    assert(serviceBeamContact(p,p,line,9));
  }
  f.step(47);
  assert(distance(before,f.c.boss)>30);
  assert.equal(f.harmed.length,0);
  Object.assign(p,{x:1020,y:650,oldX:580,oldY:650});
  f.step(48);
  assert.deepEqual(f.harmed,[[48,'first',14]]);
  move(p,{x:800,y:650});
  f.step(107);
  assert.equal(f.harmed.length,1);
  assert.equal(hoses(f.cues()).length,4);
  f.step(108);
  assert.equal(hoses(f.cues()).length,0);
  assert.equal(f.d.heart.busy,true);
  f.step(164);
  assert.equal(f.d.heart.busy,false);
  assert.deepEqual(f.audio,['heart-fill','heart-stream']);
});

test('Heart holds are continuous per survivor and omit identities and authority sets from every cue',()=>{
  const f=run('normal',0,[actor('first'),actor('second'),actor('retinue:11'),actor('decoy:10')]);
  const [p,q]=f.players,wheel=pads(f.initial)[0];
  for(const a of f.players)move(a,wheel);
  f.c.interactors=['first'];f.step(20);
  f.c.interactors=['second'];f.step(21);
  assert.equal(wheel.progress,1);
  q.connected=false;f.step(22);
  assert.equal(wheel.progress,0);
  p.status='downed';f.c.interactors=f.players.map(a=>a.id);f.step(31);
  assert.equal(wheel.progress,0);
  p.status='active';f.step(49);
  f.c.interactors=[];f.step(50);
  assert.equal(wheel.progress,0);
  f.c.interactors=['first'];f.step(94);
  assert.equal(wheel.progress,44);
  assert.doesNotMatch(JSON.stringify(f.cues()),/first|second|retinue|decoy|owner|focus|played|returned/);
  f.step(95);
  assert.deepEqual(f.credit,[['first',120]]);
  assert.equal(f.d.bodyMultiplier(94),1);
  assert.equal(f.d.bodyMultiplier(95),1.5);
  assert.equal(f.d.bodyMultiplier(214),1.5);
  assert.equal(f.d.bodyMultiplier(215),1);
  f.step(220);
  assert.equal(f.credit.length,1);
});

test('Heart two simultaneous wheel turns credit both actors, link exactly once and prune matching replies',()=>{
  const f=run('brutal',2,[actor('first'),actor('second')]);
  const valves=pads(f.initial);
  f.players.forEach((a,i)=>move(a,valves[i]));
  f.c.interactors=['first','second'];f.step(45);
  assert.deepEqual(f.credit,[['first',120],['second',120]]);
  assert.equal(f.audio.filter(s=>s==='heart-turn').length,1);
  assert.equal(f.d.bodyMultiplier(45),1.75);
  assert.deepEqual(hoses(f.cues()).filter(h=>h.disabled).map(h=>h.index),[0,1]);
  const at=point(f.c.boss);
  f.step(120);
  assert.deepEqual(point(f.c.boss),at);
  assert.deepEqual(waves(f.cues()).filter(c=>c.style==='wash').map(c=>c.index),[2,3]);
  assert.equal(f.d.bodyMultiplier(165),1);
  f.step(189);
  assert.deepEqual(waves(f.cues()).filter(c=>c.style==='recoil').map(c=>c.index),[2,3]);
  f.step(262);
  assert.deepEqual(f.harmed,[]);
});

test('Heart announces staggered washes and an independent swept return with exact warning and expiry ticks',()=>{
  const f=run('brutal',2), [a,b]=pads(f.initial),p=f.players[0];
  move(p,a);f.step(82);
  assert(!waves(f.cues()).some(c=>c.style==='wash'));
  f.step(83);
  const wash=waves(f.cues()).find(c=>c.style==='wash');
  assert(wash?.style==='wash');
  assert.deepEqual([wash.warnAt,wash.at,wash.until],[83,143,158]);
  f.step(111);
  assert.equal(waves(f.cues()).filter(c=>c.style==='wash').length,4);
  assert.equal(b.until-a.until,28);
  f.step(142);
  assert.equal(f.harmed.length,0);
  Object.assign(p,{oldX:a.x-80,x:a.x+80});
  f.step(143);
  assert.deepEqual(f.harmed,[[143,p.id,13]]);
  move(p,b);f.step(189);
  assert.equal(f.harmed.length,1);
  const coil=waves(f.cues()).find(c=>c.style==='recoil');
  assert(coil?.style==='recoil');
  assert.deepEqual([coil.warnAt,coil.at,coil.until],[189,240,262]);
  f.step(239);
  move(p,{x:800,y:650});f.step(261);
  assert.deepEqual(f.harmed.at(-1),[240,p.id,15]);
  assert.equal(f.harmed.length,2);
  f.step(262);
  assert(!waves(f.cues()).some(c=>c.style==='recoil'));
});

test('Heart late turns cancel a warned wash before its deadline, never after release',()=>{
  for(const start of [97,98]){
    const f=run('brutal',1),p=f.players[0],pad=pads(f.initial)[0];
    move(p,pad);f.step(start);
    assert(waves(f.cues()).some(c=>c.style==='wash'&&c.index===pad.index));
    f.c.interactors=[p.id];f.step(143);
    assert.equal(pad.disabled,start===97);
    assert.equal(f.credit.length,Number(start===97));
    assert.equal(f.harmed.length,Number(start===98));
    assert.equal(waves(f.cues()).some(c=>c.style==='wash'&&c.index===pad.index),start===98);
  }
});

test('Heart Crazed break survives full reversal and marks a different live player with a walkable exit',()=>{
  const f=run('crazed',2,[actor('first'),actor('second'),actor('third'),actor('fourth')]);
  f.c.interactors=f.players.map(p=>p.id);
  f.players.forEach((a,i)=>move(a,pads(f.initial)[i]));
  f.step(268);
  assert.equal(f.credit.length,4);
  assert(!waves(f.cues()).some(c=>c.style==='rupture'));
  f.step(269);
  const mark=waves(f.cues()).find(c=>c.style==='rupture');
  assert(mark?.style==='rupture');
  assert.equal(distance(mark,f.players[1]),0);
  assert.deepEqual([mark.at,mark.until],[323,341]);
  assert(distance(mark.exit,mark)>mark.radius+9);
  const at=point(mark);
  f.players.forEach(a=>move(a,mark.exit));f.step(322);
  assert.deepEqual(point(mark),at);
  Object.assign(f.players[1],{oldX:mark.x-95,x:mark.x+95,oldY:mark.y,y:mark.y});
  f.step(341);
  assert.deepEqual(f.harmed,[[323,'second',17]]);
  assert.deepEqual(f.audio,['heart-fill','heart-turn','heart-break']);
});

test('Heart ignores disconnected actors and companions when locking the pump and clearing the raid',()=>{
  const p=actor('missing',500,400);p.connected=false;
  const f=run('crazed',1,[p,actor('retinue:9'),actor('decoy:2'),actor('survivor')]);
  assert.deepEqual(hoses(f.initial).map(h=>h.x1),[800,800,800,800]);
  f.step(15);f.cast();
  assert.deepEqual(hoses(f.cues()).map(h=>h.id),hoses(f.initial).map(h=>h.id));
  f.d.reset('quarantine-heart',false);
  assert.equal(f.d.heart.busy,false);
  assert.deepEqual(f.cues(),[]);
  f.d.reset('city-eater',true);
  assert.deepEqual(f.cues(),[]);
  assert.equal(f.d.heart.bodyMultiplier(49),1);
  assert.equal(run('normal',0,[p,actor('retinue:9')]).initial.length,0);
});

test('Heart spokes, controls, returns and escapes fit all six floors, including a 40px service passage',()=>{
  for(const arena of data.arenas)for(const scale of ['baby','normal','hellish'] as const){
    const layout=runtimeArena(arena.id,scale), floor={...layout,hazardCircles:layout.lavaPits};
    const {bounds:b}=floor;
    for(const p of [layout.playerSpawn,{x:b.x+9,y:b.y+9},{x:b.x+b.width-9,y:b.y+b.height-9}]){
      if(!clearCaliperFloor(floor,p,p,8.99))continue;
      for(const angle of [0,.72,2.25,5.2]){
        const fit=pumpLayout(floor,p,angle),mark=pressureBreak(floor,p,angle);
        assert(fit&&mark);
        assert.equal(fit.outlets.length,4);
        const lanes=fit.outlets.map(({end})=>({x1:fit.center.x,y1:fit.center.y,x2:end.x,y2:end.y,width:pumpSize.hose}));
        assert(lanes.some(l=>serviceBeamContact(p,p,l,9)));
        assert(fit.outlets.some(o=>o.valve&&distance(p,o.valve)<=190&&clearCaliperFloor(floor,p,o.valve,8.99)));
        for(const {valve,end,compact} of fit.outlets){
          assert(clearCaliperFloor(floor,fit.center,end,14));
          if(!valve)continue;
          assert(clearCaliperFloor(floor,fit.center,valve,10));
          assert(clearCaliperFloor(floor,valve,valve,compact?18:32));
          assert(lanes.every(l=>!serviceBeamContact(valve,valve,l,compact?18:23)));
        }
        assert(distance(mark,p)<mark.radius);
        assert(clearCaliperFloor(floor,p,mark.exit,8.99));
        assert(distance(mark.exit,mark)>mark.radius+22);
      }
    }
  }
  const floor={bounds:{x:0,y:0,width:480,height:40},obstacles:[]};
  const short=pumpLayout(floor,{x:89,y:10},.25);
  assert(short?.outlets.some(o=>o.compact&&o.valve));
});

test('Heart holds in a real Raid award flat damage and a separate timed team window',()=>{
  const g=new Game({mode:'raid',difficulty:'normal',freePlay:{openingBossId:bossId,variant:'normal'},seed:1657});
  const p=g.addPlayer('holder','Mechanic','soldier');
  assert(g.start());
  let n=0;
  function send(x:number,y:number,interact:boolean){
    assert(g.submitInput(p.id,{...idleInput(),sequence:++n,clientTick:g.combatTick,moveX:x,moveY:y,interact}));
    g.step();
  }
  while(!pads(g.director.raids.cues()).length&&n<240)send(0,0,false);
  const valve=pads(g.director.raids.cues()).sort((a,b)=>distance(a,p)-distance(b,p))[0];
  assert(valve);
  const hp=g.boss.health;
  for(let i=0;i<100&&!valve.disabled;i++){
    const k=Math.max(11,distance(p,valve));
    send((valve.x-p.x)/k,(valve.y-p.y)/k,true);
  }
  assert(valve.disabled);
  assert.equal(hp-g.boss.health,heartRules.reverseDamageHP);
  assert.equal(p.damageDealt,120);
  const v=viewOf(g,p.id);
  assert.equal(signatureHelp(v,'en'),'');
  assert.equal(g.director.raids.bodyMultiplier(g.combatTick),1.5);
  assert(waves(v.bossCues.filter((c):c is RaidCue=>c.kind.startsWith('raid-'))).some(c=>c.style==='opening'));
});

test('Heart uses current bindings and all fifteen guides separate relief, closing rings and advanced warnings',()=>{
  const f=run('crazed',2), binding='R / 8';
  f.step(2);const early=f.cues();
  f.step(125);const wash=f.cues();
  f.step(201);const coil=f.cues();
  f.step(272);const burst=f.cues();
  const guides=new Set<string>();
  for(const locale of ['en','ar','bn','de','es','fr','hi','id','ja','ko','pt-BR','ru','ur','zh-Hans','zh-Hant']){
    guides.add(heartGuide(locale));
    const hold=heartHint(locale,2,early,binding);
    assert(hold.includes(binding));
    assert.equal(new Set([hold,heartHint(locale,125,wash,binding),heartHint(locale,201,coil,binding),
      heartHint(locale,272,burst,binding)]).size,4);
  }
  assert.equal(guides.size,15);
  assert.equal(heartGuide('unknown'),heartGuide('en'));
  const bank=Object.entries(bellSoundSpecs).filter(([id])=>id.startsWith('heart-'));
  assert.equal(bank.length,6);
  for(const [,s] of bank)assert.equal(Object.values(bellSoundSpecs).filter(a=>a.frequency===s.frequency).length,1);
});

test('Heart reduced motion keeps collision dimensions, timing and the exit on screen without audio',()=>{
  const calls:[string,number[]][]=[];
  const g=new Proxy({}, {get:(_t,name)=>(...args:number[])=>{calls.push([String(name),args]);return g;}});
  const pen=g as Parameters<typeof drawHeart>[0];
  const f=run('crazed',2);
  const frames=new Set<number>();
  for(const tick of [1,26,44,48,60,94,143,201,240,270,323]){
    f.step(tick);
    frames.add(heartFrame(f.cues(),tick,false));
    assert.equal(heartFrame(f.cues(),tick,true),0);
    for(const c of f.cues()){
      if(c.kind==='raid-lane')drawPumpLine(pen,pen,c,f.cues(),tick,true,true);
      if(c.kind==='raid-pad')drawHeartWheel(pen,pen,c,true);
      if(c.kind==='raid-heart'){
        drawHeart(pen,pen,c,tick,true,true,true);
        if(c.style==='rupture')assert(calls.some(([method,[x,y,r]])=>method==='strokeCircle'&&x===c.exit.x&&y===c.exit.y&&r===10));
      }
    }
  }
  assert.deepEqual([...frames],[1,2,3,4,5]);
  assert(calls.some(([method,[width]])=>method==='lineStyle'&&width===28));
  assert(calls.some(([method,[width]])=>method==='lineStyle'&&width===20));
  assert.equal(HZ,30);
});

function markerLayer() {
  const dots:Vec[]=[];
  const g=new Proxy({}, {get:(_target,method)=>(...args:number[])=>{
    if(method==='fillCircle' && args[2]===2.1)dots.push({x:args[0],y:args[1]});
    return g;
  }});
  return {pen:g as Parameters<typeof drawHeart>[0],dots};
}

test('Heart short pipes pair every wheel in the foreground without covering the hub or crossing the rim',()=>{
  const f=run(), cues=f.initial;
  for(const hose of hoses(cues)) for(const length of [13,14.65,23,32.9,33,40,40.1,145]) {
    const a=.32+hose.index*Math.PI/2;
    const line={...hose,x2:hose.x1+Math.cos(a)*length,y2:hose.y1+Math.sin(a)*length};
    const pad=pads(cues).find(p=>p.index===hose.index)!;
    for(const now of [line.at-1,line.at,line.until-1]) for(const contrast of [false,true]) {
      const floor=markerLayer(), front=markerLayer(), wheel=markerLayer();
      drawPumpLine(floor.pen,front.pen,line,cues,now,contrast,false);
      drawHeartWheel(floor.pen,wheel.pen,{...pad,progress:44},contrast);
      assert.equal(floor.dots.length,0);
      assert.equal(front.dots.length,hose.index+1);
      assert.equal(front.dots.length,wheel.dots.length);
      for(const d of front.dots) {
        const t=Math.max(0,Math.min(length,(d.x-line.x1)*Math.cos(a)+(d.y-line.y1)*Math.sin(a)));
        const closest={x:line.x1+t*Math.cos(a),y:line.y1+t*Math.sin(a)};
        assert(distance(d,closest)+3.6<=line.width/2);
        assert(distance(d,{x:line.x1,y:line.y1})-3.6>=13.6);
      }
    }
  }
});

test('Heart pipes never advertise a missing, spent, closed, unrelated or previous wheel',()=>{
  const f=run(), cues=f.initial, line=hoses(cues)[0], now=line.at;
  const pad=pads(cues).find(p=>p.index===line.index)!;
  const draw=(targets:RaidCue[],hose=line)=>{
    const front=markerLayer();
    drawPumpLine(markerLayer().pen,front.pen,hose,targets,now,false,false);
    return front.dots.length;
  };
  assert.equal(draw([pad]),1);
  assert.equal(draw(cues.filter(q=>q!==pad)),0);
  assert.equal(draw([{...pad,disabled:true}]),0);
  assert.equal(draw([{...pad,until:now}]),0);
  assert.equal(draw([{...pad,at:pad.at-1}]),0);
  assert.equal(draw([{...pad,at:now+1}]),0);
  assert.equal(draw([{...pad,style:'shelter'}]),0);
  assert.equal(draw([pad],{...line,disabled:true}),0);
  assert.equal(draw([pad],{...line,until:now}),0);
});
