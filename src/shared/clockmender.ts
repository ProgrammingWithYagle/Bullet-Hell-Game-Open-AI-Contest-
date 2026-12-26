import type { SignatureContext } from './boss-director.ts';
import { clearClockFloor,clockPlan,clockSide,clockStride,crossedClockGate,type ClockPlan } from './clock-floor.ts';
import { distance } from './geometry.ts';
import { HZ,type Vec } from './protocol.ts';

type Life={id:number;at:number;until:number};
type Walk=Life&{kind:'district-clock-walk';from:Vec;to:Vec;reply:boolean};
type Ring=Life&Vec&ClockPlan&{kind:'district-clock-ring';bornAt:number;stop:number;warningAt:number;restart:number;reply:boolean};
type Opening=Life&Vec&{kind:'district-clock-open';ring:number;multiplier:number};
type Flight={id:number;vx:number;vy:number;retireAt:number};
export type ClockCue=Walk|Ring|Opening;
export type ClockSound='clockmender-wind'|'clockmender-hold'|'clockmender-tick'|'clockmender-restart'|'clockmender-open';
type Actor=SignatureContext['targets'][number];
export const clockRules={
  warningSeconds:1.45, replyWarningSeconds:1.23, stillSeconds:2, countSeconds:1.2, openingSeconds:2.9,
  multiplier:1.40, advancedMultiplier:1.52, damage:12, advancedDamage:14,
} as const;
const ticks=(s:number)=>Math.ceil(HZ*s);
const point=({x,y}:Vec)=>({x,y});
const human=(actor:Actor)=>!actor.id.startsWith('retinue:')&&!actor.id.startsWith('decoy:')&&
  (!('connected' in actor)||actor.connected===true);

export class Clockmender {
  private walk:Walk|undefined;
  private ring:Ring|undefined;
  private opening:Opening|undefined;
  private shots:Flight[]=[];
  private retired:number[]=[];
  private sides=new Map<string,number>();
  private passes=new Set<string>();
  private beneficiary:string|undefined;
  private nominee:string|undefined;
  private phaseIndex=0;
  private sequence=0;
  private advanced=false;
  private returnDue=0;
  private extraWalks=0;
  nextSignatureAt=0;
  releaseAt=0;

  reset(encounter:boolean) {
    this.walk=this.ring=this.opening=undefined;
    this.retired.push(...this.shots.map(shot=>shot.id));
    this.shots=[];
    this.sides.clear();
    this.passes.clear();
    this.beneficiary=this.nominee=undefined;
    this.returnDue=this.nextSignatureAt=this.releaseAt=this.extraWalks=0;
    if(encounter) this.sequence=0;
  }

  cleanup(c:SignatureContext) {
    for(const id of this.retired) c.removeHostile?.(id);
    this.retired=[];
  }

  busy() {return Boolean(this.ring||this.walk||this.opening||this.returnDue);}
  multiplier(now:number){return this.opening&&now<this.opening.until?this.opening.multiplier:1;}
  cues():ClockCue[] {
    return structuredClone([this.walk,this.ring,this.opening].filter(cue=>cue!==undefined));
  }

  private target(c:SignatureContext){
    const actors=c.targets.filter(human);
    return actors.find(actor=>actor.id===this.nominee)??actors[(this.sequence-1)%actors.length];
  }

  cast(c:SignatureContext,nominated:Vec) {
    if(this.busy())return;
    this.sequence++;
    this.phaseIndex=c.phase;
    this.advanced=c.brutal;
    this.extraWalks=0;
    this.nominee='id' in nominated&&typeof nominated.id==='string'?nominated.id:undefined;
    this.nextSignatureAt=c.tick+ticks(7.3);
    const target=this.target(c);
    if(target)this.approach(c,target,false);
  }

  private approach(c:SignatureContext,target:Vec,reply:boolean) {
    const to=clockStride(c,target,this.sequence+(reply?1:0));
    if(!to){this.plan(c,target,reply);return;}
    const from=point(c.boss), speed=c.brutal?148:124;
    this.walk={kind:'district-clock-walk',id:c.id(),from,to,reply,at:c.tick,until:c.tick+ticks(distance(from,to)/speed)};
  }

  private plan(c:SignatureContext,target:Vec,reply:boolean) {
    const plan=clockPlan(c,target,this.sequence,reply);
    if(!plan) {
      if(++this.extraWalks<=5) {
        const to=clockStride(c,target,this.sequence+this.extraWalks);
        if(to) {
          const from=point(c.boss);
          this.walk={kind:'district-clock-walk',id:c.id(),from,to,reply,at:c.tick,until:c.tick+ticks(distance(from,to)/(c.brutal?148:124))};
          return;
        }
      }
      this.nextSignatureAt=c.tick+ticks(2.1);
      return;
    }
    const at=c.tick+ticks(reply?clockRules.replyWarningSeconds:clockRules.warningSeconds),stop=at+plan.runTicks;
    const restart=stop+ticks(clockRules.stillSeconds),warningAt=restart-ticks(clockRules.countSeconds);
    this.ring={kind:'district-clock-ring',id:c.id(),...point(c.boss),...plan,at,stop,restart,warningAt,reply,bornAt:c.tick,
      until:restart+Math.max(...plan.rays.map(ray=>ray.advanceTicks))};
    this.nextSignatureAt=Math.max(this.nextSignatureAt,this.ring.until+ticks(.38));
    this.releaseAt=at;
    this.sides.clear();
    this.passes.clear();
    this.beneficiary=undefined;
    c.cueSound?.('clockmender-wind');
  }

