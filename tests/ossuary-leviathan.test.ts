import assert from 'node:assert/strict';
import test from 'node:test';
import { bellSoundSpecs } from '../src/client/bell-sound.ts';
import { leviathanPose } from '../src/client/leviathan-presentation.ts';
import { leviathanGuide, leviathanHint } from '../src/client/leviathan-text.ts';
import { clearCaliperFloor } from '../src/shared/anatomist-floor.ts';
import { runtimeArena } from '../src/shared/arena-layouts.ts';
import type { SignatureContext } from '../src/shared/boss-director.ts';
import { Game, data } from '../src/shared/game.ts';
import { distance, segmentCircle } from '../src/shared/geometry.ts';
import { spineCircuit } from '../src/shared/leviathan-floor.ts';
import { OssuaryLeviathan, leviathanRules, type LeviathanCue } from '../src/shared/ossuary-leviathan.ts';
import { HZ, idleInput, type BossVariant } from '../src/shared/protocol.ts';
import { viewOf } from '../src/shared/view.ts';

const bossId = 'ossuary-leviathan';
const tick = (seconds: number) => Math.ceil(seconds * HZ);
type Lash = Extract<LeviathanCue, { warnAt: number }>;

function encounter(variant: BossVariant = 'normal', phase = 0, livingParticipants = 1) {
  const boss = new OssuaryLeviathan();
  let serial = 1;
  const damage: { id:string; amount:number; time:number; direct:boolean }[] = [];
  const sounds: string[] = [];
  const c: SignatureContext = { bossId, tick: 0, boss: { x: 800, y: 250 }, radius: 58,
    targets: [{ id:'one', x:800, y:680, oldX:800, oldY:680 }], livingParticipants,
    bounds: { x: 0, y: 0, width: 1600, height: 1000 }, obstacles: [], phase, variant, brutal: variant !== 'normal',
    damageScale: variant === 'normal' ? 1 : 2, id: () => serial++,
    damage: (id, amount, contact) => damage.push({ id, amount, time:c.tick, direct:contact==='direct' }),
    cueSound: id => sounds.push(id), spawnRat: () => {} };
  const tickTo = (target: number) => { while (c.tick < target) { c.tick++; boss.step(c); } };
  const cues = () => boss.cues(c.tick);
  const lash = (style: Lash['style'], rib?: number) => cues().find((cue): cue is Lash =>
    cue.kind === 'raid-leviathan' && cue.style === style && (rib === undefined || cue.rib === rib));
  boss.begin(c);
  return { boss,c,tickTo,cues,lash,damage,sounds };
}

test('Leviathan finds a legal route in every fixed arena, including extra Baby cover in Sunken Chapel', () => {
  for (const {id:arenaId} of data.arenas) for (const {id:form} of data.difficulties) {
    const arena = runtimeArena(arenaId,form);
    const initial = encounter();
    const floor = { bounds:arena.bounds, obstacles:arena.obstacles, hazardCircles:arena.lavaPits };
    const c = { ...initial.c, ...floor, arenaId, boss:{...arena.bossSpawn}, targets:[{id:'one',...arena.playerSpawn,
      oldX:arena.playerSpawn.x,oldY:arena.playerSpawn.y}] };
    const ring=spineCircuit(c,c.targets[0]);
    assert(ring && ring.route.length>390,arenaId+'/'+form);
    const b=new OssuaryLeviathan();
    b.begin(c);
    let travelled=0;
    for(let n=0;n<215;n++){
      const p={...c.boss};
      c.tick++;
      b.step(c);
      travelled+=distance(p,c.boss);
      assert(clearCaliperFloor(floor,p,c.boss,c.radius));
      assert(b.weakPoints().every(rib=>clearCaliperFloor(floor,rib,rib,rib.radius)));
    }
    assert(travelled>470,arenaId+'/'+form);
  }
});

