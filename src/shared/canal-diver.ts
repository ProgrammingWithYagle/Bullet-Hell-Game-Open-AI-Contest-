import type { SignatureContext } from './boss-director.ts';
import { canalFloor, canalPoint, canalRoute, canalWade, clearCanalFloor, type CanalPool } from './canal-floor.ts';
import type { DistrictProp } from './district-director.ts';
import { distance, segmentCircle } from './geometry.ts';
import { HZ, type Vec } from './protocol.ts';

type Life={id:number;at:number;until:number};
type Dive=Life&{kind:'district-canal-dive';bornAt:number;points:Vec[];length:number;returning:boolean};
type Wade=Life&{kind:'district-canal-wade';from:Vec;to:Vec;returning:boolean};
type Pool=Life&CanalPool&{kind:'district-canal-pool';bornAt:number};
type Surface=Life&Vec&{kind:'district-canal-surface';bornAt:number;radius:number;float:number;broken:boolean;exits:Vec[]};
type Opening=Life&Vec&{kind:'district-canal-open';broken:boolean;multiplier:number};
export type CanalCue=Dive|Wade|Pool|Surface|Opening;
export type CanalSound='canal-dive'|'canal-warning'|'canal-surface'|'canal-cut';
export const canalRules={
  dipSeconds:.69, returnDipSeconds:.53, warningSeconds:1.9, returnWarningSeconds:1.64, breakDelaySeconds:.22,
  swimSpeed:205, advancedSpeed:238, strikeSeconds:.29, ordinaryRecovery:4.0, severedRecovery:4.45,
  floatHealth:52, advancedFloatHealth:70, ordinaryMultiplier:1.13, severedMultiplier:1.36, advancedMultiplier:1.49,
  normalDamage:18, advancedDamage:21,
} as const;
const ticks=(s:number)=>Math.ceil(HZ*s);
const center=({x,y}:Vec):Vec=>({x,y});
const human=(p:SignatureContext['targets'][number])=>!p.id.startsWith('retinue:')&&!p.id.startsWith('decoy:')&&
  (!('connected' in p)||p.connected===true);

export class CanalDiver {
  private dive:Dive|undefined;
  private wade:Wade|undefined;
  private surface:Surface|undefined;
  private opening:Opening|undefined;
  private pools:Pool[]=[];
  private float:DistrictProp|undefined;
  private hitByWash=new Set<string>();
  private followups=0;
  private repeatsAt=0;
  private addressee:string|undefined;
  private cycle=0;
  private clock=0;
  private approaches=0;
  private playedCut=false;
  submerged=false;
  nextSignatureAt=0;
  releaseAt=0;

  reset(encounter:boolean) {
    this.dive=this.wade=this.surface=this.opening=this.float=undefined;
    this.pools=[];
    this.hitByWash.clear();
    this.submerged=this.playedCut=false;
    this.addressee=undefined;
    this.followups=this.repeatsAt=this.nextSignatureAt=this.releaseAt=this.clock=this.approaches=0;
    if(encounter) this.cycle=0;
  }

  busy(){return Boolean(this.dive||this.wade||this.surface||this.opening||this.repeatsAt);}
  multiplier(now:number) {
    if(this.submerged) return 0;
    return this.opening&&now<this.opening.until?this.opening.multiplier:1;
  }

  cues():(CanalCue|DistrictProp)[] {
    const cues:(CanalCue|DistrictProp)[]=[...this.pools];
    if(this.wade) cues.push(this.wade);
    if(this.dive) cues.push(this.dive);
    if(this.surface) cues.push(this.surface);
    if(this.opening) cues.push(this.opening);
    if(this.float&&this.clock>=this.float.at) cues.push(this.float);
    return structuredClone(cues);
  }

  weakPoints() {
    const float=this.float;
    return float&&float.health>0&&this.clock>=float.at&&this.clock<float.until?[float]:[];
  }

  hit(id:number,damage:number,now:number) {
    const float=this.float,surface=this.surface;
    if(!float||!surface||float.id!==id||float.health<=0||now<float.at||now>=float.until) return 0;
    const dealt=Math.min(float.health,Math.max(0,damage));
    float.health-=dealt;
    if(float.health<=0) {
      surface.broken=true;
      this.followups=0;
    }
    return dealt;
  }

  private target(c:SignatureContext) {
    const living=c.targets.filter(human);
    return living.find(p=>p.id===this.addressee)??living[(this.cycle-1)%living.length];
  }

  cast(c:SignatureContext,nominee:Vec) {
    if(this.busy()) return;
    this.cycle++;
    this.approaches=0;
    this.addressee='id' in nominee&&typeof nominee.id==='string'?nominee.id:undefined;
    this.followups=c.variant==='crazed'&&c.phase>=1||c.brutal&&c.phase>=3?1:0;
    this.nextSignatureAt=c.tick+ticks(6.5);
    this.begin(c,false);
  }

