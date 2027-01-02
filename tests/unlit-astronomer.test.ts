import assert from 'node:assert/strict';
import test from 'node:test';
import { bellSoundSpecs } from '../src/client/bell-sound.ts';
import { signatureHelp } from '../src/client/extension-ui.ts';
import { drawSkyCue, skyFrame } from '../src/client/sky-presentation.ts';
import { skyGuide, skyHint } from '../src/client/sky-text.ts';
import { clearCaliperFloor } from '../src/shared/anatomist-floor.ts';
import { runtimeArena } from '../src/shared/arena-layouts.ts';
import type { SignatureContext } from '../src/shared/boss-director.ts';
import { Game, data } from '../src/shared/game.ts';
import { distance, segmentCircle, type Rect } from '../src/shared/geometry.ts';
import { chartSize, eclipsePrint, starPoint, sweptStar, traceOrbit } from '../src/shared/astronomer-floor.ts';
import { UnlitAstronomer, isTransit, skyRules, type Transit, type SkyCue, type Eclipse } from '../src/shared/unlit-astronomer.ts';
import { HZ, idleInput, type BossVariant, type Vec } from '../src/shared/protocol.ts';
import { viewOf } from '../src/shared/view.ts';

const bossId = 'unlit-astronomer' as const;
const ticks = (value: number) => Math.ceil(value * HZ);
type Actor = SignatureContext['targets'][number] & { connected?: boolean; status?: string };
const point = ({ x,y }: Vec): Vec => ({x,y});
const actor = (id: string, { x,y }: Vec, connected = true): Actor =>
  ({ id, x, y, oldX:x, oldY:y, connected, status:'active' });
function move(player: Actor, p: Vec) { Object.assign(player, point(p), {oldX:p.x,oldY:p.y}); }
function fixture(variant: BossVariant = 'normal', phase = 0, obstacles: Rect[] = []) {
  const sky = new UnlitAstronomer(), first = actor('one',{x:815,y:610});
  let serial=1;
  const damage: { id:string; amount:number; tick:number }[] = [], sounds: { id:string; tick:number }[] = [];
  const c: SignatureContext = { bossId, tick:0, boss:{x:770,y:334}, radius:58, targets:[first],
    bounds:{ x:0,y:0,width:1600,height:1000 }, obstacles, phase, variant, brutal:variant !== 'normal', damageScale:1,
    id:() => serial++, damage:(id,amount) => damage.push({id,amount,tick:c.tick}),
    cueSound:id => sounds.push({id,tick:c.tick}), spawnRat:() => {} };
  const walk = () => sky.cues(c.tick).find(cue => cue.style === 'drift');
  const cues = () => sky.cues(c.tick);
  const until = (n: number) => { while(c.tick<n) { c.tick++; sky.step(c); } };
  const awaitCue = <T extends SkyCue>(matches: (cue: SkyCue) => cue is T) => {
    const limit = c.tick + ticks(10);
    let cue = cues().find(matches);
    while (!cue && c.tick < limit) { until(c.tick + 1); cue = cues().find(matches); }
    assert(cue, 'Expected encounter cue');
    return cue;
  };
  return { sky,c,first,walk,cues,until,awaitCue,damage,sounds };
}
type Fixture=ReturnType<typeof fixture>;
const body=chartSize.player;
function launch(f:Fixture) {
  f.sky.prepare(f.c);
  f.sky.cast(f.c,f.first);
  const sweep=f.awaitCue(isTransit);
  assert.equal(sweep.style,'transit');
  return sweep;
}
function track(f:Fixture,q:Transit,n:number,p=f.first) {
  const t=starPoint(q.chart,0,n);
  if(!n)move(p,t);
  else Object.assign(p,{oldX:p.x,oldY:p.y},t);
}
function observe(f:Fixture,q:Transit) {
  move(f.first,starPoint(q.chart,0,0));
  f.until(q.at-1);
  for(let i=0;i<skyRules.focus;i++){track(f,q,i);f.until(q.at+i);}
  const window=f.cues().find(c=>c.style==='aperture');
  assert(window&&window.at===q.at+skyRules.focus-1);
  return window;
}
function after(f:Fixture,q:Transit|Eclipse){
  f.until(q.until+ticks(skyRules.pause));
  const next=f.cues().find(c=>'marked' in c);
  assert(next);
  return next;
}

