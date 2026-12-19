import assert from 'node:assert/strict';
import test from 'node:test';
import { runtimeArena } from '../src/shared/arena-layouts.ts';
import { Game } from '../src/shared/game.ts';
import { distance } from '../src/shared/geometry.ts';
import { idleInput, type Vec } from '../src/shared/protocol.ts';
import { RaidDirector, type RaidCue, type RaidProp, type TripletGap } from '../src/shared/raid-director.ts';
import { tripletClear, tripletFloor, tripletPassage } from '../src/shared/triplet-floor.ts';
import type { VariantPressureCue } from '../src/shared/variant-pressure.ts';
import { viewOf } from '../src/shared/view.ts';

const attack = { kind:'beam' as const,count:3,speed:0,damage:16,telegraph:1.5 };
const bellIds = new Set(['triplet-call','triplet-answer','triplet-third']);
const angle = (from: Vec, to: Vec) => Math.atan2(to.y-from.y,to.x-from.x);

function setup(phase=0, brutal=false) {
  const director = new RaidDirector();
  let serial=0;
  const target = { id:'solo',x:560,y:650,oldX:560,oldY:650 };
  const damage: number[] = [], notes: string[] = [];
  const context: Parameters<RaidDirector['cast']>[0] = {
    tick:0, bossId:'bell-triplets', boss:{x:700,y:260}, radius:58,
    targets:[target], obstacles:[], bounds:{x:100,y:70,width:1200,height:860},
    phase, brutal, damageScale:1, id:()=>++serial,
    damage:(_player, amount)=>damage.push(amount), spawnRat(){},
    cueSound:id=>notes.push(id), hazardCircles:[],
  };
  director.reset('bell-triplets',true);
  const props=()=>director.cues().filter((cue):cue is RaidProp=>cue.kind==='raid-prop' && cue.role==='keeper');
  const gaps=()=>director.cues().filter((cue):cue is TripletGap=>cue.kind==='raid-gap');
  const beams=()=>director.cues().filter((cue):cue is Extract<RaidCue,{kind:'raid-lane'}>=>
    cue.kind==='raid-lane' && cue.style==='beam');
  const cast=()=>{ assert(director.cast(context,target,attack)); director.step(context); };
  return {director,context,target,damage,notes,props,gaps,beams,cast};
}

test('every Bell Triplets release has two exact beam segments and an honest center passage', () => {
  for (const [phase,brutal,expected] of [[0,false,1],[1,false,1],[2,false,2],[0,true,1],[1,true,2],[3,true,3]] as const) {
    const f=setup(phase,brutal);
    f.cast();
    assert.equal(f.gaps().length,expected);
    assert.equal(f.beams().length,expected*2);
    assert.equal(f.props().length,3);
    assert.equal(f.props().filter(row=>row.active).length,1);
    assert.equal(f.gaps()[0].axis,'east-west');
    const casters=new Set(f.gaps().map(row=>row.caster));
    assert.equal(casters.size,brutal?expected:1);
    for (const warning of f.gaps()) {
      assert(warning.at-warning.warnAt>=33 && warning.at<warning.until);
      const lanes=f.beams().filter(lane=>lane.at===warning.at);
      assert(lanes.every(lane=>lane.warnAt===warning.warnAt && lane.until===warning.until && lane.dependencies[0]===warning.caster));
      const [a,b]=lanes;
      const clear=warning.axis==='east-west' ? b.x1-a.x2 : b.y1-a.y2;
      assert.equal(clear-a.width,tripletFloor.gap);
      assert.equal(warning.x,f.gaps()[0].x);
      assert.equal(warning.y,f.gaps()[0].y);
    }
  }
});

