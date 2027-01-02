import type { SignatureContext } from './boss-director.ts';
import type { DistrictProp } from './district-director.ts';
import { clearCaliperFloor } from './anatomist-floor.ts';
import { hiveFloor, hivePlan, hiveWalk, type HivePlan, type SporeRay } from './spore-floor.ts';
import { distance } from './geometry.ts';
import { HZ, type Vec } from './protocol.ts';

type Life={id:number;at:number;until:number};
type Walk=Life&{kind:'district-hive-walk';from:Vec;to:Vec;reply:boolean};
type Dispatch=Life&{kind:'district-hive-dispatch';hive:number;drone:number;lane:number;from:Vec;post:Vec;arrives:number};
type Volley=Life&Vec&{kind:'district-hive-volley';hive:number;drone:number;lane:number;rays:SporeRay[];beat:number;speed:number;vacant:boolean};
type Hive=Life&Vec&{kind:'district-hive-score';bornAt:number;reply:boolean;fallback:HivePlan['fallback']};
type Opening=Life&Vec&{kind:'district-hive-open';hive:number;drone:number;multiplier:number};
export type HiveCue=Walk|Dispatch|Volley|Hive|Opening;
export type HiveSound='hive-send'|'hive-settle'|'hive-swarm'|'hive-sever'|'hive-open';
export const hiveRules={
  health:55,advancedHealth:71,flight:1.17,speed:167,advancedSpeed:201,volleyWarning:1.42,again:1.19,
  rest:2.85,multiplier:1.41,advancedMultiplier:1.53,damage:11,advancedDamage:14,
} as const;
const ticks=(s:number)=>Math.ceil(s*HZ);
const coords=({x,y}:Vec)=>({x,y});
const living=(p:SignatureContext['targets'][number])=>!p.id.startsWith('retinue:')&&!p.id.startsWith('decoy:')&&
  (!('connected' in p)||p.connected===true);

export class SporeBeekeeper {
  private walk:Walk|undefined;
  private hive:Hive|undefined;
  private opening:Opening|undefined;
  private dispatch:Dispatch[]=[];
  private drones:DistrictProp[]=[];
  private volleys:Volley[]=[];
  private airborne=new Map<number,number[]>();
  private removed:number[]=[];
  private chosen:string|undefined;
  private phase=0;
  private advanced=false;
  private count=0;
  private retryAt=0;
  private scoutUntil=0;
  private nextReply=0;
  private folded=false;
  private fallen=0;
  private destroyed=false;
  releaseAt=0;
  nextSignatureAt=0;

  reset(encounter:boolean) {
    this.clearHive();
    this.walk=this.opening=undefined;
    this.destroyed=false;
    this.retryAt=this.scoutUntil=this.nextReply=this.fallen=this.releaseAt=this.nextSignatureAt=0;
    this.chosen=undefined;
    if(encounter)this.count=0;
  }

  private clearHive(){
    for(const ids of this.airborne.values())this.removed.push(...ids);
    this.airborne.clear();
    this.hive=undefined;
    this.dispatch=[];this.drones=[];this.volleys=[];
  }
  busy(){return Boolean(this.walk||this.hive||this.opening||this.nextReply||this.retryAt);}
  multiplier(now:number){return this.opening&&now<this.opening.until?this.opening.multiplier:1;}
  weakPoints(){return this.drones.filter(drone=>drone.health>0);}
  cues():(HiveCue|DistrictProp)[] {
    const rows:(HiveCue|DistrictProp)[]=[...this.drones,...this.dispatch,...this.volleys];
    if(this.walk)rows.push(this.walk);
    if(this.hive)rows.push(this.hive);
    if(this.opening)rows.push(this.opening);
    return structuredClone(rows);
  }

  hasLostShots(){return this.removed.length>0;}
  cleanup(c:SignatureContext){
    for(const id of this.removed)c.removeHostile?.(id);
    this.removed.length=0;
  }

  hit(id:number,amount:number,now:number) {
    const drone=this.drones.find(row=>row.id===id);
    if(!drone||drone.health<=0||now>=drone.until)return 0;
    const actual=Math.min(drone.health,Math.max(0,amount));
    drone.health-=actual;
    if(drone.health===0){
      this.quell(drone);
      this.fallen ||= id;
      this.destroyed=true;
    }
    return actual;
  }

  private quell(drone:DistrictProp){
    drone.health=0;
    for(const volley of this.volleys)if(volley.drone===drone.id)volley.vacant=true;
    const flight=this.airborne.get(drone.id);
    if(flight?.length)this.removed.push(...flight);
    this.airborne.delete(drone.id);
  }

  cast(c:SignatureContext,target:Vec){
    if(this.busy())return;
    this.count++;
    this.chosen='id' in target&&typeof target.id==='string'?target.id:undefined;
    this.phase=c.phase;
    this.advanced=c.brutal;
    this.scoutUntil=c.tick+ticks(12.5);
    this.nextSignatureAt=c.tick+ticks(7.9);
    this.begin(c,false);
  }

  private target(c:SignatureContext){
    const p=c.targets.filter(living);
    return p.find(row=>row.id===this.chosen)??p[(this.count-1)%p.length];
  }

  private begin(c:SignatureContext,reply:boolean){
    const target=this.target(c);
    if(!target)return;
    this.folded=reply;
    const to=hiveWalk(c,target,this.count+Number(reply));
    if(!to){this.plant(c,target,reply,false);return;}
    const from=coords(c.boss),speed=(this.advanced?146:123)*Math.min(1.16,c.movementSpeedScale??1);
    this.walk={kind:'district-hive-walk',id:c.id(),from,to,at:c.tick,until:c.tick+ticks(distance(from,to)/speed),reply};
  }

