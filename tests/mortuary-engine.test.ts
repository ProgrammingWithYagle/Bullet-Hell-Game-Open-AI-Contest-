import assert from 'node:assert/strict';
import test from 'node:test';
import { bellSoundSpecs } from '../src/client/bell-sound.ts';
import { signatureHelp } from '../src/client/extension-ui.ts';
import { drawEngineCue, engineFrame } from '../src/client/engine-presentation.ts';
import { engineGuide, engineHint } from '../src/client/engine-text.ts';
import { clearCaliperFloor } from '../src/shared/anatomist-floor.ts';
import { runtimeArena } from '../src/shared/arena-layouts.ts';
import type { SignatureContext } from '../src/shared/boss-director.ts';
import { Game, data } from '../src/shared/game.ts';
import { distance, segmentCircle, type Rect } from '../src/shared/geometry.ts';
import { engineRoute, engineSeat, steamContact, steamPlan, type SteamRail } from '../src/shared/engine-floor.ts';
import { MortuaryEngine, engineRules } from '../src/shared/mortuary-engine.ts';
import { rankedThreatCandidates } from '../src/shared/boss-threat.ts';
import { routeBossIds } from '../src/shared/endless-schedule.ts';
import { Random } from '../src/shared/random.ts';
import { finishBossDefeat } from './helpers/boss-defeat.ts';
import { HZ, idleInput, type BossVariant, type Vec } from '../src/shared/protocol.ts';
import { viewOf } from '../src/shared/view.ts';

const bossId = 'engine' as const;
const ticks = (value: number) => Math.ceil(value * HZ);
type Actor = SignatureContext['targets'][number] & { connected?: boolean; status?: string };
const point = ({ x,y }: Vec): Vec => ({x,y});
const actor = (id: string, { x,y }: Vec, connected = true): Actor =>
  ({ id, x, y, oldX:x, oldY:y, connected, status:'active' });
function move(player: Actor, p: Vec) { Object.assign(player, point(p), {oldX:p.x,oldY:p.y}); }
function fixture(variant: BossVariant = 'normal', phase = 0, obstacles: Rect[] = []) {
  const machine = new MortuaryEngine(), first = actor('one',{x:815,y:610});
  let serial=1;
  const damage: { id:string; amount:number; tick:number }[] = [], sounds: { id:string; tick:number }[] = [];
  const c: SignatureContext = { bossId, tick:0, boss:{x:770,y:334}, radius:76, targets:[first],
    bounds:{ x:0,y:0,width:1600,height:1000 }, obstacles, phase, variant, brutal:variant !== 'normal', damageScale:1,
    id:() => serial++, damage:(id,amount) => damage.push({id,amount,tick:c.tick}),
    cueSound:id => sounds.push({id,tick:c.tick}), spawnRat:() => {} };
  const cues=()=>machine.cues();
  const until=(n:number)=>{while(c.tick<n){c.tick++;machine.step(c);}};
  const cast=()=>{machine.cast(c);machine.step(c);};
  const jet=()=>cues().find(q=>q.kind==='district-engine-steam');
  const core=()=>machine.weakPoints()[0];
  return {machine,first,c,cues,until,cast,jet,core,sounds,damage};
}

test('A one second warning, four seconds behind plating and eleven seconds of real wheel contact',()=>{
  const f=fixture();f.cast();
  const {machine,c}=f;
  assert.equal(machine.nextSignatureAt,16*HZ);
  f.until(HZ-1);assert.equal(machine.multiplier(c.tick),1);
  f.until(HZ);assert.equal(machine.multiplier(c.tick),.4);
  f.until(5*HZ-1);assert(!f.core());assert.equal(machine.multiplier(c.tick),.4);
  f.until(5*HZ);assert.equal(machine.multiplier(c.tick),1);
  const wheel=f.core();assert(wheel);
  assert.equal(wheel.radius,26);
  assert.deepEqual([wheel.at,wheel.until,wheel.flywheel?.goal],[150,480,72]);
  f.until(wheel.until-1);assert.equal(f.core().id,wheel.id);
  f.until(wheel.until);assert(!f.core());assert(!machine.busy());
  assert.equal(machine.hit(wheel.id,200,c.tick,'one'),0);
});

