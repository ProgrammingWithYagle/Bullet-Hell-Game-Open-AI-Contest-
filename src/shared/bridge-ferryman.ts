import type { SignatureContext } from './boss-director.ts';
import type { DistrictArea } from './district-director.ts';
import { clearCaliperFloor } from './anatomist-floor.ts';
import { ferryFloor,ferryPlan,ferryPosition,ferryWalk,type FerryPlan,type FerryRay } from './ferry-floor.ts';
import { distance,segmentCircle } from './geometry.ts';
import { HZ,type Vec } from './protocol.ts';

type Life={id:number;at:number;until:number};
type Walk=Life&{kind:'district-ferry-walk';from:Vec;to:Vec;reply:boolean};
type Crossing=Life&Pick<FerryPlan,'lanes'|'open'|'dry'>&{kind:'district-ferry-crossing';bornAt:number;reply:boolean;
  holdTicks:number;progress:number;claimedBy?:string;claimedAt?:number};
type Current=Life&Vec&{kind:'district-ferry-current';crossing:number;rays:FerryRay[];speed:number;beat:number};
type Opening=Life&Vec&{kind:'district-ferry-open';crossing:number;player:string;multiplier:number};
export type FerrymanCue=Walk|Crossing|Current|Opening;
export type FerrymanSound='ferry-mark'|'ferry-lower'|'ferry-wake'|'ferry-cleat'|'ferry-open';
export const ferryRules={warning:1.64,replyWarning:1.48,active:4.65,hold:.55,firstWake:.68,secondWake:1.69,
  currentDamage:4,shotDamage:13,advancedDamage:15,speed:218,advancedSpeed:247,rest:3.05,multiplier:1.42,advancedMultiplier:1.55} as const;
type Runner={crossed:boolean;held:number};
const ticks=(s:number)=>Math.ceil(s*HZ);
const point=({x,y}:Vec)=>({x,y});
const inside=(p:Vec,shape:DistrictArea)=>Math.abs(p.x-shape.x)<=shape.width/2&&Math.abs(p.y-shape.y)<=shape.height/2;
const eligible=(p:SignatureContext['targets'][number])=>!p.id.startsWith('retinue:')&&!p.id.startsWith('decoy:')&&
  (!('connected' in p)||p.connected===true);

export class BridgeFerryman {
  private walk:Walk|undefined;
  private crossing:Crossing|undefined;
  private opening:Opening|undefined;
  private water:DistrictArea[]=[];
  private currents:Current[]=[];
  private runners=new Map<string,Runner>();
  private touched=new Map<string,number>();
  private selected:string|undefined;
  private count=0;
  private nextBridge:0|1=0;
  private phase=0;
  private advanced=false;
  private scoutUntil=0;
  private retryAt=0;
  private replyAt=0;
  private following=false;
  nextSignatureAt=0;
  releaseAt=0;