  private cross(c:SignatureContext,ring:Ring) {
    for(const actor of c.targets) {
      if(!human(actor))continue;
      const previous={x:actor.oldX,y:actor.oldY}, side=Math.sign(clockSide(actor,ring,ring.stopRadius));
      const before=this.sides.get(actor.id);
      if(!before) continue;
      if(side===before) this.passes.delete(actor.id);
      else if(crossedClockGate(c,previous,actor,ring,ring.stopRadius,ring.gate)) this.passes.add(actor.id);
    }
  }

  private turn(c:SignatureContext,ring:Ring) {
    const current=c.tick;
    if(current===ring.at) for(const ray of ring.rays) {
      if(!clearClockFloor(c,ring,ray.end,ray.radius))continue;
      const damage=(this.advanced?clockRules.advancedDamage:clockRules.damage)*c.damageScale;
      const id=c.emitControlled?.(ring,ray.angle,ring.speed,damage,ray.radius);
      if(id!==undefined)this.shots.push({id,vx:Math.cos(ray.angle)*ring.speed,vy:Math.sin(ray.angle)*ring.speed,
        retireAt:ring.restart+ray.advanceTicks});
    }
    if(current===ring.stop) {
      this.shots=this.shots.filter(shot=>c.controlShot?.(shot.id,0,0)??true);
      for(const actor of c.targets) if(this.shots.length>=2&&human(actor)) {
        const side=clockSide({x:actor.oldX,y:actor.oldY},ring,ring.stopRadius);
        if(Math.abs(side)>=15)this.sides.set(actor.id,Math.sign(side));
      }
      c.cueSound?.('clockmender-hold');
    }
    if(current>=ring.stop&&current<ring.restart) this.cross(c,ring);
    if(current>=ring.warningAt&&current<ring.restart&&(current-ring.warningAt)%12===0)c.cueSound?.('clockmender-tick');
    if(current===ring.restart) {
      for(const shot of this.shots)c.controlShot?.(shot.id,shot.vx,shot.vy);
      this.beneficiary=c.targets.find(actor=>human(actor)&&this.passes.has(actor.id)&&
        clockSide(actor,ring,ring.stopRadius)*(this.sides.get(actor.id)??0)<=-19)?.id;
      c.cueSound?.('clockmender-restart');
    }
    this.shots=this.shots.filter(shot=>{
      if(current<shot.retireAt)return true;
      c.removeHostile?.(shot.id);
      return false;
    });
    if(current<ring.until) return;
    this.ring=undefined;
    if(c.targets.some(actor=>actor.id===this.beneficiary&&human(actor))) {
      const until=current+ticks(clockRules.openingSeconds);
      this.opening={kind:'district-clock-open',id:c.id(),...point(c.boss),at:current,until,ring:ring.id,
        multiplier:this.advanced?clockRules.advancedMultiplier:clockRules.multiplier};
      this.nextSignatureAt=Math.max(this.nextSignatureAt,until+ticks(.38));
      c.cueSound?.('clockmender-open');
    } else if(!ring.reply&&(c.variant==='crazed'&&this.phaseIndex>=1||c.brutal&&this.phaseIndex>=3)) this.returnDue=current+ticks(.45);
  }

  step(c:SignatureContext) {
    this.cleanup(c);
    if(c.paused)return;
    const now=c.tick,walk=this.walk;
    if(this.opening&&now>=this.opening.until)this.opening=undefined;
    if(walk){
      const ratio=Math.min(1,(now-walk.at+1)/(walk.until-walk.at));
      const next={x:walk.from.x+(walk.to.x-walk.from.x)*ratio,y:walk.from.y+(walk.to.y-walk.from.y)*ratio};
      const legal=clearClockFloor(c,c.boss,next,c.radius);
      if(legal)Object.assign(c.boss,next);
      if(legal&&now+1<walk.until)return;
      this.walk=undefined;
      const target=this.target(c);
      if(target)this.plan(c,target,walk.reply);
      return;
    }
    if(this.ring)this.turn(c,this.ring);
    if(this.returnDue&&now>=this.returnDue) {
      this.returnDue=0;
      this.extraWalks=0;
      const target=this.target(c);
      if(target)this.approach(c,target,true);
    }
  }
}