test('Leviathan forms open three distinct numbered ribs in each authored phase order', () => {
  const orders=[[0,1,2],[2,1,0],[1,0,2],[2,0,1]];
  for(const variant of ['normal','brutal','crazed'] as const)for(let phase=0;phase<(variant==='normal'?3:4);phase++){
    const f=encounter(variant,phase), order:number[]=[];
    assert.equal(f.boss.weakPoints().length,0);
    const start=structuredClone(f.cues().find(row=>row.kind==='raid-leviathan'&&row.style==='spine'));
    assert(start?.kind==='raid-leviathan'&&start.style==='spine');
    assert.equal(start.dangerAt,tick(leviathanRules.warningSeconds));
    const snapshots=new Map<number,Lash>();
    for(let t=1;t<=tick(13);t++){
      f.tickTo(t);
      const hot=f.boss.weakPoints();
      assert(hot.length<=1);
      if(hot.length&&order.at(-1)!==hot[0].index)order.push(hot[0].index);
      for(const cue of f.cues())if(cue.kind==='raid-leviathan'&&'warnAt' in cue){
        const known=snapshots.get(cue.id);
        if(known)assert.deepEqual(cue,known);
        else snapshots.set(cue.id,structuredClone(cue));
        assert(cue.at-cue.warnAt>=tick(1.4));
      }
    }
    assert.deepEqual(order,orders[phase]);
    assert.equal([...snapshots.values()].filter(row=>row.style==='rake').length,phase?1:0);
    assert.equal([...snapshots.values()].filter(row=>row.style==='reply').length,variant==='normal'?0:1);
    assert.equal([...snapshots.values()].filter(row=>row.style==='tail').length,variant==='crazed'?1:0);
  }
});

test('A fixed stroke damages one swept actor once and leaves the shown refuge unhurt throughout the release', () => {
  const f=encounter();
  f.tickTo(tick(leviathanRules.warningSeconds));
  const mark=f.lash('stroke',0);
  assert(mark);
  const before={ x:(mark.from.x+mark.to.x)/2, y:(mark.from.y+mark.to.y)/2 };
  f.tickTo(mark.at-1);
  assert.equal(f.damage.length,0);
  Object.assign(f.c.targets[0],before,{oldX:mark.refuge.x,oldY:mark.refuge.y});
  f.c.targets.push({id:'protected',...mark.refuge,oldX:mark.refuge.x,oldY:mark.refuge.y});
  f.tickTo(mark.until-1);
  const stroke=f.damage.filter(row=>row.amount===leviathanRules.strokeDamage);
  assert.deepEqual(stroke,[{id:'one',amount:leviathanRules.strokeDamage,time:mark.at,direct:true}]);
  assert(!f.damage.some(row=>row.id==='protected'));
});

test('Two split ribs open the casket for an exact window and leave a separate Crazed tail strike', () => {
  const f=encounter('crazed',3);
  const ribOrder:number[]=[];
  for(let t=1;t<tick(10);t++){
    f.tickTo(t);
    const prop=f.boss.weakPoints()[0];
    if(!prop)continue;
    const now=f.c.tick;
    assert.equal(f.boss.hit(prop.id,prop.maxHealth+1,now),prop.maxHealth);
    assert.equal(f.boss.hit(prop.id,prop.maxHealth,now),0);
    ribOrder.push(prop.index);
    assert(f.cues().some(cue=>cue.kind==='raid-leviathan'&&'warnAt' in cue&&cue.rib===prop.index&&cue.cancelled));
    if(ribOrder.length===2){
      const opening=f.cues().find(cue=>cue.kind==='raid-leviathan'&&cue.style==='opening');
      assert(opening);
      assert.equal(opening.at,now);
      assert.equal(opening.until,now+tick(leviathanRules.openingSeconds));
      assert.equal(f.boss.bodyMultiplier(opening.until-1),leviathanRules.advancedOpeningMultiplier);
      assert.equal(f.boss.bodyMultiplier(opening.until),leviathanRules.platedMultiplier);
    }
    if(ribOrder.length===3)break;
  }
  assert.deepEqual(ribOrder,[2,0,1]);
  f.tickTo(tick(9.8));
  const reply=f.lash('reply');
  assert(reply?.cancelled);
  const tail=f.lash('tail');
  assert(tail&&!tail.cancelled);
  const middle={x:(tail.from.x+tail.to.x)/2,y:(tail.from.y+tail.to.y)/2};
  f.tickTo(tail.at-1);
  Object.assign(f.c.targets[0],middle,{oldX:middle.x,oldY:middle.y});
  f.tickTo(tail.until-1);
  assert.deepEqual(f.damage.filter(row=>row.amount===leviathanRules.tailDamage*2),
    [{id:'one',amount:leviathanRules.tailDamage*2,time:tail.at,direct:true}]);
  assert(f.sounds.includes('leviathan-casket')&&f.sounds.includes('leviathan-tail'));
});

