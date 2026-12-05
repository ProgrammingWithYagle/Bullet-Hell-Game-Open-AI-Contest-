import { DT, HZ, type Vec } from './protocol.ts';
import { clamp, distance, segmentCircle, segmentRect, type Rect } from './geometry.ts';
import type { SignatureContext } from './boss-director.ts';
import { bossMovementBounds } from './boss-body-bounds.ts';

export type HourglassSound = 'hourglass-first' | 'hourglass-return' | 'hourglass-cross';
type Release = 'first' | 'replay' | 'answer';
type Shot = { angle:number; from:Vec; to:Vec };
type Beat = {
  id:number; style:Release; origin:Vec; warnAt:number; at:number; until:number; speed:number; damage:number;
  spokes:readonly Shot[]; sounded:boolean; emitted:boolean;
};
type Stride = { id:number; from:Vec; to:Vec; at:number; until:number };
type Recovery = { id:number; at:number; until:number; multiplier:number };

export type HourglassCue =
  | {kind:'endless-hourglass'; style:'fan'; id:number; beat:Release; x:number; y:number; warnAt:number; at:number; until:number;
      spokes:readonly Shot[]}
  | {kind:'endless-hourglass'; style:'stride'; id:number; from:Vec; to:Vec; at:number; until:number}
  | {kind:'endless-hourglass'; style:'recovery'; id:number; x:number; y:number; at:number; until:number};

export const hourglassRules = {
  initialWarning:1.5, replayDelay:2.5, thirdDelay:2.0,
  replyWarning:1.35, radius:5, guideRange:660, cycle:9,
  recoverySeconds:3.2, recoveryMultiplier:1.35, advancedRecoveryMultiplier:1.65,
  arc:Math.PI*.7,
} as const;
const ticks=(seconds:number)=>Math.ceil(seconds*HZ);
const world:Rect = {x:0,y:0,width:1600,height:1000};
const directions=[-1,1] as const;
const note:Record<Release,HourglassSound>={first:'hourglass-first', replay:'hourglass-return', answer:'hourglass-cross'};

function guideEnd(origin:Vec, angle:number, context: SignatureContext) {
  const destination={x:origin.x+Math.cos(angle)*hourglassRules.guideRange,
    y:origin.y+Math.sin(angle)*hourglassRules.guideRange};
  const bounds=context.bounds??world;
  const radius=hourglassRules.radius;
  const inset={x:bounds.x+radius,y:bounds.y+radius,width:bounds.width-2*radius,height:bounds.height-2*radius};
  if (origin.x<inset.x || origin.x>inset.x+inset.width || origin.y<inset.y || origin.y>inset.y+inset.height) return origin;
  const dx=destination.x-origin.x, dy=destination.y-origin.y;
  const edgeX=dx>0?(inset.x+inset.width-origin.x)/dx:dx<0?(inset.x-origin.x)/dx:Infinity;
  const edgeY=dy>0?(inset.y+inset.height-origin.y)/dy:dy<0?(inset.y-origin.y)/dy:Infinity;
  let fraction=Math.min(1,edgeX,edgeY);
  for (const wall of context.obstacles) {
    const contact=segmentRect(origin,destination,wall,hourglassRules.radius);
    if (contact) fraction=Math.min(fraction,contact.t);
  }
  // Stop the guide just before the same static surface that cuts off the bullet.
  return {x:origin.x+dx*Math.max(0,fraction-1e-5),y:origin.y+dy*Math.max(0,fraction-1e-5)};
}

function shift(context: SignatureContext, target: Vec, cast:number) {
  const {boss,radius}=context;
  const bounds=bossMovementBounds('hourglass-widow',context.bounds??world,radius);
  const clear=(point:Vec)=>point.x>=bounds.x && point.x<=bounds.x+bounds.width &&
    point.y>=bounds.y && point.y<=bounds.y+bounds.height &&
    !context.obstacles.some(wall=>segmentRect(boss,point,wall,radius)!==null) &&
    !(context.hazardCircles??[]).some(pit=>segmentCircle(boss,point,pit,pit.radius+radius)!==null);
  const heading=Math.atan2(target.y-boss.y,target.x-boss.x)+Math.PI/2;
  const leaning=directions[cast%2];
  for (const length of [166,124,82]) for (const side of [leaning,-leaning]) {
    for (const turn of [0,.37,-.37,.74,-.74]) {
      const angle=heading+turn+(side<0?Math.PI:0);
      const point={x:boss.x+Math.cos(angle)*length,y:boss.y+Math.sin(angle)*length};
      if (clear(point)) return point;
    }
  }
}

export class HourglassWidow {
  private beats:Beat[]=[];
  private stride:Stride|undefined;
  private recovery:Recovery|undefined;
  private position:Vec={x:0,y:0};

  reset() {
    this.beats=[];
    this.stride=undefined;
    this.recovery=undefined;
  }