test('Crossing lava delays a chart until a safe floor is available and preserves every reply',()=>{
  const f=fixture('crazed');
  f.c.hazardCircles=[{x:f.first.x,y:f.first.y,radius:39}];
  f.sky.cast(f.c,f.first);
  assert(f.sky.busy);
  assert.deepEqual(f.cues(),[]);
  f.until(5);
  move(f.first,{x:625,y:550});
  const q=f.awaitCue(isTransit);
  assert.equal(q.style,'transit');
  assert(q.marked>=5&&q.at-q.marked===ticks(skyRules.warning));
  const second=after(f,q);
  assert(isTransit(second)&&second.style==='parallax');
  assert.equal(after(f,second).style,'totality');
});

test('A teammate on clear floor receives a full chart immediately while the selected player is in lava',()=>{
  const f=fixture('brutal');
  const other=actor('two',{x:525,y:610});
  f.c.targets=[f.first,other];
  f.c.hazardCircles=[{x:f.first.x,y:f.first.y,radius:39}];
  const q=launch(f);
  assert.equal(q.marked,0);
  assert(([-1,1] as const).some(k=>sweptStar(q.chart,k,0,other,other,9)));
  move(f.first,{x:960,y:560});
  const second=after(f,q);
  assert(isTransit(second)&&second.style==='parallax');
  assert(([-1,1] as const).some(k=>sweptStar(second.chart,k,0,f.first,f.first,9)));
});

test('The chart fixes both stellar paths and their clock before the telescope moves',()=>{
  const f=fixture(), start=point(f.c.boss),q=launch(f);
  assert.equal(q.at-q.marked,ticks(skyRules.warning));
  assert.equal(q.until-q.at,q.chart.duration);
  assert(f.walk());
  const saved=structuredClone(q);
  q.chart.hub.x+=90;
  f.c.phase=3;
  f.sky.cast(f.c,f.first);
  f.until(saved.at-1);
  assert(distance(start,f.c.boss)>32);
  assert.deepEqual(f.cues().find(isTransit),saved);
  assert.equal(f.damage.length,0);
  f.until(saved.at);
  assert.deepEqual(f.damage,[{id:'one',amount:skyRules.starDamage,tick:saved.at}]);
  f.until(saved.until+ticks(skyRules.pause));
  assert(!f.sky.busy);
  assert.equal(f.damage.length,1);
  assert.deepEqual(f.sounds.map(s=>s.id),['stars-sight','stars-travel']);
});

test('A centered observer earns an opening after one second of motion and cancels the return',()=>{
  const f=fixture('normal',1),q=launch(f);
  const w=observe(f,q);
  const earned=f.cues().find(isTransit);
  assert(earned?.observed&&earned.focus===HZ);
  assert.equal(w.count,1);
  assert.equal(w.until-w.at,ticks(skyRules.openingSeconds));
  assert.equal(f.sky.multiplier(w.at-1),1);
  assert.equal(f.sky.multiplier(w.at),skyRules.single);
  assert.equal(f.sky.multiplier(w.until-1),skyRules.single);
  assert.equal(f.sky.multiplier(w.until),1);
  move(f.first,starPoint(q.chart,-1,skyRules.focus+2));
  f.until(q.until+ticks(skyRules.pause));
  assert.equal(f.damage.length,0);
  assert(!f.sky.busy&&!f.cues().some(a=>a.style==='retrograde'));
  assert.equal(f.sounds.filter(s=>s.id==='stars-align').length,1);
});

test('An actor cannot stand in one place to get the moving guide bonus',()=>{
  const f=fixture(),q=launch(f);
  move(f.first,starPoint(q.chart,0,20));
  let high=0;
  for(let i=0;i<q.chart.duration;i++){
    f.until(q.at+i);
    high=Math.max(high,f.cues().find(isTransit)?.focus??0);
    assert.equal(f.sky.multiplier(f.c.tick),1);
  }
  assert(high>0&&high<skyRules.focus);
});