test('Phase advance preserves projected strokes and a stagger releases all pending Leviathan pressure', () => {
  const f=encounter('brutal');
  f.tickTo(tick(leviathanRules.warningSeconds));
  const first=f.lash('stroke',0)!;
  const exact=structuredClone(first);
  f.c.phase=3;
  f.tickTo(first.at);
  assert.deepEqual(f.lash('stroke',0),exact);
  const before={...f.c.boss};
  f.boss.reset(false);
  f.tickTo(first.at+1);
  assert.equal(f.boss.weakPoints().length,0);
  const cues=f.cues();
  assert.equal(cues.length,1);
  assert(cues[0].kind==='raid-leviathan'&&cues[0].style==='spine'&&cues[0].dangerUntil===0);
  assert(distance(before,f.c.boss)<2);
  f.boss.reset(true);
  assert.equal(f.cues().length,0);
});

test('Rib strength scales with living teammates without counting retinue actors', () => {
  const solo=encounter('normal',0,1);
  const crowd=encounter('normal',0,16);
  solo.c.targets.push({id:'retinue:7',x:800,y:681,oldX:800,oldY:681});
  solo.boss.reset(false);
  solo.boss.begin(solo.c);
  for(const f of [solo,crowd]) f.tickTo(tick(leviathanRules.warningSeconds));
  assert.equal(solo.boss.weakPoints()[0].maxHealth,leviathanRules.splitHealth);
  assert.equal(crowd.boss.weakPoints()[0].maxHealth,Math.ceil(leviathanRules.splitHealth*2.7));
});

test('An ordinary Solo pistol can reach the offset middle rib in the real Raid loop', () => {
  const g=new Game({mode:'raid',openingBossId:bossId,openingArenaId:'ossuary-works',arenaSelection:'fixed',maxPlayers:1,seed:2237});
  const p=g.addPlayer('solo','Rib Reader','soldier');
  assert(g.start());
  p.invulnerableUntil=1e9;
  for(let i=0;i<400&&!g.director.raids.weakPoints().some(q=>q.index===1);i++)g.step();
  const middle=g.director.raids.weakPoints().find(q=>q.index===1);
  assert(middle);
  const floor={...g.arena,hazardCircles:g.arena.lavaPits};
  const flank=Math.atan2(middle.y-g.boss.y,middle.x-g.boss.x);
  const origins=[105,131,165].flatMap(range=>[0,.22,-.22,.45,-.45].map(turn=>({
    x:middle.x+Math.cos(flank+turn)*range,y:middle.y+Math.sin(flank+turn)*range,
  })));
  const origin=origins.find(q=>clearCaliperFloor(floor,q,middle,3)&&clearCaliperFloor(floor,q,q,9)&&
    (segmentCircle(q,middle,g.boss,61)??1)>(segmentCircle(q,middle,middle,31)??1));
  assert(origin);
  Object.assign(p,origin,{oldX:origin.x,oldY:origin.y});
  let shots=0;
  for(let n=0;n<60&&middle.health===middle.maxHealth&&middle.active;n++){
    const lead=distance(p,middle)/760*HZ;
    const aim=Math.atan2(middle.y+(middle.y-middle.oldY)*lead-p.y,middle.x+(middle.x-middle.oldX)*lead-p.x);
    assert(g.submitInput(p.id,{...idleInput(),sequence:p.ack+1,clientTick:g.combatTick,fire:true,aim}));
    g.step();
    shots+=g.drainEvents().filter(e=>e.type==='shots').flatMap(e=>e.shots).filter(s=>s.owner===p.id).length;
  }
  assert(shots>0&&middle.health<middle.maxHealth&&p.damageDealt>0);
  assert(viewOf(g,p.id).bossCues.some(cue=>cue.kind==='raid-leviathan'&&cue.style==='spine'));
});