test('interrupting one Brutal keeper preserves the other two future replies and their clocks', () => {
  const f=setup(3,true);
  f.cast();
  const warnings=f.gaps().map(row=>structuredClone(row));
  const first=f.props().find(keeper=>keeper.id===warnings[0].caster)!;
  assert.equal(f.director.hit(first.id,first.maximumInterrupt-1,0),first.maximumInterrupt-1);
  assert(f.beams().every(lane=>!lane.disabled));
  f.director.hit(first.id,1,0);
  assert(f.gaps().find(row=>row.id===warnings[0].id)?.disabled);
  assert.deepEqual(f.gaps().slice(1),warnings.slice(1));
  assert.equal(f.beams().filter(row=>row.disabled).length,2);
  for (let n=1;n<=warnings[2].warnAt;n++) {
    f.context.tick=n;
    f.director.step(f.context);
  }
  assert.deepEqual(f.notes,['triplet-call','triplet-answer','triplet-third']);
  assert.deepEqual(f.props().filter(keeper=>keeper.active).map(keeper=>keeper.id),[warnings[2].caster]);
  assert(!f.damage.length,'the shared refuge lies outside the two live beams');
});

test('the Normal reply receives its own interrupt window even when the first toll was stopped', () => {
  const f=setup(2,false);
  f.cast();
  const [first,reply]=f.gaps();
  assert.equal(first.caster,reply.caster);
  const caster=f.props().find(p=>p.id===first.caster)!;
  f.director.hit(caster.id,caster.maximumInterrupt,0);
  assert(first.disabled && !reply.disabled);
  f.context.tick=reply.warnAt;
  f.director.step(f.context);
  assert(caster.active);
  assert.equal(caster.interrupt,caster.maximumInterrupt);
  f.director.hit(caster.id,caster.maximumInterrupt,f.context.tick);
  assert(reply.disabled);
  assert(f.beams().every(row=>row.disabled));
});

test('a horizontal warning keeps its authored release through a new phase and swept contact respects the real gap', () => {
  const f=setup();
  f.cast();
  const tell=structuredClone(f.gaps()[0]);
  const first=structuredClone(f.beams()[0]);
  f.context.phase=2;
  f.context.tick=tell.at-1;
  f.director.step(f.context);
  assert.deepEqual(f.gaps()[0],tell);
  assert.deepEqual(f.beams()[0],first);
  const y=first.y1;
  Object.assign(f.target,{x:(first.x1+first.x2)/2,y:y+40,oldX:(first.x1+first.x2)/2,oldY:y-40});
  f.context.tick=tell.at;
  f.director.step(f.context);
  const caster=f.props().find(keeper=>keeper.id===tell.caster)!;
  assert(!caster.active);
  f.director.hit(caster.id,caster.maximumInterrupt,tell.at);
  assert(!f.gaps()[0].disabled);
  assert(f.beams().every(lane=>!lane.disabled));
  assert(f.damage.length===1 && f.damage[0]>0);
  const before=f.damage.length;
  Object.assign(f.target,{x:tell.x,y:tell.y+36,oldX:tell.x,oldY:tell.y-36});
  f.context.tick+=16;
  f.director.step(f.context);
  assert.equal(f.damage.length,before);
  f.director.cancelTripletCast();
  assert.deepEqual(f.gaps(),[]);
  assert.deepEqual(f.beams(),[]);
  assert.equal(f.props().length,3);
  assert(f.props().every(keeper=>!keeper.active));
});

test('a Bell passage can start flush with legal cover and cannot promise a path from inside masonry', () => {
  const floor={bounds:{x:0,y:0,width:1200,height:900},walls:[{x:180,y:345,width:180,height:200}],pits:[]};
  const squeezed={x:370,y:450};
  assert(!tripletClear(floor,squeezed,squeezed,11));
  const route=tripletPassage(floor,squeezed,['east-west','north-south']);
  assert(route);
  const hinge=route.turn ?? squeezed;
  assert(tripletClear(floor,squeezed,hinge,9));
  assert(tripletClear(floor,hinge,route.aim,9));
  assert.equal(tripletPassage(floor,{x:355,y:450},['east-west','north-south']),undefined);
});