test('A partial hit cannot stop the fan. The final tooth cancels exactly that warning and shares a bounded body opening',()=>{
  const f=fixture('brutal');f.cast();f.until(5*HZ);
  const core=f.core(),g=core.flywheel!,hit=(amount:number,actor='one')=>f.machine.hit(core.id,amount,f.c.tick,actor);
  assert.equal(hit(71),71);assert.equal(g.progress,71);
  f.until(g.cutoff-1);
  assert.equal(f.jet()?.at,g.cutoff);
  assert(f.jet()?.stoppable);
  assert.equal(hit(1),1);
  assert.equal(f.machine.releaseAt,0);assert(!f.jet());
  assert.equal(f.machine.multiplier(f.c.tick),1.35);
  assert.equal(hit(60),60);assert.equal(g.progress,g.goal);
  f.until(g.cutoff);assert(!f.damage.some(row=>row.tick===g.cutoff));
  f.until(450);assert(f.damage.some(row=>row.tick>g.cutoff));
  f.until(core.until);assert.equal(f.machine.multiplier(f.c.tick),1);
});

test('A hit on the whistle tick transfers normally but cannot recall a committed steam blast',()=>{
  const f=fixture();f.cast();f.until(150);
  const core=f.core(),end=core.flywheel!.cutoff;
  f.until(end-1);
  assert.equal(f.machine.hit(core.id,80,end,'one'),80);
  assert.equal(core.flywheel!.progress,0);
  f.until(end+6);assert.equal(f.damage.filter(a=>a.tick===end).length,1);
  assert.equal(f.machine.multiplier(end+6),1);
});

test('Two active owners can finish one gauge without letting an uncredited hit, another prop or a stale id charge it',()=>{
  const f=fixture();f.c.targets.push(actor('two',{x:918,y:650}));f.cast();f.until(150);
  const core=f.core(),wheel=core.flywheel!;
  assert.equal(wheel.goal,90);
  assert.equal(f.machine.hit(core.id+1,90,150,'one'),0);
  for(const value of [-1,0,NaN,Infinity])assert.equal(f.machine.hit(core.id,value,150,'one'),0);
  assert.equal(f.machine.hit(core.id,50,150),50);
  assert.equal(wheel.progress,0);
  f.machine.hit(core.id,58,150,'one');f.machine.hit(core.id,32,151,'two');
  assert(wheel.jammed);assert.equal(wheel.progress,90);
  f.until(core.until);f.cast();f.until(core.until+150);
  assert.equal(f.machine.hit(core.id,90,f.c.tick,'one'),0);
  assert(!f.machine.jammed());
});

test('Moving away during the tell works. Crossing a cap between ticks counts once even where pipes overlap',()=>{
  const f=fixture('crazed',3);f.cast();
  const j=f.jet()!,r=j.rails[0];
  assert.equal(j.rails.length,2);assert.equal(f.damage.length,0);
  const end=point(f.first);move(f.first,{x:27,y:40});
  f.until(j.at-1);assert(!f.damage.length);
  const a=Math.atan2(r.to.y-r.from.y,r.to.x-r.from.x)+Math.PI/4;
  Object.assign(f.first,{oldX:end.x-139*Math.cos(a),oldY:end.y-139*Math.sin(a),
    x:end.x+139*Math.cos(a),y:end.y+139*Math.sin(a)});
  f.until(j.until);assert.deepEqual(f.damage,[{id:'one',amount:j.damage,tick:j.at}]);
  const pipe:SteamRail={from:{x:180,y:115},to:{x:290,y:115},radius:16};
  assert(steamContact({x:315,y:75},{x:315,y:160},pipe));
  assert(!steamContact({x:315.1,y:75},{x:315.1,y:160},pipe));
  assert(!steamContact({x:314,y:137},{x:314,y:138},pipe));
});

