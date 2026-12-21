import assert from 'node:assert/strict';
import test from 'node:test';
import { bellSoundSpecs } from '../src/client/bell-sound.ts';
import { signatureHelp } from '../src/client/extension-ui.ts';
import { drawRegentCue, regentFrame, regentCrown } from '../src/client/regent-presentation.ts';
import { regentGuide, regentHint } from '../src/client/regent-text.ts';
import { clearCaliperFloor } from '../src/shared/anatomist-floor.ts';
import { runtimeArena } from '../src/shared/arena-layouts.ts';
import type { SignatureContext } from '../src/shared/boss-director.ts';
import { Game, data } from '../src/shared/game.ts';
import { distance, type Rect } from '../src/shared/geometry.ts';
import { regentApproach, regentCourt, dryEscape, tideHit, tidePlan, reflectionRadius } from '../src/shared/regent-floor.ts';
import { DrownedRegent, regentRules } from '../src/shared/drowned-regent.ts';
import { districtMovement, freshTerrain } from '../src/shared/district-director.ts';
import { finishBossDefeat } from './helpers/boss-defeat.ts';
import { HZ, idleInput, type BossVariant, type Vec } from '../src/shared/protocol.ts';
import { viewOf } from '../src/shared/view.ts';

const bossId = 'regent' as const;
type Actor = SignatureContext['targets'][number] & { connected?: boolean; status?: string };
const point = ({ x,y }: Vec): Vec => ({x,y});
const actor = (id: string, { x,y }: Vec, connected = true): Actor =>
  ({ id, x, y, oldX:x, oldY:y, connected, status:'active' });
function move(player: Actor, p: Vec) { Object.assign(player, point(p), {oldX:p.x,oldY:p.y}); }
function fixture(variant: BossVariant = 'normal', phase = 0, obstacles: Rect[] = []) {
  const machine = new DrownedRegent(), first = actor('one',{x:815,y:610});
  let serial=1;
  const damage: { id:string; amount:number; tick:number }[] = [], sounds: { id:string; tick:number }[] = [];
  const c: SignatureContext = { bossId, tick:0, boss:{x:770,y:334}, radius:58, targets:[first],
    bounds:{ x:0,y:0,width:1600,height:1000 }, obstacles, phase, variant, brutal:variant !== 'normal', damageScale:1,
    id:() => serial++, damage:(id,amount) => damage.push({id,amount,tick:c.tick}),
    cueSound:id => sounds.push({id,tick:c.tick}), spawnRat:() => {} };
  const cues=()=>machine.cues();
  const until=(n:number)=>{while(c.tick<n){c.tick++;machine.step(c);}};
  const cast=()=>{machine.cast(c);machine.step(c);};
  const court=()=>cues().find(q=>q.kind==='district-regent-court')!;
  const tide=()=>cues().filter(q=>q.kind==='district-regent-tide').find(q=>q.at>=c.tick);
  return {machine,first,c,cues,until,cast,court,tide,sounds,damage};
}
function lure(f:ReturnType<typeof fixture>,seat=0){
  f.cast();const court=f.court();
  move(f.first,court.mirrors[seat]);
  f.until(court.lock);
  return court;
}

test('The solid crown goes to its promised landing once and keeps the whole body away from both reflections',()=>{
  const f=fixture(),stops:Vec[]=[];
  const start=point(f.c.boss);
  f.c.relocateBoss=p=>{stops.push(p);Object.assign(f.c.boss,p);};
  f.cast();const q=f.court();
  assert.equal(q.arrive,39);assert.equal(q.lock,102);assert.equal(q.until,150);
  assert.equal(q.mirrors.length,2);
  for(const mirror of q.mirrors)assert(distance(mirror,q.landing)>=130&&distance(mirror,start)>=130);
  f.until(38);assert.deepEqual(f.c.boss,start);
  f.c.phase=2;f.machine.cast(f.c);
  f.until(39);assert.deepEqual(f.c.boss,q.landing);assert.deepEqual(stops,[q.landing]);
  f.until(180);assert(distance(f.c.boss,q.landing)>1&&stops.length===1);
});

