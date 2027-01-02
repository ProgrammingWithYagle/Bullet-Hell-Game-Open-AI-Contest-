import assert from 'node:assert/strict';
import test from 'node:test';
import type { SignatureContext } from '../src/shared/boss-director.ts';
import { clearColossusFloor, colossusFloor, planColossusDrag } from '../src/shared/colossus-floor.ts';
import { Game, data } from '../src/shared/game.ts';
import { distance, segmentRect } from '../src/shared/geometry.ts';
import { HZ, idleInput, type Vec } from '../src/shared/protocol.ts';
import { RaidDirector, raidMovement, type RaidLane, type RaidProp } from '../src/shared/raid-director.ts';
import { serviceBeamContact } from '../src/shared/service-director.ts';
import { colossusGuide, colossusHint } from '../src/client/chain-colossus-text.ts';

const id='chain-colossus';
const bossOrigin={x:800,y:245}, start={x:755,y:650};
const pylon=(cue:{kind:string;role?:string}):cue is RaidProp=>cue.kind==='raid-prop' && cue.role==='pylon';
const pull=(cue:{kind:string;style?:string}):cue is RaidLane=>cue.kind==='raid-lane' && cue.style==='pull';

function fixture(phase=0,variant:'normal'|'brutal'|'crazed'='normal') {
  const director=new RaidDirector();
  const marks:string[]=[], hurt:{id:string;amount:number}[]=[], shots:number[][]=[];
  const player={...start,id:'party',oldX:start.x,oldY:start.y};
  let serial=0;
  const ctx:SignatureContext={tick:0,boss:{...bossOrigin},bossId:id,phase,variant,brutal:variant!=='normal',
    radius:58,damageScale:1,bounds:{x:70,y:30,width:1460,height:930},targets:[player],obstacles:[],hazardCircles:[],
    id:()=>++serial,damage:(id,amount)=>hurt.push({id,amount}),spawnRat(){},
    emitHostile:({x,y},angle,speed)=>shots.push([x,y,angle,speed]),cueSound:sound=>marks.push(sound)};
  director.reset(id,true);
  const cast=()=>director.cast(ctx,player,{kind:'hook',interval:8,count:3,damage:13,speed:180,telegraph:1.6});
  const advance=(to:number)=>{while(ctx.tick<to) {ctx.tick++;director.step(ctx);}};
  return {director,ctx,player,advance,cast,marks,hurt,shots};
}

test('a real pull follows the arrow toward the linked pylon and stops at its end', () => {
  const f=fixture();
  assert(f.cast());
  const stroke=f.director.cues().find(pull);
  assert(stroke?.escape && stroke.warnAt===0 && stroke.at===54);
  const anchors=f.director.cues().filter(pylon);
  assert.equal(anchors.length,3);
  assert.deepEqual(stroke.dependencies,anchors.map(anchor=>anchor.id));
  assert.equal(stroke.x2,anchors[0].x);
  assert.equal(stroke.y2,anchors[0].y);
  assert(clearColossusFloor(colossusFloor(f.ctx),f.player,stroke.escape,11));
  assert(!serviceBeamContact(stroke.escape,stroke.escape,stroke,9));
  assert.deepEqual(raidMovement(f.director.cues(),f.player,stroke.at-1),{x:0,y:0});
  f.advance(stroke.at);
  const velocity=raidMovement(f.director.cues(),f.player,stroke.at);
  assert(Math.abs(Math.hypot(velocity.x,velocity.y)-45)<1e-8);
  const remaining={x:stroke.x2-f.player.x,y:stroke.y2-f.player.y};
  assert(remaining.x*velocity.x+remaining.y*velocity.y>0);
  const endForce=raidMovement(f.director.cues(),{x:stroke.x2,y:stroke.y2},stroke.at);
  assert.equal(Math.hypot(endForce.x,endForce.y),0);
  f.director.hit(anchors[2].id,anchors[2].health,f.ctx.tick);
  assert(!f.director.cues().some(pull));
  assert.equal(f.director.bodyMultiplier(f.ctx.tick+119),1.5);
  assert.equal(f.director.bodyMultiplier(f.ctx.tick+120),1);
});

test('an advanced break stops its lane and snap without erasing the next anchor', () => {
  const f=fixture(2,'brutal');
  f.cast();
  const first=f.director.cues().find(pull);
  assert(first && first.dependencies.length===1);
  const [linked,other]=f.director.cues().filter(pylon);
  assert.equal(f.director.cues().filter(pylon).length,2);
  f.advance(first.at);
  f.ctx.phase=3;
  assert.deepEqual(f.director.cues().find(pull),first);
  f.director.hit(linked.id,linked.health,f.ctx.tick);
  assert(!f.director.cues().some(pull));
  assert(f.director.weakPoints().some(row=>row.id===other.id && row.health===220));
  f.advance(f.ctx.tick+118);
  assert(f.director.cues().some(row=>row.kind==='raid-colossus' && row.style==='recovery'));
  assert(!f.director.cues().some(row=>row.kind==='raid-colossus' && row.style==='snap'));
  f.advance(first.at+136);
  const reply=f.director.cues().find(cue=>pull(cue) || cue.kind==='raid-colossus' && cue.style==='ring');
  assert(reply && reply.id!==first.id);
  assert(reply.kind==='raid-lane'?reply.dependencies[0]===other.id:reply.anchor===other.id);
  assert.notDeepEqual(f.ctx.boss,bossOrigin);
  f.director.reset('constable',true);
  assert.deepEqual(f.director.cues(),[]);
  assert.equal(f.director.bodyMultiplier(f.ctx.tick),1);
});

