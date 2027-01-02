import assert from 'node:assert/strict';
import test from 'node:test';
import type { SignatureContext } from '../src/shared/boss-director.ts';
import { Game } from '../src/shared/game.ts';
import { distance, segmentCircle, segmentRect } from '../src/shared/geometry.ts';
import { HourglassWidow, type HourglassCue } from '../src/shared/hourglass-widow.ts';
import { DT, idleInput } from '../src/shared/protocol.ts';
import { hourglassFrame, hourglassGuide, hourglassHint } from '../src/client/hourglass-widow-text.ts';

type Fan = Extract<HourglassCue,{style:'fan'}>;

function fixture(phase=0, variant:'normal'|'brutal'|'crazed'='normal') {
  const widow=new HourglassWidow(), target={id:'member',x:630,y:720,oldX:630,oldY:720};
  const shots:Array<[number,number,number,number,number,number,number,number|undefined]>=[], sounds:string[]=[];
  let id=0;
  const context:SignatureContext = {tick:0,bossId:'hourglass-widow',boss:{x:630,y:235},phase,
    radius:58,variant,brutal:variant!=='normal',damageScale:1,bounds:{x:40,y:55,width:1220,height:825},
    obstacles:[{x:815,y:382,width:106,height:245},{x:350,y:430,width:87,height:202}],hazardCircles:[],
    targets:[target],id:()=>++id,damage:()=>assert.fail('fans use legal bolts'),spawnRat(){},
    cueSound:note=>sounds.push(note),emitHostile:(point,aim,speed,damage,radius,range)=>
      shots.push([context.tick,point.x,point.y,aim,speed,damage,radius,range]),
  };
  const at=(n:number)=>{for (let tick=context.tick;tick<=n;tick++) { context.tick=tick; widow.step(context); }};
  const fans=()=>widow.cues(context.tick).filter((cue):cue is Fan=>cue.style==='fan');
  return {widow,context,target,shots,sounds,at,fans};
}

test('the Widow warns before the first fan and replays every real trajectory once even when players move', () => {
  const f=fixture();
  f.widow.cast(f.context,f.target,0);
  const [first]=f.fans();
  assert(first.beat==='first' && first.at===45 && first.spokes.length===11);
  f.at(44);
  assert(!f.shots.length);
  f.at(45);
  assert.equal(f.shots.length,11);
  assert.deepEqual(f.shots.map(shot=>shot[7]),first.spokes.map(({from,to})=>distance(from,to)));
  const original=f.shots.map(hit=>hit.slice(1));
  f.target.x=1090;
  f.at(46);
  const replay=f.fans().find(cue=>cue.beat==='replay')!;
  assert.deepEqual(replay.spokes,first.spokes);
  assert.equal(replay.at-first.at,75);
  f.at(replay.at);
  assert.deepEqual(f.shots.slice(11).map(hit=>hit.slice(1)),original);
  f.at(250);
  assert.equal(f.shots.length,22);
  assert.deepEqual(f.sounds,['hourglass-first','hourglass-return']);
});

test('advanced phases walk on clear floor and announce a distinct third fan after the old replay', () => {
  for (const [phase,variant] of [[2,'brutal'],[3,'crazed']] as const) {
    const f=fixture(phase,variant);
    f.widow.cast(f.context,f.target,0);
    const move=f.widow.cues(0).find(cue=>cue.style==='stride');
    assert(move);
    assert(f.context.obstacles.every(wall=>segmentRect(move.from,move.to,wall,f.context.radius)===null));
    f.at(170);
    assert.deepEqual({x:f.context.boss.x,y:f.context.boss.y},move.to);
    const answer=f.fans().find(cue=>cue.beat==='answer')!;
    assert.equal(answer.at,180);
    assert(answer.at-answer.warnAt>=40);
    assert.deepEqual({x:answer.x,y:answer.y},move.to);
    assert(!f.shots.some(shot=>shot[0]===answer.at));
    f.at(answer.at);
    const struck=f.shots.filter(shot=>shot[0]===answer.at);
    assert.equal(struck.length,phase===3?11:9);
    assert(struck.every(shot=>shot[1]===move.to.x && shot[2]===move.to.y));
    assert.deepEqual(f.sounds,['hourglass-first','hourglass-return','hourglass-cross']);
  }
});