test('Every committed rail keeps its exact end caps, heading, width and release across a phase change',()=>{
  const f=fixture();f.cast();const first=f.jet()!;
  f.c.phase=3;move(f.first,{x:1440,y:113});f.machine.cast(f.c);
  f.until(first.at);assert.deepEqual(f.jet(),first);assert.equal(f.damage.length,0);
  f.until(54);assert.equal(f.jet()?.pattern,'lane');
  f.until(480);f.cast();assert.equal(f.jet()?.pattern,'cross');
});

test('The three normal phases change the third stroke. Advanced forms lock a fresh target for each return',()=>{
  for(const [phase,pattern] of ['lane','cross','fan'].entries()){
    const f=fixture('normal',phase);f.cast();f.until(106);
    assert.equal(f.jet()?.pattern,pattern);
  }
  for(const variant of ['brutal','crazed'] as const){
    const f=fixture(variant);f.cast();
    const last=actor('second',{x:1230,y:695});
    f.until(350);f.c.targets=[last];
    const rows=[];
    while(f.c.tick<479){
      f.until(f.c.tick+1);const j=f.jet();
      if(j&&j.warned===f.c.tick){
        assert(j.at-j.warned>=41);
        assert(steamContact(last,last,j.rails[0]));rows.push(j.pattern);
        move(last,{x:280,y:435});
      }
    }
    assert.deepEqual(rows,variant==='brutal'?['cross']:['cross','fan']);
  }
});

test('Only real connected seats set the pressure lock, wheel side and team target',()=>{
  const f=fixture(),targets=f.c.targets;
  const extra=[actor('retinue:4',f.first),actor('decoy:2',f.first),actor('gone',f.first,false)];
  f.c.targets=extra;
  f.cast();assert.equal(f.cues().length,0);
  f.c.targets=[...extra,...targets];
  f.cast();f.until(150);assert.equal(f.core().flywheel?.goal,engineRules.torque);
  f.until(480);f.cast();f.c.aimTargets=[];f.until(56+480);assert(!f.jet());
});

test('No participant state travels with a path, rail, wheel or pressure reading. Snapshots are isolated',()=>{
  const f=fixture();Object.assign(f.first,{token:'NEVER',equipment:['NEVER']});
  Object.assign(f.c.boss,{internal:'NEVER',privateField:124});
  f.cast();
  const rows=f.cues();assert(!JSON.stringify(rows).includes('NEVER'));
  const j=rows.find(c=>c.kind==='district-engine-steam')!;
  assert.deepEqual(Object.keys(j).sort(),['at','damage','id','kind','order','pattern','rails','stoppable','until','warned']);
  for(const r of j.rails)for(const p of [r.from,r.to])assert.deepEqual(Object.keys(p).sort(),['x','y']);
  const drive=rows.find(c=>c.kind==='district-engine-drive')!;
  assert.deepEqual(Object.keys(drive.from).sort(),['x','y']);
  drive.from.x=0;j.rails[0].to.y=0;
  assert.notEqual(f.jet()!.rails[0].to.y,0);
  assert.notEqual(f.cues().find(c=>c.kind==='district-engine-drive')?.from.x,0);
  f.until(150);
  const wheel=f.cues().find(c=>c.kind==='district-prop')!;
  assert.deepEqual(Object.keys(wheel.flywheel!).sort(),['cutoff','goal','jammed','progress']);
  wheel.flywheel!.progress=480;assert.equal(f.core().flywheel?.progress,0);
});