test('A broken track, departure or replacement cannot inherit an almost complete observation',()=>{
  for(const interrupted of ['absent','jump','swap','down','passed','edge']){
    const f=fixture(),q=launch(f);
    const next=actor('two',starPoint(q.chart,0,0));
    for(let i=0;i<skyRules.focus;i++){
      track(f,q,i);
      if(i===skyRules.focus-1){
        if(interrupted==='absent')f.first.connected=false;
        if(interrupted==='jump')f.first.oldY-=20;
        if(interrupted==='swap'){track(f,q,i,next);f.c.targets=[next];}
        if(interrupted==='down')f.first.status='down';
        if(interrupted==='passed')f.c.targets=[];
        if(interrupted==='edge')f.first.x+=q.chart.lens-body+.2;
      }
      f.until(q.at+i);
    }
    assert.equal(f.sky.multiplier(f.c.tick),1,interrupted);
    assert((f.cues().find(isTransit)?.focus??99)<=1,interrupted);
  }
});

test('Companions, decoys and disconnected actors cannot be observers',()=>{
  for(const id of ['retinue:12','decoy:24','offline']){
    const f=fixture(),q=launch(f);
    f.first.id=id;f.first.connected=id!=='offline';
    for(let i=0;i<q.chart.duration;i++){track(f,q,i);f.until(q.at+i);}
    assert.equal(f.cues().find(isTransit)?.focus,0);
    assert(!f.sounds.some(s=>s.id==='stars-align'));
  }
});

test('An entire party can follow together without multiplying the same reward or revealing the observers',()=>{
  for(const size of [2,8,16,50]){
    const f=fixture(),q=launch(f);
    const players=Array.from({length:size},(_,i)=>actor('private-user-'+i,f.first));
    f.c.targets=players;
    for(let i=0;i<skyRules.focus;i++){
      for(const p of players)track(f,q,i,p);
      f.until(q.at+i);
      const wire=f.cues();
      assert(!JSON.stringify(wire).match(/private-user|observations|owner|damageScale|targets/));
      assert.equal(wire.find(isTransit)?.focus,i+1);
    }
    assert.equal(f.sky.multiplier(f.c.tick),skyRules.single);
    assert.equal(f.sounds.filter(s=>s.id==='stars-align').length,1);
    assert.equal(f.cues().filter(s=>s.style==='aperture').length,1);
  }
});

test('Both stars use swept contact in relative motion with one debit per body per chart',()=>{
  const f=fixture(),q=launch(f);
  for(const b of [-1,1] as const) {
    const p=starPoint(q.chart,b,8),r=q.chart.star+body;
    const a={x:p.x-2*r,y:p.y},z={x:p.x+2*r,y:p.y};
    assert(distance(a,starPoint(q.chart,b,7))>r&&distance(z,p)>r);
    assert(sweptStar(q.chart,b,8,a,z,body));
    assert(!sweptStar(q.chart,b,8,{x:a.x,y:a.y+2*r},{x:z.x,y:z.y+2*r},body));
  }
  f.until(q.at);
  for(let i=1;i<q.chart.duration;i++){
    move(f.first,starPoint(q.chart,i%2?-1:1,i));f.until(q.at+i);
  }
  assert.equal(f.damage.length,1);
});

test('A missed second-phase chart warns again and retraces both stars through the same positions',()=>{
  const f=fixture('normal',1),q=launch(f),back=after(f,q);
  assert(isTransit(back)&&back.style==='retrograde');
  assert.equal(back.at-back.marked,ticks(skyRules.returnWarning));
  for(const b of [-1,0,1] as const)for(let i=0;i<q.chart.duration;i++)
    assert.deepEqual(starPoint(q.chart,b,i),starPoint(back.chart,b,q.chart.duration-1-i));
  const w=observe(f,back);
  assert.equal(w.multiplier,skyRules.single);
  assert.equal(f.damage.length,1);
  assert(f.sounds.some(s=>s.id==='stars-return'));
});