  pressuring(now:number) {
    return this.beats.some(beat=>beat.until>now);
  }

  bodyMultiplier(now:number) {
    const recovery=this.recovery;
    return recovery && recovery.at<=now && now<recovery.until ? recovery.multiplier : 1;
  }

  cues(now:number): HourglassCue[] {
    const cues:HourglassCue[]=this.beats.filter(beat=>beat.warnAt<=now && now<beat.until).map(beat=>({
      kind:'endless-hourglass',style:'fan',beat:beat.style,id:beat.id,...beat.origin,
      warnAt:beat.warnAt,at:beat.at,until:beat.until,spokes:beat.spokes,
    }));
    const move=this.stride;
    if (move && now<move.until) cues.push({kind:'endless-hourglass',style:'stride',...move});
    const recovery=this.recovery;
    if (recovery && recovery.at<=now && now<recovery.until) {
      const {id,at,until}=recovery;
      cues.push({kind:'endless-hourglass',style:'recovery',id,...this.position,at,until});
    }
    return cues;
  }

  cast(c: SignatureContext, target: Vec, turn:number) {
    const {tick,phase,brutal}=c;
    this.stride=undefined;
    const first=tick+ticks(hourglassRules.initialWarning);
    const repeat=first+ticks(hourglassRules.replayDelay);
    const start={x:c.boss.x,y:c.boss.y};
    const final=phase>0 || brutal ? shift(c,target,turn) : undefined;
    const speed=[140,151,162,162][Math.min(3,phase)];
    const damage=13*c.damageScale;
    const aim=Math.atan2(target.y-start.y,target.x-start.x);
    const count=phase<2?11:13;
    const limit=phase===0?hourglassRules.arc:phase===1?Math.PI*.63:Math.PI*.78;
    const rays=(origin:Vec,heading:number,n:number,arc:number)=>
      Array.from({length:n},(_,index)=>{
        const angle=heading+(index/(n-1)-.5)*arc;
        return {angle,from:origin,to:guideEnd(origin,angle,c)};
      });
    function timing(style:Release, origin:Vec, spokes:readonly Shot[], at:number, warnAt:number):Beat {
      return {id:c.id(),style,origin,spokes,warnAt,at,until:at+ticks(.35),speed,damage,sounded:false,emitted:false};
    }
    const record=rays(start,aim,count,limit);
    this.beats=[timing('first',start,record,first,tick),timing('replay',start,record,repeat,first+1)];
    if (final) {
      const strideAt=first+ticks(.2);
      const moveSpeed=(phase>1?113:96)*Math.min(1.24,c.movementSpeedScale??1);
      this.stride={id:c.id(),from:start,to:final,at:strideAt,until:strideAt+Math.ceil(distance(start,final)/moveSpeed*HZ)};
    }
    if (final && brutal && (phase>=2 || c.variant==='crazed')) {
      const reply=repeat+ticks(hourglassRules.thirdDelay);
      const bearing=Math.atan2(target.y-final.y,target.x-final.x)+(turn%2?-.24:.24);
      this.beats.push(timing('answer',final,rays(final,bearing,phase>=3?11:9,Math.PI*.48),reply,
        reply-ticks(hourglassRules.replyWarning)));
    }
    const drain=this.beats[this.beats.length-1].until;
    this.recovery={id:c.id(),at:drain,until:drain+ticks(hourglassRules.recoverySeconds),
      multiplier:brutal?hourglassRules.advancedRecoveryMultiplier:hourglassRules.recoveryMultiplier};
    return Math.max(tick+ticks(hourglassRules.cycle),this.recovery.until+ticks(.35));
  }

  step(c: SignatureContext) {
    const now=c.tick;
    if (c.paused) return;
    const move=this.stride;
    if (move && now>=move.at) {
      const u=clamp((now-move.at+1)/Math.max(1,move.until-move.at),0,1);
      const x=move.from.x+(move.to.x-move.from.x)*u, y=move.from.y+(move.to.y-move.from.y)*u;
      const delta=Math.hypot(x-c.boss.x,y-c.boss.y);
      if (delta<=180*DT) Object.assign(c.boss,{x,y});
      if (now+1>=move.until) this.stride=undefined;
    }
    this.position={x:c.boss.x,y:c.boss.y};
    for (const beat of this.beats) {
      if (now>=beat.warnAt && now<beat.at && !beat.sounded) {
        beat.sounded=true;
        c.cueSound?.(note[beat.style]);
      }
      if (now<beat.at || now>=beat.until || beat.emitted) continue;
      beat.emitted=true;
      for (const shot of beat.spokes) {
        const range=distance(shot.from,shot.to);
        if (range>1) c.emitHostile?.(beat.origin,shot.angle,beat.speed,beat.damage,hourglassRules.radius,range);
      }
    }
    this.beats=this.beats.filter(beat=>beat.until>now);
  }
}