test('A stagger vents pending pressure, keeps an exposed target until expiry and cannot create a free jam',()=>{
  const f=fixture('crazed');f.cast();f.until(222);
  const wheel=f.core();assert(f.jet()?.stoppable);
  f.machine.interrupt(f.c.tick);
  assert(!f.jet());assert.equal(f.core().id,wheel.id);
  assert.equal(f.machine.hit(wheel.id,88,f.c.tick,'one'),88);
  assert(!f.machine.jammed());
  const before=f.damage.length;f.until(480);assert.equal(f.damage.length,before);
  assert.equal(f.cues().length,0);
  f.cast();f.machine.interrupt(481);assert.equal(f.cues().length,0);
  f.cast();f.until(630);f.machine.reset(true);assert(!f.core());assert(!f.machine.busy());
});

test('Clipped pipes keep a walkable exit and a real strike at tight cover or a lava rim',()=>{
  for(const id of data.arenas.map(a=>a.id))for(const difficulty of ['normal','baby','hellish']){
    const arena=runtimeArena(id,difficulty),floor={...arena,hazardCircles:arena.lavaPits};
    const points=[arena.playerSpawn,...arena.obstacles.flatMap(r=>[
      {x:r.x-9,y:r.y+r.height/2},{x:r.x+r.width/2,y:r.y+r.height+9}]),
      ...arena.lavaPits.map(p=>({x:p.x+p.radius+9,y:p.y}))];
    for(const p of points){
      if(!clearCaliperFloor(floor,p,p,8.999))continue;
      for(const shape of ['lane','cross','fan'] as const){
        const plan=steamPlan(floor,p,1.12,shape);assert(plan,id);
        assert(steamContact(p,p,plan.rails[0]));
        assert(distance(p,plan.exit)<=122&&clearCaliperFloor(floor,p,plan.exit,8.99));
        for(const rail of plan.rails){
          assert(clearCaliperFloor(floor,rail.from,rail.to,rail.radius));
          assert(!steamContact(plan.exit,plan.exit,rail,19));
        }
      }
    }
  }
});

test('A plate cannot cover its own wheel. Even the factory chicane keeps the side wheel off the centre shot',()=>{
  for(const a of data.arenas)for(const difficulty of ['baby','normal','hellish'] as const){
    const g=new Game({mode:'long',difficulty,maxPlayers:1,arenaSelection:'fixed',openingArenaId:a.id,
      freePlay:{openingBossId:bossId,variant:difficulty==='hellish'?'crazed':'normal'}});
    const p=g.addPlayer('solo','Foundry','soldier');assert(g.start());
    const floor={...g.arena,hazardCircles:g.arena.lavaPits,boss:point(g.boss),radius:76};
    const path=engineRoute(floor,p,1,960);assert(path.length);
    for(const to of path){assert(clearCaliperFloor(floor,floor.boss,to,76));floor.boss=to;}
    const wheel=engineSeat(floor,[p]);assert(wheel);
    assert(clearCaliperFloor(floor,wheel,wheel,26));
    assert.equal(segmentCircle(p,floor.boss,wheel,39),null);
    const hull=segmentCircle(p,wheel,floor.boss,80);
    assert(hull===null||distance(p,wheel)*(1-hull)<29);
  }
});

test('Danger at the survivor takes priority over the wheel instruction in all fifteen locales',()=>{
  const g=new Game({openingBossId:bossId,maxPlayers:1});
  g.addPlayer('one','Pilot','soldier');assert(g.start());
  const f=fixture();f.cast();f.until(220);
  const cues=f.cues(),core=f.core(),far={x:35,y:55};
  const v=viewOf(g,'one');v.bossCues=cues;v.combatTick=220;
  Object.assign(v.players[0],point(f.first));
  f.machine.hit(core.id,90,f.c.tick,'one');
  const after=f.cues();
  assert.equal(data.locales.length,15);
  for(const {id} of data.locales){
    const prompts=[engineGuide(id),engineHint(id,220,cues,f.first),engineHint(id,220,cues,far),
      engineHint(id,220,after,f.first),engineHint(id,300,cues,f.first)];
    assert.equal(new Set(prompts).size,prompts.length,id);
    assert.equal(signatureHelp(v,id,'one'),prompts[1]);
    if(id!=='en')assert.notEqual(prompts[0],engineGuide('en'));
  }
  assert.equal(engineHint('__proto__',220,cues,far),engineHint('en',220,cues,far));
});

