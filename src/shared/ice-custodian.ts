import type { SignatureContext } from './boss-director.ts';
import type { DistrictArea } from './district-director.ts';
import { clearCaliperFloor } from './anatomist-floor.ts';
import { freezerFloor,freezerPlan,freezerWalk,type FreezerPlan,type IceRay } from './ice-floor.ts';
import { distance,segmentCircle } from './geometry.ts';
import { HZ,type Vec } from './protocol.ts';

type Life={id:number;at:number;until:number};
type Walk=Life&{kind:'district-freeze-walk';from:Vec;to:Vec;reply:boolean};
type FloorMark=Life&{kind:'district-freeze-floor';bornAt:number;drive:FreezerPlan['drive'];dry:FreezerPlan['dry'];
  reply:boolean;braked:boolean;brakedAt?:number;braker?:string;drift?:number};
type Spray=Life&Vec&{kind:'district-freeze-spray';floor:number;rays:IceRay[];speed:number;beat:number};
type Opening=Life&Vec&{kind:'district-freeze-open';floor:number;player:string;multiplier:number};
export type FreezerCue=Walk|FloorMark|Spray|Opening;
export type IceSound='ice-mark'|'ice-freeze'|'ice-spray'|'ice-brake'|'ice-open';
export type IceMovementActor={terrain?:{iceX:number;iceY:number};dashUntil?:number};
export const freezerRules={
  warning:1.63,replyWarning:1.42,active:4.2,chipDelay:.48,secondDelay:1.02,
  damage:12,advancedDamage:15,speed:247,advancedSpeed:273,rest:3.05,multiplier:1.4,advancedMultiplier:1.54,
} as const;
const ticks=(s:number)=>Math.ceil(s*HZ);
const xy=({x,y}:Vec)=>({x,y});
const along=(from:Vec,to:Vec,direction:Vec)=>(to.x-from.x)*direction.x+(to.y-from.y)*direction.y;
const inside=(p:Vec,r:DistrictArea)=>Math.abs(p.x-r.x)<=r.width/2&&Math.abs(p.y-r.y)<=r.height/2;
const human=(p:SignatureContext['targets'][number])=>!p.id.startsWith('retinue:')&&!p.id.startsWith('decoy:')&&
  (!('connected' in p)||p.connected===true);

export class IceCustodian {
  private walk:Walk|undefined;
  private mark:FloorMark|undefined;
  private opening:Opening|undefined;
  private strips:DistrictArea[]=[];
  private sprays:Spray[]=[];
  private riders=new Map<string,Vec>();
  private selected:string|undefined;
  private phase=0;
  private advanced=false;
  private count=0;
  private scoutUntil=0;
  private retryAt=0;
  private replyAt=0;
  private following=false;
  nextSignatureAt=0;
  releaseAt=0;