test('Either hollow crown locks one pool and the clock cannot follow the survivor after lock',()=>{
  for(const seat of [0,1]){
    const f=fixture(),court=lure(f,seat),t=f.tide()!;
    assert.equal(f.court().aligned,seat);assert(t.drains);
    assert.deepEqual(point(t),court.mirrors[seat]);assert.equal(t.at-t.warned,48);
    move(f.first,{x:91,y:90});
    f.until(t.at-1);assert.deepEqual(f.tide(),t);assert.equal(f.machine.multiplier(f.c.tick),1);
    f.until(t.at);assert.equal(f.machine.multiplier(t.at),1.7);assert.equal(f.damage.length,0);
    assert.equal(f.machine.multiplier(t.at+167),1.7);assert.equal(f.machine.multiplier(t.at+168),1);
    assert.equal(f.sounds.filter(s=>s.id==='regent-drain').length,1);
    f.until(162);assert(!f.cues().some(q=>q.kind==='district-regent-tide'&&q.origin==='surge'));
  }
});

test('A late arrival misses the lock. Holding a correct reflection through the splash still hurts',()=>{
  const f=fixture();f.cast();const q=f.court();f.until(q.lock);
  const missed=f.tide()!;assert(!missed.drains);
  move(f.first,q.mirrors[0]);f.until(q.until+4);
  assert.equal(f.machine.multiplier(f.c.tick),1);
  assert.equal(f.tide()?.origin,'surge');
  const other=fixture();const matched=lure(other);other.until(matched.until+1);
  assert.deepEqual(other.damage,[{id:'one',amount:14,tick:matched.until}]);
  assert.equal(other.machine.multiplier(other.c.tick),1.7);
});

test('The last nine pixels of the reflection are the body margin. Touching it with only one foot cannot drain the pool',()=>{
  for(const dx of [27,27.01]){
    const f=fixture();f.cast();const q=f.court(),m=q.mirrors[0];
    move(f.first,{x:m.x+dx,y:m.y});f.until(q.lock);
    assert.equal(f.tide()!.drains,dx===reflectionRadius-9);
  }
});

test('The pool belongs to one active survivor. A helper standing in the reflection cannot claim another player’s lock',()=>{
  const f=fixture(),peer=actor('two',{x:511,y:567});
  f.c.targets.unshift(actor('retinue:7',peer),actor('decoy:5',peer),actor('away',peer,false));
  f.c.targets.push(peer);f.cast();const q=f.court();
  assert.equal(q.targetId,'one');move(peer,q.mirrors[0]);f.until(q.lock);
  assert(!f.tide()!.drains);f.until(360);f.cast();assert.equal(f.court().targetId,'two');
});

test('No replacement target at lock. Losing the owner after the lock cannot move or erase the burst',()=>{
  for(const early of [true,false]){
    const f=fixture(),peer=actor('two',{x:200,y:100});f.c.targets.push(peer);
    f.cast();const q=f.court();
    move(f.first,q.mirrors[0]);f.until(q.lock-(early?1:0));
    f.first.connected=false;move(peer,q.mirrors[0]);f.until(q.lock);
    if(early)assert(!f.tide());else assert(f.tide()?.drains);
    f.until(q.until);
    assert.equal(f.machine.multiplier(f.c.tick),early?1:1.7);
    assert.equal(f.damage.some(hit=>hit.id==='two'),!early);
  }
});

test('No reflection is assigned to a concealed target and no personal state leaks into the court',()=>{
  const f=fixture();f.c.aimTargets=[];f.cast();assert(!f.court());
  f.c.aimTargets=[f.first];f.cast();const q=f.court(),old=structuredClone(q);
  q.mirrors[0].x=-99;q.landing.y=-27;
  assert.deepEqual(f.court(),old);
  assert.deepEqual(Object.keys(old.mirrors[0]).sort(),['x','y']);
  assert.deepEqual(Object.keys(old.landing).sort(),['x','y']);
  f.until(102);const mark=f.tide()!;const original=structuredClone(mark);
  mark.x=-100;mark.radius=3000;assert.deepEqual(f.tide(),original);
});

test('Both rims use the full swept body. Crossing a ring in one tick counts exactly once',()=>{
  const mark={x:200,y:200,radius:100,eye:52};
  const p=(x:number)=>({x:200+x,y:200});
  assert(!tideHit(p(-42),p(42),mark));assert(tideHit(p(-43),p(0),mark));
  assert(tideHit(p(109),p(160),mark));assert(!tideHit(p(109.1),p(160),mark));
  assert(tideHit(p(-123),p(140),mark));
  const f=fixture();lure(f);move(f.first,{x:700,y:550});f.until(204);
  const q=f.tide()!;assert(q.eye>0);
  f.until(q.at-1);f.first.oldX=q.x-q.radius-30;f.first.oldY=q.y;
  f.first.x=q.x+q.radius+30;f.first.y=q.y;
  f.until(q.at+2);assert.equal(f.damage.filter(h=>h.tick===q.at).length,1);
});