  private begin(c:SignatureContext,returning:boolean) {
    const target=this.target(c);
    const plan=target?canalRoute(c,target,this.cycle+(returning?1:0),returning):undefined;
    if(!plan) {
      const to=target&&this.approaches<8?canalWade(c,target,this.cycle+this.approaches):undefined;
      if(to) {
        const from=center(c.boss), speed=c.brutal?157:143;
        this.wade={kind:'district-canal-wade',id:c.id(),from,to,returning,at:c.tick,
          until:c.tick+ticks(distance(from,to)/speed)};
        this.approaches++;
        return;
      }
      if(returning) this.recover(c,false);
      else this.nextSignatureAt=c.tick+ticks(2.15);
      return;
    }
    const start=c.tick+ticks(returning?canalRules.returnDipSeconds:canalRules.dipSeconds);
    const speed=c.brutal?canalRules.advancedSpeed:canalRules.swimSpeed;
    const at=start+Math.max(ticks(returning?canalRules.returnWarningSeconds:canalRules.warningSeconds),ticks(plan.length/speed));
    const until=at+ticks(canalRules.strikeSeconds);
    const floatId=c.id(), health=c.brutal?canalRules.advancedFloatHealth:canalRules.floatHealth;
    this.float={kind:'district-prop',role:'float',id:floatId,...plan.float,oldX:plan.float.x,oldY:plan.float.y,
      radius:canalFloor.floatRadius,width:0,height:0,angle:0,speed:0,index:0,
      health,maxHealth:health,at:start+ticks(canalRules.breakDelaySeconds),until:at};
    this.dive={kind:'district-canal-dive',id:c.id(),bornAt:c.tick,at:start,until:at,
      points:plan.points,length:plan.length,returning};
    this.surface={kind:'district-canal-surface',id:c.id(),bornAt:c.tick,...center(plan.points.at(-1)!),
      at,until,radius:plan.radius,float:floatId,broken:false,exits:plan.exits};
    this.pools=plan.pools.map(site=>({kind:'district-canal-pool',id:c.id(),...site,at:start,until,
      bornAt:c.tick+(site.actual?0:ticks(.52))}));
    this.hitByWash.clear();
    this.playedCut=false;
    this.releaseAt=at;
    this.nextSignatureAt=Math.max(this.nextSignatureAt,until+ticks(.42));
    c.cueSound?.('canal-warning');
  }

  private recover(c:SignatureContext,broken:boolean) {
    const until=c.tick+ticks(broken?canalRules.severedRecovery:canalRules.ordinaryRecovery);
    this.opening={kind:'district-canal-open',id:c.id(),...center(c.boss),at:c.tick,until,broken,
      multiplier:broken?c.brutal?canalRules.advancedMultiplier:canalRules.severedMultiplier:canalRules.ordinaryMultiplier};
    this.nextSignatureAt=Math.max(this.nextSignatureAt,until+ticks(.33));
  }

  step(c:SignatureContext) {
    if(c.paused) return;
    const now=c.tick;
    this.clock=now;
    if(this.opening&&now>=this.opening.until) this.opening=undefined;
    const wade=this.wade;
    if(wade) {
      const ratio=Math.min(1,(now-wade.at+1)/(wade.until-wade.at));
      const next={x:wade.from.x+(wade.to.x-wade.from.x)*ratio,y:wade.from.y+(wade.to.y-wade.from.y)*ratio};
      const safe=clearCanalFloor(c,c.boss,next,c.radius);
      if(safe) Object.assign(c.boss,next);
      if(safe&&now+1<wade.until) return;
      this.wade=undefined;
      this.begin(c,wade.returning);
      return;
    }
    const dive=this.dive,surface=this.surface;
    if(surface?.broken&&!this.playedCut) {
      this.playedCut=true;
      c.cueSound?.('canal-cut');
    }
    if(dive&&now>=dive.at) {
      if(now===dive.at) {
        this.submerged=true;
        c.cueSound?.('canal-dive');
      }
      const progress=Math.min(1,(now-dive.at+1)/(dive.until-dive.at));
      const next=canalPoint(dive.points,dive.length*progress);
      if(!clearCanalFloor(c,c.boss,next,c.radius)) {
        this.dive=this.surface=this.float=undefined;
        this.pools=[];
        this.submerged=false;
        this.followups=0;
        this.recover(c,false);
        return;
      }
      Object.assign(c.boss,next);
      if(now>=dive.until) {
        this.dive=this.float=undefined;
        this.submerged=false;
        if(!surface?.broken) c.cueSound?.('canal-surface');
      }
    }
    if(surface&&now>=surface.at&&now<surface.until&&!surface.broken)
      for(const p of c.targets) {
        if(this.hitByWash.has(p.id)||segmentCircle({x:p.oldX,y:p.oldY},p,surface,surface.radius+9)===null) continue;
        this.hitByWash.add(p.id);
        c.damage(p.id,(c.brutal?canalRules.advancedDamage:canalRules.normalDamage)*c.damageScale,'direct');
      }
    if(surface&&now>=surface.until) {
      this.surface=undefined;
      this.pools=[];
      if(this.followups>0) {
        this.followups--;
        this.repeatsAt=now+ticks(.54);
      } else this.recover(c,surface.broken);
    }
    if(this.repeatsAt&&now>=this.repeatsAt) {
      this.repeatsAt=0;
      this.begin(c,true);
    }
  }
}
