import type { SignatureContext } from './boss-director.ts';
import { distance } from './geometry.ts';
import { mirrorFloor,mirrorLandingClear,mirrorReply,planMirror,type MirrorPlan,type MirrorRay } from './mirror-floor.ts';
import { HZ,type Vec } from './protocol.ts';

type Life={id:number;at:number;until:number};
type Warp=Life&MirrorPlan&{kind:'district-mirror-warp';from:Vec;landAt:number;radius:number;held:number;needed:number;reader?:string;landed:boolean};
type Reflection=Life&Vec&{kind:'district-mirror-reflection';opacity:number};
type Volley=Life&Vec&{kind:'district-mirror-volley';warp:number;rays:MirrorRay[];speed:number;radius:number;beat:number;skipped:boolean};
type Opening=Life&Vec&{kind:'district-mirror-open';warp:number;reader:string;multiplier:number};
export type MirrorCue=Warp|Reflection|Volley|Opening;
export type MirrorSound='mirror-tell'|'mirror-landing'|'mirror-throw'|'mirror-open';
export const mirrorRules={tell:2.96,first:1.03,answer:1.56,watchTicks:8,reflection:4,opacity:.35,
  speed:232,advancedSpeed:259,damage:13,advancedDamage:15,opening:3.15,multiplier:1.44,advancedMultiplier:1.55} as const;
const ticks=(s:number)=>Math.ceil(s*HZ);
const xy=({x,y}:Vec)=>({x,y});
const living=(p:SignatureContext['targets'][number])=>!p.id.startsWith('retinue:')&&!p.id.startsWith('decoy:')&&
  (!('connected'in p)||p.connected===true);

export class MirrorUndertaker {
  private warp:Warp|undefined;
  private reflection:Reflection|undefined;
  private opening:Opening|undefined;
  private volleys:Volley[]=[];
  private holds=new Map<string,number>();
  private turns=0;
  private advanced=false;
  private watchedTarget:string|undefined;
  nextSignatureAt=0;
  releaseAt=0;

  reset(encounter:boolean){
    this.warp=this.reflection=this.opening=undefined;
    this.volleys=[];
    this.holds.clear();
    this.releaseAt=this.nextSignatureAt=0;
    if(encounter)this.turns=0;
  }
  busy(){return this.warp!==undefined;}
  multiplier(now:number){return this.opening&&now<this.opening.until?this.opening.multiplier:1;}
  cues():MirrorCue[]{
    const rows:MirrorCue[]=[...this.volleys];
    if(this.warp)rows.push(this.warp);
    if(this.reflection)rows.push(this.reflection);
    if(this.opening)rows.push(this.opening);
    return structuredClone(rows);
  }

  cast(c:SignatureContext,target:Vec){
    if(this.busy())return;
    this.turns++;
    const aimable=new Set(c.aimTargets?.map(p=>p.id));
    const players=c.targets.filter(p=>living(p)&&(c.aimTargets===undefined||aimable.has(p.id)))
      .sort((a,b)=>distance(target,a)-distance(target,b));
    const now=c.tick;
    for(const p of players){
      const plan=planMirror(c,p,this.turns);
      if(!plan)continue;
      this.advanced=c.brutal;
      this.watchedTarget=p.id;
      const landAt=now+ticks(mirrorRules.tell);
      const until=landAt+ticks(mirrorRules.reflection);
      this.warp={...plan,kind:'district-mirror-warp',id:c.id(),from:xy(c.boss),at:now,until,landAt,
        radius:mirrorFloor.watchRadius,held:0,needed:mirrorRules.watchTicks,landed:false};
      this.volleys=[this.volley(c,this.warp,0,landAt+ticks(mirrorRules.first),plan.rays)];
      this.nextSignatureAt=now+ticks(Math.max(7.2,9-c.phase*.47));
      this.releaseAt=landAt;
      c.cueSound?.('mirror-tell');
      return;
    }
    this.nextSignatureAt=now+ticks(.55);
  }

  private volley(c:SignatureContext,warp:Warp,beat:number,at:number,rays:MirrorRay[]):Volley{
    const speed=(this.advanced?mirrorRules.advancedSpeed:mirrorRules.speed)*(c.projectileMultiplier??1);
    const until=at+Math.ceil(Math.max(...rays.map(ray=>ray.range))*HZ/speed)+1;
    return {kind:'district-mirror-volley',id:c.id(),...warp.landing,at,until,warp:warp.id,rays,speed,
      radius:mirrorFloor.shotRadius,beat,skipped:false};
  }

  private reading(c:SignatureContext,warp:Warp){
    const next=new Map<string,number>();
    let longest=0,reader:string|undefined;
    for(const p of c.targets){
      if(!living(p)||c.tick<(p.dashUntil??0)||distance(p,warp.watch)>warp.radius)continue;
      const count=Math.min(warp.needed,(this.holds.get(p.id)??0)+1);
      next.set(p.id,count);
      if(count>longest){longest=count;reader=p.id;}
    }
    this.holds=next;
    warp.held=longest;
    return longest>=warp.needed?reader:undefined;
  }

  step(c:SignatureContext){
    const warp=this.warp;
    if(c.paused||!warp)return;
    const now=c.tick;
    if(!warp.landed&&now<=warp.landAt){
      const reader=this.reading(c,warp);
      if(now===warp.landAt){
        if(!mirrorLandingClear(c,warp.landing)){this.reset(false);this.nextSignatureAt=now+ticks(.55);return;}
        c.relocateBoss?.(warp.landing);
        warp.landed=true;
        warp.reader=reader;
        this.holds.clear();
        this.reflection={kind:'district-mirror-reflection',id:c.id(),...warp.from,at:now,
          until:now+ticks(mirrorRules.reflection),opacity:mirrorRules.opacity};
        c.cueSound?.('mirror-landing');
        if(reader){
          this.volleys[0].skipped=true;
          this.opening={kind:'district-mirror-open',id:c.id(),...warp.landing,at:now,until:now+ticks(mirrorRules.opening),warp:warp.id,reader,
            multiplier:this.advanced?mirrorRules.advancedMultiplier:mirrorRules.multiplier};
          c.cueSound?.('mirror-open');
        }
        if(this.advanced){
          const aim=c.aimTargets?.find(p=>p.id!==this.watchedTarget)??c.aimTargets?.[0]??warp.watch;
          const at=this.volleys[0].at+ticks(mirrorRules.answer);
          const rays=mirrorReply(c,warp,aim);
          const reply=this.volley(c,warp,1,at,rays);
          this.volleys.push(reply);
          warp.until=Math.max(warp.until,reply.until);
        }
      }
    }
    for(const volley of this.volleys){
      if(volley.at!==now||volley.skipped)continue;
      const damage=(this.advanced?mirrorRules.advancedDamage:mirrorRules.damage)*c.damageScale;
      for(const ray of volley.rays)c.emitHostile?.(volley,ray.angle,volley.speed,damage,volley.radius,ray.range);
      c.cueSound?.('mirror-throw');
    }
    this.volleys=this.volleys.filter(row=>now<row.until);
    if(this.opening&&now>=this.opening.until)this.opening=undefined;
    if(this.reflection&&now>=this.reflection.until)this.reflection=undefined;
    if(now>=warp.until)this.warp=undefined;
  }
}