test('A second sighting rewards the team and centers a new chart on the other survivor',()=>{
  const f=fixture('brutal',1),q=launch(f);
  const peer=actor('peer',{x:335,y:501});
  f.c.targets.push(peer);
  observe(f,q);
  const other=after(f,q);
  assert(isTransit(other)&&other.style==='parallax');
  assert(other.marked>q.until&&other.at-other.marked===ticks(skyRules.warning));
  assert(([-1,1] as const).some(b=>sweptStar(other.chart,b,0,peer,peer,body)));
  const w=observe(f,other);
  assert.equal(w.count,2);
  assert.equal(w.multiplier,skyRules.double);
  assert.equal(f.sounds.filter(s=>s.id==='stars-double').length,1);
});

test('Crazed keeps a separately warned totality after both charts are extinguished',()=>{
  const f=fixture('crazed',2),q=launch(f);
  observe(f,q);
  const second=after(f,q);
  assert(isTransit(second)&&second.style==='parallax');
  observe(f,second);
  const echo=after(f,second);
  assert(echo.style==='eclipse');
  assert.equal(echo.disks.length,3);
  assert.equal(echo.at-echo.marked,ticks(skyRules.eclipseWarning));
  move(f.first,echo.exit);
  const end=after(f,echo);
  assert(end.style==='totality');
  assert.equal(f.damage.length,0);
  assert(end.marked>echo.until&&end.id!==echo.id);
  assert(end.disks.some(d=>distance(f.first,d)<=d.radius+body));
  f.until(end.at-1);assert.equal(f.damage.length,0);
  f.until(end.until);
  assert.deepEqual(f.damage,[{id:'one',amount:skyRules.eclipseDamage+2*skyRules.phaseDamage,tick:end.at}]);
  assert(f.sounds.filter(s=>s.id==='stars-close').length===2);
});

test('Only the final advanced phase can repeat a missed parallax',()=>{
  for(const phase of [2,3]){
    const f=fixture('brutal',phase),q=launch(f);
    observe(f,q);
    const second=after(f,q);assert(second.style==='parallax');
    const reply=after(f,second);
    assert.equal(reply.style,phase===2?'eclipse':'retrograde');
  }
});

test('Interrupting the telescope clears future damage, queued returns and a live team opening',()=>{
  for(const earned of [false,true]){
    const f=fixture('crazed',3),q=launch(f);
    if(earned)observe(f,q);else f.until(q.at-1);
    f.sky.reset(false);
    assert(!f.sky.busy);
    assert.deepEqual(f.cues(),[]);
    assert.equal(f.sky.multiplier(f.c.tick),1);
    f.until(q.until+ticks(20));
    assert.equal(f.damage.length,0);
    assert.deepEqual(f.cues(),[]);
  }
});

test('The guide and two stellar disks fit the narrow wall pockets that excluded broad orbits',()=>{
  let edge=0;
  for(const [id,difficulty,x,y] of [
    ['bell-foundry','normal',800,873.5],['crown-crypt','baby',211,261.2],
    ['ossuary-works','baby',350,554],['sunken-chapel','normal',800,905],
  ] as const){
    const start={x,y},arena=runtimeArena(id,difficulty);
    const floor={...arena,hazardCircles:arena.lavaPits};
    for(const angle of [.21,-1.8,2.9]){
      const chart=traceOrbit(floor,start,angle,1);
      assert(chart,id);
      if('edge' in chart&&chart.edge)edge++;
      const first=starPoint(chart,0,0);
      assert(clearCaliperFloor(floor,start,first,body-.01));
      assert(distance(first,start)<=96);
      assert(([-1,1] as const).some(b=>sweptStar(chart,b,0,start,start,body)));
      for(let t=0;t<chart.duration;t++){
        const old=Math.max(0,t-1);
        const a=starPoint(chart,0,old),b=starPoint(chart,0,t);
        assert(clearCaliperFloor(floor,a,b,chart.lens));
        for(const lane of [-1,1] as const){
          assert(clearCaliperFloor(floor,starPoint(chart,lane,old),starPoint(chart,lane,t),chart.star));
          assert(!sweptStar(chart,lane,t,a,b,chart.lens));
        }
      }
      const print=eclipsePrint(chart);
      assert(print.disks.every(d=>distance(d,print.exit)>d.radius+body+12));
    }
  }
  assert(edge>=8);
});