test('Only unbroken pools slow a walker, from the strike until the shown flood expires',()=>{
  const f=fixture();f.cast();f.until(f.court().lock);
  const t=f.tide()!;
  const slow=(at:number,p:Vec)=>districtMovement([t],p,'one',at,freshTerrain(),{x:1,y:0},false).multiplier;
  assert.equal(slow(t.at-1,t),1);assert.equal(slow(t.at,t),.8);
  assert.equal(slow(t.floodUntil-1,{x:t.x+t.radius,y:t.y}),.8);
  assert.equal(slow(t.floodUntil-1,{x:t.x+t.radius+.01,y:t.y}),1);
  assert.equal(t.floodUntil-t.at,90);assert.equal(slow(t.floodUntil,t),1);
  const other=fixture();lure(other);
  const drained=other.tide()!;
  assert.equal(districtMovement(other.cues(),drained,'one',drained.at,freshTerrain(),{x:0,y:1},false).multiplier,1);
});

test('Phase changes keep the old warnings and release ticks. A fresh warning fills the exact dry eye',()=>{
  const f=fixture('normal',1);lure(f);f.c.phase=2;move(f.first,{x:660,y:524});f.until(204);
  const ring=f.tide()!;assert(ring.eye>0);assert.equal(ring.at,246);
  f.until(245);assert.deepEqual(f.tide(),ring);move(f.first,ring);f.until(246);assert(!f.damage.length);
  f.until(255);const fill=f.tide()!;
  assert.equal(fill.origin,'fill');assert.deepEqual(point(fill),point(ring));
  assert.equal(fill.radius,ring.eye);assert.equal(fill.eye,0);assert.equal(fill.at-fill.warned,42);
  f.until(fill.at);assert.deepEqual(f.damage,[{id:'one',amount:14,tick:fill.at}]);
});

test('Normal, Brutal and Crazed have distinct locked sequences and the last Crazed water returns to the bait',()=>{
  const shapes=(form:BossVariant,phase:number)=>{
    const f=fixture(form,phase);const q=lure(f);const home=f.tide()!;
    move(f.first,{x:548,y:594});
    const pattern:string[]=[];
    for(const tick of [204,255,306]){
      f.until(tick);const t=f.tide();
      if(t){
        assert.equal(t.at-t.warned,42);
        pattern.push(t.origin==='wave'?(t.eye?'ring'+t.radius:'pool'):t.origin);
        if(t.origin==='return'){
          assert.equal(t.drains,false);assert.deepEqual(point(t),point(home));
          assert.equal(t.radius,home.radius);assert.equal(t.at,348);
        }
      }
    }
    f.until(349);assert.equal(distance(q.landing,f.c.boss)<.01,form==='crazed');
    f.until(360);assert.deepEqual(f.cues(),[]);return pattern;
  };
  assert.deepEqual(shapes('normal',0),['ring108','pool']);
  assert.deepEqual(shapes('normal',1),['ring108','fill','ring108']);
  assert.deepEqual(shapes('normal',2),['ring156','pool','ring156']);
  assert.deepEqual(shapes('brutal',0),['ring156','fill','ring108']);
  assert.deepEqual(shapes('brutal',1),['pool','ring156','fill']);
  assert.deepEqual(shapes('brutal',3),['ring156','fill','ring156']);
  for(const phase of [0,1,2,3])assert.equal(shapes('crazed',phase).at(-1),'return');
});

test('A stagger ends a pending cast. It preserves only an already earned opening until its original end',()=>{
  const f=fixture();lure(f);f.machine.interrupt(149);f.until(151);
  assert(!f.machine.busy()&&!f.cues().length);assert.equal(f.machine.multiplier(151),1);
  const open=fixture();lure(open);open.until(205);open.machine.interrupt(205);
  assert.deepEqual(open.cues().map(c=>c.kind),['district-regent-open']);
  open.until(317);assert.equal(open.machine.multiplier(317),1.7);
  open.until(318);assert(!open.cues().length&&!open.machine.busy());
  open.machine.reset(true);assert(!open.machine.releaseAt);
});