  reset(encounter:boolean) {
    this.walk=this.mark=this.opening=undefined;
    this.strips=[];this.sprays=[];
    this.riders.clear();
    this.selected=undefined;
    this.scoutUntil=this.retryAt=this.replyAt=this.nextSignatureAt=this.releaseAt=0;
    if(encounter)this.count=0;
  }
  busy(){return Boolean(this.walk||this.mark||this.opening||this.retryAt||this.replyAt);}
  multiplier(now:number){return this.opening&&now<this.opening.until?this.opening.multiplier:1;}
  cues():(FreezerCue|DistrictArea)[]{
    const rows:(FreezerCue|DistrictArea)[]=[...this.strips,...this.sprays];
    if(this.walk)rows.push(this.walk);
    if(this.mark)rows.push(this.mark);
    if(this.opening)rows.push(this.opening);
    return structuredClone(rows);
  }
  cast(c:SignatureContext,target:Vec){
    if(this.busy())return;
    this.count++;
    this.selected='id' in target&&typeof target.id==='string'?target.id:undefined;
    this.phase=c.phase;
    this.advanced=c.brutal;
    this.scoutUntil=c.tick+ticks(12.5);
    this.nextSignatureAt=c.tick+ticks(7.6);
    this.begin(c,false);
  }
  private target(c:SignatureContext){
    const players=c.targets.filter(human);
    return players.find(p=>p.id===this.selected)??players[(this.count-1)%players.length];
  }
  private begin(c:SignatureContext,reply:boolean){
    const target=this.target(c);
    if(!target)return;
    this.following=reply;
    const to=freezerWalk(c,target,this.count+Number(reply));
    if(!to){this.freeze(c,target,reply,false);return;}
    const from=xy(c.boss),speed=(this.advanced?145:121)*Math.min(1.17,c.movementSpeedScale??1);
    this.walk={kind:'district-freeze-walk',id:c.id(),from,to,at:c.tick,until:c.tick+ticks(distance(from,to)/speed),reply};
  }
  private freeze(c:SignatureContext,target:Vec,reply:boolean,canWalk:boolean){
    const plan=freezerPlan(c,target,this.count,reply);
    if(!plan){
      if(canWalk&&c.tick<this.scoutUntil)this.retryAt=c.tick+ticks(.16);
      else this.nextSignatureAt=c.tick+ticks(1.05);
      return;
    }
    const bornAt=c.tick,at=bornAt+ticks(reply?freezerRules.replyWarning:freezerRules.warning);
    const until=at+ticks(freezerRules.active),id=c.id(),speed=this.advanced?freezerRules.advancedSpeed:freezerRules.speed;
    this.mark={kind:'district-freeze-floor',id,at,until,bornAt,drive:plan.drive,dry:plan.dry,reply,braked:false};
    this.strips=plan.strips.map((strip,index)=>({kind:'district-area',style:'ice',id:c.id(),...strip,at,until,index,
      targetId:'',radius:0,damage:0,slow:0,progress:0,disabled:false}));
    this.sprays=plan.waves.map((rays,beat)=>{
      const release=at+ticks(freezerRules.chipDelay)+(beat?ticks(freezerRules.secondDelay):0);
      return {kind:'district-freeze-spray',id:c.id(),...plan.source,at:release,until:release+
        ticks(Math.max(...rays.map(ray=>ray.range))/speed)+1,floor:id,beat,rays,speed};
    });
    this.riders.clear();
    this.releaseAt=at;
    this.nextSignatureAt=Math.max(this.nextSignatureAt,until+ticks(.38));
    c.cueSound?.('ice-mark');
  }
  private pedal(c:SignatureContext,mark:FloorMark){
    if(mark.braked)return;
    const {from,to,direction}=mark.drive, strip=this.strips[0], run=distance(from,to);
    for(const p of c.targets){
      if(!human(p))continue;
      const previous={x:p.oldX,y:p.oldY};
      if(c.tick<(p.dashUntil??0)||!inside(previous,strip)||!inside(p,strip)){
        this.riders.delete(p.id);
        continue;
      }
      if(!this.riders.has(p.id)&&segmentCircle(previous,p,from,freezerFloor.entryRadius)!==null)
        this.riders.set(p.id,xy(previous));
      const entered=this.riders.get(p.id),v=p.terrain;
      const drift=v ? v.iceX*direction.x+v.iceY*direction.y : 0;
      if(!entered||drift<freezerFloor.minimumDrift||
        along(previous,p,direction)<=0||along(entered,p,direction)<run*.64||
        segmentCircle(previous,p,to,freezerFloor.brakeRadius)===null)continue;
      mark.braked=true;
      mark.brakedAt=c.tick;
      mark.braker=p.id;
      mark.drift=drift;
      c.cueSound?.('ice-brake');
      return;
    }
  }
  step(c:SignatureContext){
    if(c.paused)return;
    const now=c.tick,walk=this.walk,mark=this.mark;
    if(walk){
      const t=Math.min(1,(now-walk.at+1)/(walk.until-walk.at));
      const next={x:walk.from.x+(walk.to.x-walk.from.x)*t,y:walk.from.y+(walk.to.y-walk.from.y)*t};
      const safe=clearCaliperFloor(c,c.boss,next,c.radius);
      if(safe)Object.assign(c.boss,next);
      if(safe&&now+1<walk.until)return;
      this.walk=undefined;
      const target=this.target(c);
      if(target)this.freeze(c,target,walk.reply,safe);
      return;
    }
    for(const spray of this.sprays)if(now===spray.at){
      c.cueSound?.('ice-spray');
      for(const ray of spray.rays)if(clearCaliperFloor(c,spray,ray.to,ray.radius))
        c.emitHostile?.(spray,ray.angle,spray.speed,(this.advanced?freezerRules.advancedDamage:freezerRules.damage)*c.damageScale,
          ray.radius,ray.range);
    }
    this.sprays=this.sprays.filter(cue=>now<cue.until);
    if(mark&&now>=mark.until){
      this.mark=undefined;
      this.strips=[];
      this.riders.clear();
      if(mark.braker){
        const until=now+ticks(freezerRules.rest);
        this.opening={kind:'district-freeze-open',id:c.id(),...xy(c.boss),at:now,until,floor:mark.id,player:mark.braker,
          multiplier:this.advanced?freezerRules.advancedMultiplier:freezerRules.multiplier};
        this.nextSignatureAt=until+ticks(.35);
        c.cueSound?.('ice-open');
      }else if(!mark.reply&&(c.variant==='crazed'&&this.phase>=1||c.brutal&&this.phase>=3))
        this.replyAt=Math.max(now,...this.sprays.map(cue=>cue.until))+ticks(.45);
    }else if(mark&&now>=mark.at){
      if(now===mark.at)c.cueSound?.('ice-freeze');
      this.pedal(c,mark);
    }
    if(this.opening&&now>=this.opening.until)this.opening=undefined;
    if(this.replyAt&&now>=this.replyAt){this.replyAt=0;this.scoutUntil=now+ticks(8);this.begin(c,true);}
    if(this.retryAt&&now>=this.retryAt){this.retryAt=0;this.begin(c,this.following);}
  }
}