test('A chart near lava offers a safe first step and a full exit on the guide side',()=>{
  let checked=0;
  for(const {id} of data.arenas){
    const arena=runtimeArena(id,'hellish'),floor={...arena,hazardCircles:arena.lavaPits};
    for(const pit of arena.lavaPits)for(let i=0;i<16;i++){
      const a=i*Math.PI/8,d=pit.radius+body+.05;
      const point={x:pit.x+d*Math.cos(a),y:pit.y+d*Math.sin(a)};
      if(!clearCaliperFloor(floor,point,point,body))continue;
      const chart=traceOrbit(floor,point,a+.8,-1);
      assert(chart);
      const start=starPoint(chart,0,0);
      assert.equal(segmentCircle(point,start,pit,pit.radius+body),null);
      assert((point.x-pit.x)*(start.x-point.x)+(point.y-pit.y)*(start.y-point.y)>=0);
      assert(clearCaliperFloor(floor,point,start,body));
      const mark=eclipsePrint(chart);
      assert(clearCaliperFloor(floor,mark.exit,mark.exit,body));
      checked++;
    }
  }
  assert(checked>120);
});

test('Each language distinguishes waiting, moving, losing the observation, reversing, attacking and leaving an eclipse',()=>{
  const f=fixture('crazed',2),q=launch(f),w=observe(f,q),second=after(f,q);
  assert(isTransit(second));
  const shadow=after(f,second);assert(shadow.style==='eclipse');
  const other=fixture('normal',1),back=after(other,launch(other));
  assert(back.style==='retrograde');
  const g=new Game({mode:'raid',openingBossId:bossId,maxPlayers:1});
  g.addPlayer('one','Surveyor','soldier');assert(g.start());
  const v=viewOf(g,'one');
  assert.equal(data.locales.length,15);
  for(const {id} of data.locales){
    const prompts:string[]=[
      skyGuide(id),skyHint(id,q.marked,[q]),skyHint(id,q.at,[q]),skyHint(id,q.until-3,[q]),
      skyHint(id,back.marked,[back]),skyHint(id,w.at,[w]),skyHint(id,shadow.marked,[shadow]),
    ];
    assert.equal(new Set(prompts).size,7,id);
    if(id!=='en')assert.notEqual(skyGuide(id),skyGuide('en'));
    v.combatTick=q.at;v.bossCues=[q];
    assert.equal(signatureHelp(v,id),prompts[2]);
    assert.equal(skyHint(id,second.marked,[{...w,until:second.until},second]),prompts[1]);
    assert.equal(skyHint(id,shadow.at,[{...w,until:shadow.until},shadow]),prompts[6]);
  }
});

test('The telescope uses the eight atlas poses, a still pose in reduced motion and seven original sound cues',()=>{
  const f=fixture(),q=launch(f),w=observe(f,q);
  assert.deepEqual([skyFrame([],0,false),...[0,12,q.at-5,q.at,q.at+12].map(t=>skyFrame([q],t,false)),
    skyFrame([w],w.at,false),skyFrame([w],w.at+10,false)],[0,1,2,3,4,5,6,7]);
  for(const t of [0,q.at,w.at,w.at+10])assert.equal(skyFrame([q,w],t,true),0);
  const sounds=Object.entries(bellSoundSpecs).filter(([id])=>id.startsWith('stars-'));
  assert.equal(sounds.length,7);
  for(const [,s] of sounds)assert.equal(Object.values(bellSoundSpecs).filter(a=>a.frequency===s.frequency).length,1);
});