  reset(encounter:boolean){
    this.walk=this.crossing=this.opening=undefined;
    this.currents=[];
    this.clearFloor();
    this.selected=undefined;
    this.scoutUntil=this.retryAt=this.replyAt=this.nextSignatureAt=this.releaseAt=0;
    if(encounter){this.count=0;this.nextBridge=0;}
  }
  busy(){return Boolean(this.walk||this.crossing||this.opening||this.retryAt||this.replyAt);}
  multiplier(now:number){return this.opening&&now<this.opening.until?this.opening.multiplier:1;}
  cues():(DistrictArea|FerrymanCue)[]{
    const rows:(DistrictArea|FerrymanCue)[]=[...this.water,...this.currents];
    if(this.walk)rows.push(this.walk);
    if(this.crossing)rows.push(this.crossing);
    if(this.opening)rows.push(this.opening);
    return structuredClone(rows);
  }
  cast(c:SignatureContext,target:Vec){
    if(this.busy())return;
    this.count++;
    this.selected='id' in target&&typeof target.id==='string'?target.id:undefined;
    this.phase=c.phase;
    this.advanced=c.brutal;
    this.scoutUntil=c.tick+ticks(11);
    this.nextSignatureAt=c.tick+ticks(8);
    this.begin(c,false);
  }
  private target(c:SignatureContext){
    const players=c.targets.filter(eligible);
    return players.find(p=>p.id===this.selected)??players[(this.count-1)%players.length];
  }
  private begin(c:SignatureContext,reply:boolean){
    const target=this.target(c);
    if(!target)return;
    this.following=reply;
    const to=ferryWalk(c,target,this.count+Number(reply));
    if(!to){this.lower(c,target,reply);return;}
    const from=point(c.boss),speed=(this.advanced?155:132)*Math.min(1.17,c.movementSpeedScale??1);
    this.walk={kind:'district-ferry-walk',id:c.id(),from,to,at:c.tick,until:c.tick+ticks(distance(from,to)/speed),reply};
  }
  private lower(c:SignatureContext,target:Vec,reply:boolean){
    const plan=ferryPlan(c,target,this.nextBridge);
    if(!plan){
      if(c.tick<this.scoutUntil)this.retryAt=c.tick+ticks(.23);
      else this.nextSignatureAt=c.tick+ticks(1.1);
      return;
    }
    const {lanes,open,dry,water,washes}=plan;
    this.nextBridge=open===0?1:0;
    const bornAt=c.tick,at=bornAt+ticks(reply?ferryRules.replyWarning:ferryRules.warning),until=at+ticks(ferryRules.active);
    const id=c.id(),speed=this.advanced?ferryRules.advancedSpeed:ferryRules.speed;
    this.crossing={kind:'district-ferry-crossing',id,bornAt,at,until,lanes,open,dry,reply,holdTicks:ticks(ferryRules.hold),progress:0};
    this.water=water.map((shape,index)=>({kind:'district-area',style:'water',id:c.id(),...shape,at,until,index,
      targetId:'',radius:0,damage:ferryRules.currentDamage,slow:.2,progress:0,disabled:false}));
    this.currents=washes.map(({source,rays},beat)=>{
      const launch=at+ticks(beat?ferryRules.secondWake:ferryRules.firstWake);
      return {kind:'district-ferry-current',id:c.id(),...source,crossing:id,at:launch,until:launch+
        ticks(Math.max(...rays.map(ray=>ray.range))/speed)+1,rays,speed,beat};
    });
    this.releaseAt=at;
    this.nextSignatureAt=Math.max(this.nextSignatureAt,until+ticks(.42));
    c.cueSound?.('ferry-mark');
  }
  private clearFloor(){
    this.water=[];
    this.runners.clear();
    this.touched.clear();
  }
  private wade(c:SignatureContext){
    for(const p of c.targets){
      if(c.tick<(this.touched.get(p.id)??0)||!this.water.some(shape=>inside(p,shape)))continue;
      this.touched.set(p.id,c.tick+ticks(.5));
      c.damage(p.id,ferryRules.currentDamage*c.damageScale);
    }
  }
  private tie(c:SignatureContext,bridge:Crossing){
    if(bridge.claimedBy)return;
    const path=bridge.lanes[bridge.open],seen=new Set<string>();
    let progress=0;
    for(const p of c.targets){
      if(!eligible(p))continue;
      const now=c.tick,old={x:p.oldX,y:p.oldY},before=ferryPosition(old,path),here=ferryPosition(p,path);
      const width=path.width/2-5;
      if(now<(p.dashUntil??0)||Math.abs(here.side)>width||Math.abs(before.side)>width||
        here.forward < -ferryFloor.entryRadius||here.forward>here.length+ferryFloor.mooringRadius)continue;
      let rider=this.runners.get(p.id);
      if(!rider&&segmentCircle(old,p,path.from,ferryFloor.entryRadius)!==null){
        rider={crossed:false,held:0};
        this.runners.set(p.id,rider);
      }
      if(!rider)continue;
      seen.add(p.id);
      if(here.forward>here.length-ferryFloor.mooringRadius&&here.forward>before.forward&&
        segmentCircle(old,p,path.to,ferryFloor.mooringRadius)!==null)rider.crossed=true;
      rider.held=rider.crossed&&distance(p,path.to)<=ferryFloor.mooringRadius&&
        (c.interactors??[]).includes(p.id)?rider.held+1:0;
      if(rider.held>=bridge.holdTicks){
        bridge.claimedBy=p.id;
        bridge.claimedAt=now;
        bridge.progress=bridge.holdTicks;
        this.opening={kind:'district-ferry-open',id:c.id(),...point(c.boss),crossing:bridge.id,player:p.id,at:now,
          until:now+ticks(ferryRules.rest),multiplier:this.advanced?ferryRules.advancedMultiplier:ferryRules.multiplier};
        this.nextSignatureAt=Math.max(this.nextSignatureAt,this.opening.until+ticks(.37));
        c.cueSound?.('ferry-cleat');
        c.cueSound?.('ferry-open');
        return;
      }
      progress=Math.max(progress,rider.held);
    }
    for(const id of this.runners.keys())if(!seen.has(id))this.runners.delete(id);
    bridge.progress=progress;
  }
  step(c:SignatureContext){
    if(c.paused)return;
    const now=c.tick,walk=this.walk,bridge=this.crossing;
    if(walk){
      const t=Math.min(1,(now-walk.at+1)/(walk.until-walk.at));
      const next={x:walk.from.x+(walk.to.x-walk.from.x)*t,y:walk.from.y+(walk.to.y-walk.from.y)*t};
      const safe=clearCaliperFloor(c,c.boss,next,c.radius);
      if(safe)Object.assign(c.boss,next);
      if(safe&&now+1<walk.until)return;
      this.walk=undefined;
      const target=this.target(c);
      if(target)this.lower(c,target,walk.reply);
      return;
    }
    for(const stream of this.currents)if(now===stream.at){
      c.cueSound?.('ferry-wake');
      for(const ray of stream.rays)if(clearCaliperFloor(c,stream,ray.to,ray.radius))
        c.emitHostile?.(stream,ray.angle,stream.speed,(this.advanced?ferryRules.advancedDamage:ferryRules.shotDamage)*c.damageScale,
          ray.radius,ray.range);
    }
    this.currents=this.currents.filter(stream=>now<stream.until);
    if(bridge&&now>=bridge.until){
      this.crossing=undefined;
      this.clearFloor();
      if(!bridge.claimedBy&&!bridge.reply&&(c.variant==='crazed'&&this.phase>=1||c.brutal&&this.phase>=3))
        this.replyAt=Math.max(now,...this.currents.map(stream=>stream.until))+ticks(.46);
    }else if(bridge&&now>=bridge.at){
      if(now===bridge.at)c.cueSound?.('ferry-lower');
      this.wade(c);
      this.tie(c,bridge);
    }
    if(this.opening&&now>=this.opening.until)this.opening=undefined;
    if(this.replyAt&&now>=this.replyAt){this.replyAt=0;this.scoutUntil=now+ticks(8);this.begin(c,true);}
    if(this.retryAt&&now>=this.retryAt){this.retryAt=0;this.begin(c,this.following);}
  }
}