test('The other survivor gets the exact casket damage bonus on a paid ordinary shot', () => {
  const g=new Game({mode:'raid',openingBossId:bossId,openingArenaId:'ossuary-works',arenaSelection:'fixed',maxPlayers:2,seed:2237});
  const breaker=g.addPlayer('one','First Reader','soldier'), shooter=g.addPlayer('two','Second Reader','soldier');
  assert(g.start());
  breaker.invulnerableUntil=shooter.invulnerableUntil=1e9;
  const broken=new Set<number>();
  for(let i=0;i<400&&broken.size<2;i++){
    g.step();
    const weak=g.director.raids.weakPoints()[0];
    if(weak&&g.director.raids.hit(weak.id,weak.health,g.combatTick)>0)broken.add(weak.id);
  }
  assert.equal(broken.size,2);
  const opening=g.bossCues().find(cue=>cue.kind==='raid-leviathan'&&cue.style==='opening');
  const spine=g.bossCues().find(cue=>cue.kind==='raid-leviathan'&&cue.style==='spine');
  assert(opening&&spine?.kind==='raid-leviathan'&&spine.style==='spine');
  const floor={...g.arena,hazardCircles:g.arena.lavaPits};
  const angle=Math.atan2(spine.points[5].y-spine.points[3].y,spine.points[5].x-spine.points[3].x);
  const origin=Array.from({length:12},(_,n)=>({x:g.boss.x+Math.cos(n*Math.PI/6)*114,y:g.boss.y+Math.sin(n*Math.PI/6)*114}))
    .find(q=>clearCaliperFloor(floor,q,q,9)&&clearCaliperFloor(floor,q,g.boss,4));
  assert(origin);
  Object.assign(shooter,origin,{oldX:origin.x,oldY:origin.y});
  const lead=distance(shooter,g.boss)/760*spine.speed;
  const bearing=Math.atan2(g.boss.y+Math.sin(angle)*lead-shooter.y,g.boss.x+Math.cos(angle)*lead-shooter.x);
  const before={ health:g.boss.health, credit:shooter.damageDealt, magazine:shooter.ammo };
  g.drainEvents();
  let shotDamage=0;
  for(let n=0;n<19&&g.boss.health===before.health;n++){
    assert(g.submitInput(shooter.id,{...idleInput(),sequence:shooter.ack+1,clientTick:g.combatTick,aim:bearing,fire:n===0}));
    g.step();
    for(const event of g.drainEvents())if(event.type==='shots')for(const shot of event.shots)if(shot.owner===shooter.id)shotDamage+=shot.damage;
  }
  assert(shotDamage>0&&shooter.ammo===before.magazine-1);
  assert(g.combatTick<opening.until);
  assert(Math.abs(before.health-g.boss.health-shotDamage*leviathanRules.openingMultiplier)<.000001);
  assert(Math.abs(shooter.damageDealt-before.credit-shotDamage*leviathanRules.openingMultiplier)<.000001);
});

test('Leviathan cues keep the public clocks, pose, sounds and all fifteen guides aligned', () => {
  const f=encounter();
  const hidden='PRIVATE_FIXTURE';
  Object.assign(f.c.targets[0],{hidden});
  f.tickTo(tick(leviathanRules.warningSeconds));
  const mark=f.lash('stroke',0)!;
  const now=f.c.tick;
  assert.equal(leviathanPose(f.cues(),now,false).frame,2);
  assert.equal(leviathanPose(f.cues(),now,true).frame,0);
  assert(!JSON.stringify(f.cues()).includes(hidden));
  assert.deepEqual(Object.keys(mark.refuge).sort(),['x','y']);
  const localized=new Set(data.locales.map(row=>leviathanGuide(row.id)));
  assert.equal(localized.size,15);
  assert.match(leviathanHint('en',now,f.cues()),/two ribs/);
  f.tickTo(mark.at);
  assert.equal(leviathanPose(f.cues(),mark.at,false).frame,4);
  const tones=Object.entries(bellSoundSpecs).filter(([key])=>key.startsWith('leviathan-')).map(([,tone])=>tone.frequency);
  assert.equal(new Set(tones).size,5);
});