test('live keepers move legal separate bodies and announce ring pulses from an actual keeper', () => {
  for (const arenaId of ['ossuary-works','bell-foundry','crown-crypt'] as const) {
    const game=new Game({mode:'raid',difficulty:'normal',seed:77,openingArenaId:arenaId,arenaSelection:'fixed',
      freePlay:{openingBossId:'bell-triplets',variant:'normal'}});
    const player=game.addPlayer('solo','Measure','soldier');
    assert(game.start());
    const arena=runtimeArena(arenaId,'normal');
    const travel = new Map<number,number>();
    const seen = new Set<number>(), actualNotes: string[]=[];
    let newRing=false;
    for (let index=0;index<180;index++) {
      player.invulnerableUntil=game.combatTick+2;
      assert(game.submitInput(player.id,{...idleInput(),sequence:player.ack+1,clientTick:game.combatTick}));
      game.step();
      const view=viewOf(game,player.id);
      const props=view.bossCues.filter((cue):cue is RaidProp=>cue.kind==='raid-prop'&&cue.role==='keeper');
      assert.equal(props.length,3);
      const floor={bounds:arena.bounds,pits:arena.lavaPits,walls:arena.obstacles};
      for (const part of props) {
        const previous={x:part.oldX,y:part.oldY};
        const length=distance(previous,part);
        assert(length<4);
        assert(tripletClear(floor,previous,part,tripletFloor.keeperRadius));
        assert(props.every(other=>other===part || distance(part,other)>=part.radius+other.radius));
        travel.set(part.id,(travel.get(part.id)??0)+length);
      }
      for (const warning of view.warnings.filter(row=>row.kind==='ring' && !seen.has(row.id))) {
        seen.add(warning.id);
        assert(props.some(prop=>distance({x:prop.oldX,y:prop.oldY},warning)<1 || distance(prop,warning)<1));
        newRing=true;
      }
      actualNotes.push(...game.drainEvents().flatMap(event=>event.type==='sound' && bellIds.has(event.id)?[event.id]:[]));
    }
    assert(newRing && actualNotes.includes('triplet-call'));
    assert([...travel.values()].every(n=>n>25),arenaId);
  }
});

test('the Bell Triplets take turns with Brutal and Crazed pressure without cancelling an announced lane', () => {
  for (const variant of ['brutal','crazed'] as const) {
    const game = new Game({mode:'raid',difficulty:'normal',seed:77,openingArenaId:'bell-foundry',
      arenaSelection:'fixed',freePlay:{openingBossId:'bell-triplets',variant}});
    const player = game.addPlayer('solo','Measure','soldier');
    assert(game.start());
    const announced = new Map<number, { at:number; until:number }>();
    const bells = new Set<number>(), purple = new Set<number>(), rings = new Set<number>();
    let ringProjectiles = 0;
    for (let index=0; index<1200; index++) {
      player.invulnerableUntil = game.combatTick+2;
      assert(game.submitInput(player.id,{...idleInput(),sequence:player.ack+1,clientTick:game.combatTick}));
      game.step();
      const now = game.combatTick;
      const state = viewOf(game,player.id);
      const cues = state.bossCues;
      for (const warning of state.warnings) if (warning.kind==='ring') rings.add(warning.id);
      assert(cues.every(cue=>cue.kind!=='brutal-echo'));
      const gaps = cues.filter((cue):cue is TripletGap=>
        cue.kind==='raid-gap' && !cue.disabled && cue.warnAt<=now && now<cue.until);
      const pressure = cues.filter((cue):cue is VariantPressureCue=>cue.kind==='variant-pressure' && now<cue.until);
      assert(!gaps.length || !pressure.length, variant+' '+now);
      for (const cue of [...gaps,...pressure]) {
        (cue.kind==='raid-gap' ? bells : purple).add(cue.id);
        const timing = {at:cue.at,until:cue.until};
        if (announced.has(cue.id)) assert.deepEqual(timing,announced.get(cue.id));
        else announced.set(cue.id,timing);
      }
      for (const [id,timing] of announced) {
        if (now>=timing.until) announced.delete(id);
        else assert(cues.some(cue=>cue.id===id), variant+' '+id);
      }
      for (const event of game.drainEvents()) if (event.type==='shots') {
        ringProjectiles+=event.shots.filter(shot=>shot.owner==='hostile').length;
      }
    }
    assert(bells.size>=2 && purple.size>=2, variant);
    assert(rings.size>=2 && ringProjectiles>=2*28, variant);
  }
});