test('Crown Crypt back row and tight Baby cover keep a walkable turn, an escape and a legal landing',()=>{
  for(const [id,origin] of [['crown-crypt',{x:873.32,y:931}],['triage-yard',{x:121,y:182.48}],
    ['ossuary-works',{x:334,y:458.5}],['sunken-chapel',{x:692,y:860}]] as const){
    const arena=runtimeArena(id,'baby'),floor={...arena,boss:arena.bossSpawn,radius:58,hazardCircles:arena.lavaPits};
    for(const turn of [1,2]){
      const plan=regentCourt(floor,origin,turn);
      assert(plan&&plan.mirrors.length);
      assert(clearCaliperFloor(floor,plan.landing,plan.end,59));
      assert(distance(plan.landing,floor.boss)>=130);
      for(const m of plan.mirrors){
        const path=regentApproach(floor,origin,m);
        assert(path&&path.length<=315);
        if(id==='crown-crypt'&&turn===1)assert.deepEqual(path.via,{x:1005,y:900});
        if(!path.via)assert(clearCaliperFloor(floor,origin,m,8.98));
        const pool={...m,radius:regentRules.reflectionPool,eye:0};
        assert(dryEscape(floor,m,pool));
      }
      for(const shape of ['pool','ring','wide'] as const){
        const tide=tidePlan(floor,origin,turn,shape);
        assert(tide&&tideHit(origin,origin,tide.mark));
        assert(!tideHit(tide.exit,tide.exit,tide.mark,18));
        assert(clearCaliperFloor(floor,tide.mark,tide.mark,tide.mark.radius));
      }
    }
  }
});

test('The marked survivor, the helper and a player in danger see separate prompts across all fifteen languages',()=>{
  const f=fixture();f.cast();const q=f.court(),peer=actor('two',{x:103,y:103});
  const locales=data.locales.map(row=>row.id);
  assert.equal(new Set(locales.map(regentGuide)).size,15);
  const initial=f.cues();
  move(f.first,q.mirrors[0]);f.until(95);const aligned=f.cues();
  f.until(102);const locked=f.cues();move(f.first,peer);f.until(204);
  const opened=f.cues(),wave=f.tide()!;
  for(const locale of locales){
    const guide=regentGuide(locale);assert(guide.length>=45&&!guide.includes('undefined'));
    const lead=regentHint(locale,3,initial,f.first),help=regentHint(locale,3,initial,peer);
    const wait=regentHint(locale,95,aligned,f.first),escape=regentHint(locale,102,locked,actor('one',q.mirrors[0]));
    const attack=regentHint(locale,204,opened,actor('one',f.c.boss));
    assert.equal(new Set([lead,help,wait,escape,attack]).size,5);
    assert.equal(regentHint(locale,204,opened,actor('one',{x:wave.x+wave.radius-2,y:wave.y})),escape);
    assert.equal(regentHint(locale,wave.at,opened,f.first),attack);
    assert.equal(regentHint(locale,102,locked,peer),regentHint(locale,0,[],peer));
  }
  assert.equal(regentGuide('constructor'),regentGuide('en'));
});

test('Six living staff poses accompany idle. Reduced motion stays still and each bell has its own frequency',()=>{
  const f=fixture();f.cast();const q=f.court();
  move(f.first,q.mirrors[0]);f.until(q.until);
  f.until(152);
  assert.equal(regentFrame(f.cues(),152,false),4);
  f.until(164);
  assert.deepEqual([regentFrame([],0,false),...[0,21,36,39,56].map(n=>regentFrame([q],n,false)),
     regentFrame(f.cues(),164,false)],[0,1,2,3,4,5,6]);
  for(const now of [0,18,37,40,62,152])assert.equal(regentFrame([q,...f.cues()],now,true),0);
  const sounds=Object.entries(bellSoundSpecs).filter(([id])=>id.startsWith('regent-'));
  assert.equal(sounds.length,7);
  for(const [,spec] of sounds)assert.equal(Object.values(bellSoundSpecs).filter(t=>t.frequency===spec.frequency).length,1);
});