  private plant(c:SignatureContext,target:Vec,reply:boolean,canWalk:boolean){
    const plan=hivePlan(c,target,this.count,reply);
    if(!plan){
      if(canWalk&&c.tick<this.scoutUntil)this.retryAt=c.tick+ticks(.15);
      else this.nextSignatureAt=c.tick+ticks(1.05);
      return;
    }
    const bornAt=c.tick,arrives=bornAt+ticks(hiveRules.flight),at=arrives+ticks(hiveRules.volleyWarning);
    const speed=this.advanced?hiveRules.advancedSpeed:hiveRules.speed;
    const totalRange=Math.max(...plan.routes.flatMap(route=>route.sets.flat().map(ray=>ray.range)));
    const latest=at+14+(this.advanced?ticks(hiveRules.again):0),until=latest+ticks(totalRange/speed)+1;
    const id=c.id(), maxHealth=this.advanced?hiveRules.advancedHealth:hiveRules.health;
    this.hive={kind:'district-hive-score',id,...coords(c.boss),bornAt,at,until,reply,fallback:plan.fallback};
    this.fallen=0;this.dispatch=[];this.volleys=[];
    this.drones=plan.routes.map((route,index)=>{
      const drone=c.id();
      this.dispatch.push({kind:'district-hive-dispatch',id:c.id(),hive:id,drone,lane:index,from:route.from,post:route.post,
        at:bornAt,arrives,until});
      route.sets.forEach((rays,beat)=>{
        const launch=at+index*7+(beat?ticks(hiveRules.again):0);
        this.volleys.push({kind:'district-hive-volley',id:c.id(),hive:id,drone,lane:index,at:launch,until:launch+
          ticks(Math.max(...rays.map(ray=>ray.range))/speed)+1,...route.post,rays,beat,speed,vacant:false});
      });
      return {kind:'district-prop',role:'drone',id:drone,...route.from,oldX:route.from.x,oldY:route.from.y,
        angle:Math.atan2(route.post.y-route.from.y,route.post.x-route.from.x),speed:distance(route.from,route.post)/hiveRules.flight,
        index,radius:hiveFloor.droneRadius,width:0,height:0,health:maxHealth,maxHealth,at:bornAt,until};
    });
    this.releaseAt=at;
    this.nextSignatureAt=Math.max(this.nextSignatureAt,until+ticks(.3));
    c.cueSound?.('hive-send');
  }

  private moveDrones(c:SignatureContext){
    for(const record of this.dispatch){
      const drone=this.drones.find(d=>d.id===record.drone);
      if(!drone||drone.health<=0)continue;
      const progress=Math.min(1,(c.tick-record.at)/(record.arrives-record.at));
      const to={x:record.from.x+(record.post.x-record.from.x)*progress,y:record.from.y+(record.post.y-record.from.y)*progress};
      drone.oldX=drone.x;drone.oldY=drone.y;
      if(clearCaliperFloor(c,drone,to,drone.radius))Object.assign(drone,to);
      else this.quell(drone);
    }
    if(c.tick===this.dispatch[0]?.arrives&&this.weakPoints().length)c.cueSound?.('hive-settle');
  }

  step(c:SignatureContext){
    this.cleanup(c);
    if(c.paused)return;
    const now=c.tick, walk=this.walk, hive=this.hive;
    if(this.destroyed){
      c.cueSound?.('hive-sever');
      this.destroyed=false;
    }
    if(walk){
      const t=Math.min(1,(now-walk.at+1)/(walk.until-walk.at));
      const next={x:walk.from.x+(walk.to.x-walk.from.x)*t,y:walk.from.y+(walk.to.y-walk.from.y)*t};
      const safe=clearCaliperFloor(c,c.boss,next,c.radius);
      if(safe)Object.assign(c.boss,next);
      if(safe&&now+1<walk.until)return;
      this.walk=undefined;
      const target=this.target(c);
      if(target)this.plant(c,target,walk.reply,safe);
      return;
    }
    if(hive&&now>=hive.until){
      const fallen=this.fallen;
      this.clearHive();
      this.cleanup(c);
      if(fallen){
        const until=now+ticks(hiveRules.rest);
        this.opening={kind:'district-hive-open',id:c.id(),...coords(c.boss),at:now,until,hive:hive.id,drone:fallen,
          multiplier:this.advanced?hiveRules.advancedMultiplier:hiveRules.multiplier};
        this.nextSignatureAt=until+ticks(.33);
        c.cueSound?.('hive-open');
      }else if(!hive.reply&&(c.variant==='crazed'&&this.phase>=1||c.brutal&&this.phase>=3))this.nextReply=now+ticks(.4);
    }else if(hive){
      this.moveDrones(c);
      for(const volley of this.volleys){
        if(volley.vacant||now!==volley.at)continue;
        const ids=this.airborne.get(volley.drone)??[];
        for(const ray of volley.rays){
          if(!clearCaliperFloor(c,volley,ray.to,ray.radius))continue;
          const id=c.emitHostile?.(volley,ray.angle,volley.speed,(this.advanced?hiveRules.advancedDamage:hiveRules.damage)*c.damageScale,
            ray.radius,ray.range);
          if(typeof id==='number')ids.push(id);
        }
        this.airborne.set(volley.drone,ids);
        c.cueSound?.('hive-swarm');
      }
      this.cleanup(c);
    }
    if(this.opening&&now>=this.opening.until)this.opening=undefined;
    if(this.nextReply&&now>=this.nextReply){this.nextReply=0;this.scoutUntil=now+ticks(7);this.begin(c,true);}
    if(this.retryAt&&now>=this.retryAt){this.retryAt=0;this.begin(c,this.folded);}
  }
}