test('Seven living poses and six separate metal cues keep the fall and reduced-motion frames distinct',()=>{
  const f=fixture();f.cast();
  const j=f.jet()!;f.until(150);const core=f.core();
  f.machine.hit(core.id,80,f.c.tick,'one');
  assert.equal(engineFrame(f.cues(),150,false),5);
  f.until(154);
  assert.deepEqual([engineFrame([],0,false),...[0,j.at-20,j.at-4,j.at,j.at+5].map(t=>engineFrame([j],t,false)),
    engineFrame(f.cues(),154,false)],[0,1,2,3,4,5,6]);
  for(const time of [0,28,j.at,j.at+4,151])assert.equal(engineFrame([j,core],time,true),0);
  const tones=Object.entries(bellSoundSpecs).filter(([id])=>id.startsWith('engine-'));
  assert.equal(tones.length,6);
  for(const [,spec] of tones)assert.equal(Object.values(bellSoundSpecs).filter(a=>a.frequency===spec.frequency).length,1);
});

test('The art outlines actual cap centres and keeps the wheel radius, full gauge and check mark visible without colour or motion',()=>{
  const f=fixture();f.cast();
  const j=f.jet()!,rail=j.rails[0];
  for(const contrast of [false,true]){
    const rows:unknown[][]=[];
    const pen:object=new Proxy({},{get:(_,k)=>(...args:unknown[])=>{rows.push([k,...args]);return pen;}});
    const g=pen as Parameters<typeof drawEngineCue>[0];
    drawEngineCue(g,g,j,0,true,true,contrast,f.c.boss);
    for(const p of [rail.from,rail.to])for(const pad of [0,9])
      assert(rows.some(([k,x,y,r])=>k==='arc'&&x===p.x&&y===p.y&&r===rail.radius+pad));
    f.until(150);const core=f.core();
    drawEngineCue(g,g,core,150,true,true,contrast,f.c.boss);
    assert(rows.some(([k,x,y,r])=>k==='strokeCircle'&&x===core.x&&y===core.y&&r===26));
    const copy=structuredClone(core);copy.flywheel!.jammed=true;
    drawEngineCue(g,g,copy,151,true,true,contrast,f.c.boss);
    assert(rows.some(([k,x,y])=>k==='lineTo'&&x===core.x+14&&y===core.y-10));
  }
});

test('Live Long inputs can stop the fan on first exposure in every arena and share one jam cue',()=>{
  for(const a of data.arenas){
    const g=new Game({mode:'long',maxPlayers:1,arenaSelection:'fixed',openingArenaId:a.id,
      freePlay:{openingBossId:bossId,variant:'normal'}});
    const p=g.addPlayer('solo','Mechanic','soldier');assert(g.start());
    let calls=0,aimed=0,fan=false;
    for(let n=1;n<=12*HZ&&g.phase==='combat';n++){
      const v=viewOf(g,'solo'),q=v.bossCues.find(c=>c.kind==='district-prop'&&c.role==='core');
      if(q)aimed++;
      if(v.bossCues.some(c=>c.kind==='district-engine-steam'&&c.stoppable&&c.at===v.combatTick))fan=true;
      const angle=q&&q.kind==='district-prop'?Math.atan2(q.y-p.y,q.x-p.x):0;
      assert(g.submitInput('solo',{...idleInput(),sequence:n,clientTick:g.combatTick,fire:!!q,aim:angle}));
      g.step();
      for(const event of g.drainEvents())if(event.type==='sound'&&event.id==='engine-jam'){
        calls++;assert.equal(g.director.district.engine.multiplier(g.combatTick),1.35);
      }
    }
    assert(aimed>0&&p.damageDealt>0);assert.equal(calls,1,a.id);assert(!fan);
  }
});