test('Both water boundaries, the collision margin and the shrinking dial survive high contrast and reduced motion',()=>{
  const f=fixture();const q=lure(f);move(f.first,{x:540,y:583});f.until(204);
  const ring=f.tide()!;assert(ring.eye>0);
  for(const contrast of [false,true]){
    const rows:unknown[][]=[];
    const pen:object=new Proxy({},{get:(_,key)=>(...args:unknown[])=>{rows.push([key,...args]);return pen;}});
    const g=pen as Parameters<typeof drawRegentCue>[0];
    drawRegentCue(g,g,q,0,true,true,contrast,f.c.boss,f.first,true);
    regentCrown(g,f.c.boss,contrast);
    assert(rows.some(([k])=>k==='fillPath'));
    for(const m of q.mirrors)assert(rows.some(([k,x,y,r])=>k==='strokeCircle'&&x===m.x&&y===m.y&&r===36));
    rows.length=0;
    drawRegentCue(g,g,ring,216,true,true,contrast,f.c.boss);
    for(const r of [ring.eye,ring.radius,ring.eye-9,ring.radius+9])
      assert(rows.some(([k,x,y,n])=>k==='strokeCircle'&&x===ring.x&&y===ring.y&&r===n));
    assert(rows.some(([k,x,y,r])=>k==='arc'&&x===ring.x&&y===ring.y&&r===ring.radius+5));
    assert(!rows.some(([k])=>k==='fillCircle'));
    assert(!rows.flat().some(v=>typeof v==='number'&&!Number.isFinite(v)));
  }
});

test('Real walking and primary fire can earn a team opening on every starting floor',()=>{
  for(const a of data.arenas){
    const g=new Game({mode:'long',maxPlayers:1,arenaSelection:'fixed',openingArenaId:a.id,
      freePlay:{openingBossId:bossId,variant:'normal'}});
    const p=g.addPlayer('solo','Ferrier','soldier');assert(g.start());
    let drains=0,damage=0,locks=0;
    let goal:Vec|undefined;
    const floor={...g.arena,hazardCircles:g.arena.lavaPits};
    for(let n=1;n<=8*HZ&&g.phase==='combat';n++){
      const v=viewOf(g,'solo'),q=v.bossCues.find(c=>c.kind==='district-regent-court');
      if(q&&q.kind==='district-regent-court'&&v.combatTick<q.lock){
        goal=q.mirrors[0];
        assert.equal(signatureHelp(v,'en',p.id),regentHint('en',v.combatTick,v.bossCues,p));
      }
      const tide=v.bossCues.find(c=>c.kind==='district-regent-tide'&&c.warned===v.combatTick);
      if(tide?.kind==='district-regent-tide'){
        assert(tide.drains);locks++;goal=dryEscape(floor,p,tide);assert(goal);
      }
      const d=goal?Math.max(distance(p,goal),13):1;
      const aim=Math.atan2(g.boss.y-p.y,g.boss.x-p.x);
      assert(g.submitInput(p.id,{...idleInput(),sequence:n,clientTick:g.combatTick,
        moveX:goal?(goal.x-p.x)/d:0,moveY:goal?(goal.y-p.y)/d:0,aim,fire:true}));
      const hp=g.boss.health;g.step();
      if(g.director.district.regent.multiplier(g.combatTick)>1)damage+=hp-g.boss.health;
      for(const event of g.drainEvents())if(event.type==='sound'&&event.id==='regent-drain')drains++;
    }
    assert.deepEqual([locks,drains,p.damageTaken],[1,1,0],a.id);assert(damage>0,a.id);
  }
});

test('Normal and advanced forms own every attack, force announced jumps and retire their water at victory',()=>{
  for(const variant of ['normal','brutal','crazed'] as const){
    const g=new Game({mode:'long',maxPlayers:1,freePlay:{openingBossId:bossId,variant}});
    const p=g.addPlayer('solo','Reader','soldier');assert(g.start());
    const attacks:string[]=[];
    for(let n=0;n<14*HZ;n++){
      p.invulnerableUntil=g.combatTick+2;g.step();
      const v=viewOf(g,p.id);
      assert(!v.warnings.length&&!v.bossCues.some(q=>q.kind==='variant-pressure'||q.kind==='brutal-echo'));
      assert.equal(g.brutalVolley.queuedProjectiles,0);
      for(const q of v.bossCues){
        if(q.kind==='district-regent-tide'&&q.at===v.combatTick)attacks.push(q.origin);
        if(q.kind==='district-regent-court'&&q.arrive===v.combatTick)assert.deepEqual(point(v.boss),q.landing);
      }
    }
    assert.equal(attacks.length,variant==='normal'?4:5);
    assert.equal(attacks.at(-1),variant==='crazed'?'return':'wave');
    g.boss.health=0;g.step();finishBossDefeat(g);
    assert(!g.director.district.regent.busy());
    assert(!g.director.district.regent.cues().length);
  }
});