test('a break holds the body still during recovery and leaves the last two final-phase anchors available', () => {
  const f=fixture(3,'crazed');
  f.cast();
  const first=f.director.cues().find(pull);
  const [active,...later]=f.director.cues().filter(pylon);
  assert(first && later.length===2);
  f.advance(first.at-4);
  const stop={...f.ctx.boss};
  assert.notDeepEqual(stop,bossOrigin);
  f.director.hit(active.id,active.health,f.ctx.tick);
  f.advance(first.at+110);
  assert.deepEqual(f.ctx.boss,stop);
  assert.deepEqual(f.director.weakPoints().map(row=>row.id),later.map(row=>row.id));
  assert(f.director.cues().some(cue=>cue.kind==='raid-colossus' && cue.style==='recovery'));
});

test('the snap gives its own warning and applies one swept contact per actor', () => {
  const f=fixture(1);
  f.cast();
  const first=f.director.cues().find(pull)!;
  assert(first && !f.director.cues().some(cue=>cue.kind==='raid-colossus' && cue.style==='snap'));
  f.advance(first.until-30);
  const snap=f.director.cues().find(cue=>cue.kind==='raid-colossus' && cue.style==='snap');
  assert(snap?.kind==='raid-colossus' && snap.style==='snap');
  assert(snap.at===first.until && snap.at-snap.warnAt>=34);
  const x=(first.x1+first.x2)/2,y=(first.y1+first.y2)/2;
  Object.assign(f.player,{x,y,oldX:x,oldY:y});
  f.advance(snap.at-1);
  assert.deepEqual(f.hurt,[]);
  f.advance(snap.until+1);
  assert.deepEqual(f.hurt,[{id:f.player.id,amount:16}]);
  assert.deepEqual(f.marks,['colossus-pull','colossus-snap']);
});

test('narrow ground gives a warned ring and no force through stone or lava', () => {
  const f=fixture(1,'crazed');
  f.ctx.obstacles=[
    {x:600,y:500,width:132,height:330},{x:780,y:500,width:132,height:330},
    {x:732,y:500,width:48,height:91},{x:732,y:725,width:48,height:104},
  ];
  f.ctx.hazardCircles=[{x:755,y:610,radius:8}];
  assert.equal(planColossusDrag(colossusFloor(f.ctx),f.player,0),undefined);
  f.cast();
  const ring=f.director.cues().find(cue=>cue.kind==='raid-colossus' && cue.style==='ring');
  assert(ring?.kind==='raid-colossus' && ring.style==='ring');
  assert(!f.director.cues().some(pull));
  assert(ring.at-ring.warnAt>=54);
  f.advance(ring.at-1);
  assert(!f.shots.length);
  f.advance(ring.at);
  assert.equal(f.shots.length,14);
  assert(f.shots.every(([x,y])=>x===ring.x && y===ring.y));
});

test('an ordinary Raid purchase lets a player break the marked pylon with legal shots', () => {
  const game=new Game({mode:'raid',difficulty:'normal',maxPlayers:1,seed:413,openingArenaId:'ossuary-works',
    arenaSelection:'fixed',freePlay:{openingBossId:id,variant:'normal'}});
  const player=game.addPlayer('solo','Anchor test','soldier');
  assert(game.transact(player.id,{id:'weapon',kind:'weapon',item:'soldier-2'}).ok);
  assert(game.transact(player.id,{id:'damage',kind:'upgrade',item:'damage'}).ok);
  assert(game.start());
  let recovery:Vec|undefined, shots=0, anchorSeen=false, breakSound=false;
  for(let tick=0;tick<400 && !recovery;tick++) {
    const cues=game.bossCues(), now=game.combatTick;
    const active=cues.filter(pylon).find(cue=>cue.active);
    anchorSeen ||= !!active;
    const target=active??game.boss;
    const aim=Math.atan2(target.y-player.y,target.x-player.x);
    const clear=!game.arena.obstacles.some(wall=>segmentRect(player,target,wall,2)!==null);
    assert(game.submitInput(player.id,{...idleInput(),sequence:player.ack+1,clientTick:now,aim,
      moveX:clear?0:Math.cos(aim),moveY:clear?0:Math.sin(aim),fire:!!active && clear}));
    game.step();
    for(const event of game.drainEvents()) {
      if(event.type==='shots') shots+=event.shots.filter(shot=>shot.owner===player.id).length;
      if(event.type==='sound' && event.id==='colossus-break') breakSound=true;
    }
    const cue=game.bossCues().find(cue=>cue.kind==='raid-colossus' && cue.style==='recovery');
    if(cue?.kind==='raid-colossus' && cue.style==='recovery') recovery=cue;
  }
  assert(anchorSeen && shots>2 && recovery && breakSound);
  assert(distance(recovery,game.boss)<.01);
  assert.equal(game.director.raids.bodyMultiplier(game.combatTick),1.5);
});

test('all issued languages distinguish the lane, snap, ring and recovery', () => {
  for(const {id} of data.locales) {
    const cues=['pull','snap','ring','recovery'] as const;
    const labels=cues.map(cue=>colossusHint(3,'crazed',id,cue));
    assert(labels.every(label=>label.length>18 && colossusGuide(id).includes(label)),id);
    assert.equal(new Set(labels).size,cues.length,id);
  }
  assert.equal(HZ,30);
});