test('All advanced forms run the authored strokes without injected repeats and interrupt cleanly on victory',()=>{
  for(const variant of ['normal','brutal','crazed'] as const){
    const g=new Game({mode:'long',maxPlayers:1,freePlay:{openingBossId:bossId,variant}});
    const p=g.addPlayer('solo','Reader','soldier');assert(g.start());
    const strokes=[];
    for(let n=0;n<18*HZ;n++){
      p.invulnerableUntil=g.combatTick+2;g.step();
      const v=viewOf(g,p.id);
      assert(!v.warnings.length&&!v.bossCues.some(q=>q.kind==='variant-pressure'||q.kind==='brutal-echo'));
      assert.equal(g.brutalVolley.queuedProjectiles,0);
      for(const q of v.bossCues)if(q.kind==='district-engine-steam'&&q.at===v.combatTick)strokes.push(q.pattern);
    }
    assert.equal(strokes.length,variant==='normal'?5:variant==='brutal'?6:7);
    g.boss.health=0;g.step();finishBossDefeat(g);
    assert(!g.director.district.engine.busy());
    assert(!g.director.district.engine.weakPoints().length);
  }
});

test('The third Pilgrimage finale rotates without consuming another roll, changing the first two grades or repeating the opener',()=>{
  const candidates=routeBossIds.filter(id=>data.bosses.some(b=>b.id===id&&b.finale));
  for(const opener of ['none',...data.bossPools.long.finale]){
    const ids=candidates.filter(id=>id!==opener),seen=new Set<string>();
    for(let seed=1;seed<=128;seed++){
      const a=new Random(seed),b=new Random(seed);
      const original=rankedThreatCandidates(ids,10,a,'long');
      const rotated=rankedThreatCandidates(ids,10,b,'long',data.bossPools.long.finale);
      assert.deepEqual(rotated.slice(0,2),original.slice(0,2));assert.equal(a.state,b.state);
      assert.equal(new Set(rotated).size,3);
      seen.add(rotated[2]);
    }
    assert.deepEqual(seen,new Set(data.bossPools.long.finale.filter(id=>id!==opener)));
  }
});

test('A real Pilgrimage vote restores the same three concealed contracts and can deploy the Engine at its fixed grade',()=>{
  const choices=new Set<string>();
  for(let seed=1;seed<=24;seed++){
    const g=new Game({mode:'long',maxPlayers:1,seed,difficulty:'normal'});
    g.addPlayer('solo','Pilot','soldier');assert(g.start());
    for(let n=0;n<15;n++){
      g.boss.health=0;g.step();finishBossDefeat(g);g.phaseEnds=g.tick;g.step();
      assert.equal(g.phase,'contractVote');
      if(n===14)break;
      for(let i=0;i<6&&String(g.phase)!=='combat';i++){g.phaseEnds=g.tick;g.step();}
    }
    const vote=Game.restoreOffline(g.offlineCheckpoint()!);
    assert.deepEqual(vote.contractCards,g.contractCards);
    assert(viewOf(vote,'solo').contractCards.every(c=>c.bossId===undefined));
    const last=vote.contractCards[2];choices.add(last.bossId!);
    if(last.bossId===bossId){
      assert.deepEqual([last.threat,last.subtier],[9,-2]);
      assert(vote.vote('solo',2));
      for(let i=0;i<6&&vote.phase!=='combat';i++){vote.phaseEnds=vote.tick;vote.step();}
      assert.equal(vote.boss.id,bossId);
    }
    if(choices.size===3)break;
  }
  assert.deepEqual(choices,new Set(data.bossPools.long.finale));
});