test('the dashed guide stops at cover and a phase change leaves recorded paths and deadlines in place', () => {
  const f=fixture(1);
  f.context.obstacles.push({x:600,y:440,width:61,height:55});
  f.widow.cast(f.context,f.target,0);
  const [first]=f.fans();
  const center=first.spokes[Math.floor(first.spokes.length/2)];
  assert(center.to.y<435 && center.to.y>434.9);
  assert(f.context.obstacles.every(wall=>segmentRect(center.from,center.to,wall,5)===null));
  f.context.phase=2;
  f.at(46);
  const replay=f.fans().find(cue=>cue.beat==='replay')!;
  assert.deepEqual(replay.spokes,first.spokes);
  assert.equal(replay.at,120);
  f.widow.reset();
  f.at(200);
  assert.equal(f.shots.length,11);
  assert.equal(f.widow.cues(200).length,0);
});

test('Widow guidance distinguishes the recorded origin from an advanced new warning', () => {
  assert.match(hourglassHint(0,'normal','en'),/dashed.*same place/);
  assert.match(hourglassHint(1,'normal','en'),/walks.*replay still/);
  assert.match(hourglassHint(1,'crazed','en'),/dotted.*own warning/);
  assert.match(hourglassHint(1,'crazed','en',true),/double chevron.*extra damage/);
  assert.match(hourglassGuide('en','crazed'),/dotted.*double chevron/);
});

test('the Widow settles into one marked vulnerability after the last release', () => {
  for(const variant of ['normal','crazed'] as const) {
    const f=fixture(2,variant);
    const nextCast=f.widow.cast(f.context,f.target,0);
    const last=variant==='crazed'?180:120;
    f.at(last+10);
    assert.equal(f.widow.bodyMultiplier(f.context.tick),1);
    assert(!f.widow.cues(f.context.tick).some(cue=>cue.style==='recovery'));
    f.at(last+11);
    const recovery=f.widow.cues(f.context.tick).find(cue=>cue.style==='recovery');
    assert(recovery && recovery.at===last+11 && recovery.until-recovery.at===96);
    assert.deepEqual({x:recovery.x,y:recovery.y},f.context.boss);
    assert.equal(f.widow.bodyMultiplier(recovery.at),variant==='crazed'?1.65:1.35);
    assert.equal(hourglassFrame([recovery],recovery.at,false),6);
    assert.equal(hourglassFrame([recovery],recovery.at,true),0);
    assert(nextCast>recovery.until);
    f.at(recovery.until);
    assert.equal(f.widow.bodyMultiplier(f.context.tick),1);
    assert(!f.widow.cues(f.context.tick).some(cue=>cue.style==='recovery'));
  }
});

test('real Widow bolts stop at the announced range and cover endpoints', () => {
  const game=new Game({mode:'endless',difficulty:'normal',arenaSelection:'fixed',openingArenaId:'crown-crypt',
    maxPlayers:1,seed:441,freePlay:{openingBossId:'hourglass-widow',variant:'crazed'}});
  const player=game.addPlayer('solo','Measure','tank');
  assert(game.start());
  const step=()=>{
    player.invulnerableUntil=game.combatTick+2;
    assert(game.submitInput(player.id,{...idleInput(),sequence:player.ack+1,clientTick:game.combatTick}));
    game.step();
    return game.drainEvents();
  };
  let first:Fan|undefined;
  while(game.combatTick<180 && !first) {
    step();
    first=game.bossCues().find((cue):cue is Fan=>cue.kind==='endless-hourglass' && cue.style==='fan' && cue.beat==='first');
  }
  assert(first);
  const available=first.spokes.filter(({from,to})=>segmentCircle(from,to,player,30)===null)
    .map(spoke=>({...spoke,range:distance(spoke.from,spoke.to)}));
  const full=available.find(spoke=>spoke.range>659);
  const covered=available.find(({from,to,angle,range})=>range<550 && game.arena.obstacles.some(wall=>
    segmentRect(from,{x:to.x+Math.cos(angle),y:to.y+Math.sin(angle)},wall,5)!==null));
  assert(full && covered);
  while(game.combatTick<first.at-1) step();
  assert(!game.shots.size);
  const released=step().flatMap(event=>event.type==='shots'?event.shots:[]);
  const paths=[full,covered].map(path=>{
    const proj=released.find(shot=>shot.owner==='hostile' && distance(shot,path.from)<.01 &&
      Math.abs(Math.atan2(shot.vy,shot.vx)-path.angle)<.005);
    assert(proj);
    return {proj,path,last:0};
  });
  for(let elapsed=0; elapsed<150 && paths.some(({proj})=>game.shots.has(proj.id)); elapsed++) {
    for(const entry of paths) {
      const live=game.shots.get(entry.proj.id);
      if(live) entry.last=distance(live,entry.path.from);
    }
    step();
  }
  for(const {proj,path,last} of paths) {
    assert(!game.shots.has(proj.id));
    assert(last<=path.range && path.range-last<=Math.hypot(proj.vx,proj.vy)*DT+.01);
  }
});