test('The chart draws every future collision position, both physical star disks and the tracking circle in either motion setting',()=>{
  const f=fixture(),q=launch(f),chart=q.chart;
  for(const reduced of [true,false])for(const highContrast of [true,false])for(const now of [q.at-1,q.at,q.at+20,q.until-1]){
    const paths:Vec[][]=[],circles: (Vec & {r:number})[]=[];
    const pen={
      lineStyle(){return this;},lineBetween(){return this;},strokeCircle(x:number,y:number,r:number){circles.push({x,y,r});return this;},
      fillStyle(){return this;},fillTriangle(){return this;},fillCircle(){return this;},arc(){return this;},
      strokePath(){return this;},beginPath(){paths.push([]);return this;},
      moveTo(x:number,y:number){paths.at(-1)!.push({x,y});return this;},
      lineTo(x:number,y:number){return this.moveTo(x,y);},
    };
    const g=pen as unknown as Parameters<typeof drawSkyCue>[0],t=Math.max(0,now-q.at);
    drawSkyCue(g,g,q,now,reduced,true,highContrast);
    for(const [index,b] of ([-1,1,0] as const).entries()){
      assert.deepEqual(paths[index],Array.from({length:chart.duration-t},(_,i)=>starPoint(chart,b,t+i)));
      assert(circles.some(d=>d.r===(b===0?chart.lens:chart.star)&&distance(d,starPoint(chart,b,t))<1e-7));
    }
  }
});

test('A survivor can earn team damage on an ordinary shot while a peer stays still', () => {
  const encounter = (match: boolean) => {
    const game = new Game({mode:'raid', difficulty:'normal', arenaSelection:'fixed', openingArenaId:'gatehouse', maxPlayers:2,
      freePlay:{openingBossId:bossId,variant:'normal'}, seed:111});
    const lead = game.addPlayer('one','Reader','soldier'), peer = game.addPlayer('two','Shot','soldier');
    assert(game.start());
    const floor = { bounds:game.arena.bounds, obstacles:game.arena.obstacles, hazardCircles:game.arena.lavaPits };
    let sequence = 0;
    const advance = (goal: Vec, fire = false) => {
      sequence++;
      const span = Math.max(distance(lead,goal),5);
      const aim = Math.atan2(game.boss.y-peer.y,game.boss.x-peer.x);
      assert(game.submitInput(lead.id,{...idleInput(),sequence,clientTick:game.combatTick,moveX:(goal.x-lead.x)/span,moveY:(goal.y-lead.y)/span}));
      assert(game.submitInput(peer.id,{...idleInput(),sequence,clientTick:game.combatTick,aim,fire}));
      game.step();
      const events = game.drainEvents();
      return events.flatMap(event=>event.type==='shots' ? event.shots : []);
    };
    let print: Transit | undefined;
    for (let i=0;i<ticks(14);i++){
      print=game.bossCues().filter((q):q is SkyCue=>q.kind==='endless-sky').find(isTransit);
      if (print) break;
      advance(lead);
    }
    assert(print);
    while(game.combatTick<print.at+skyRules.focus+2) {
      const t=match?Math.max(0,game.combatTick+1-print.at):0;
      advance(starPoint(print.chart,0,t));
    }
    const opening=game.bossCues().find(q=>q.kind==='endless-sky'&&q.style==='aperture');
    assert.equal(Boolean(opening),match);
    assert(clearCaliperFloor(floor,peer,game.boss,2));
    assert(distance(peer,game.boss)<450);
    const hp=game.boss.health;
    const shots=advance(lead,true);
    assert(shots.some(shot=>shot.owner===peer.id));
    // The peer fires once. No player moves or fires again before this shot can resolve.
    for(let i=0;i<26&&game.boss.health===hp;i++) advance(lead);
    assert(game.boss.health<hp);
    if (opening) assert(game.combatTick<opening.until);
    return hp-game.boss.health;
  };
  const escaped=encounter(false);
  const matched=encounter(true);
  assert(Math.abs(matched-escaped*skyRules.single)<1e-8,
    'Expected the ordinary shot to increase from '+escaped+' to '+escaped*skyRules.single+', received '+matched);
});
