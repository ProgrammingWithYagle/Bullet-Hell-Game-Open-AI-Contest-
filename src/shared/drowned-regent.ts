import type { SignatureContext } from './boss-director.ts';
import { distance } from './geometry.ts';
import { HZ, type Vec } from './protocol.ts';
import { reflectionPool, reflectionRadius, regentCourt, tideHit, tidePlan, type TideMark } from './regent-floor.ts';

type Life = { id:number; at:number; until:number };
type Court = Life & {
  kind:'district-regent-court'; landing:Vec; arrive:number; lock:number; mirrors:Vec[];
  targetId:string; aligned:number;
};
type Tide = Life & TideMark & {
  kind:'district-regent-tide'; warned:number; order:number; damage:number;
  origin:'lure'|'surge'|'wave'|'fill'|'return'; drains:boolean; floodUntil:number;
};
type Opening = Life & { kind:'district-regent-open' };
type Glide = Life & { kind:'district-regent-glide'; from:Vec; to:Vec };
export type RegentCue = Court | Tide | Opening | Glide;
export type RegentSound = 'regent-call'|'regent-land'|'regent-lock'|'regent-crack'|'regent-rise'|'regent-splash'|'regent-drain';
export const regentRules = {
  cycle:12, arrive:1.3, lock:3.4, burst:1.6, lead:1.4, flood:3, slow:.2,
  reflectionRadius, reflectionPool, exposure:5.6, multiplier:1.7,
} as const;
type Pattern = 'ring'|'wide'|'pool'|'fill'|'return';
type Pulse = { warn:number; order:number; pattern:Pattern };
const tides:Record<'normal'|'brutal'|'crazed',(Pattern|undefined)[][]>={
  normal:[['ring',undefined,'pool'],['ring','fill','ring'],['wide','pool','wide']],
  brutal:[['wide','fill','ring'],['pool','wide','fill'],['wide','pool','wide'],['wide','fill','wide']],
  crazed:[['ring','fill','return'],['pool','wide','return'],['wide','pool','return'],['wide','fill','return']],
};
const ticks=(s:number)=>Math.round(HZ*s);
const point=({x,y}:Vec)=>({x,y});
const targetable=(c:SignatureContext)=>c.targets.filter(p=>!p.id.startsWith('retinue:')&&!p.id.startsWith('decoy:')&&
  (!('connected' in p)||p.connected===true)&&(!c.aimTargets||c.aimTargets.some(a=>a.id===p.id)));

export class DrownedRegent {
  private court?:Court;
  private glides:Glide[]=[];
  private water:Tide[]=[];
  private pulses:Pulse[]=[];
  private opening?:Opening;
  private last?:TideMark;
  private first?:TideMark;
  private focus='';
  private turn=0;
  private end=0;
  private landed=false;
  nextSignatureAt=0;
  releaseAt=0;

  reset(encounter:boolean){
    this.court=this.opening=this.first=this.last=undefined;
    this.glides=[];this.pulses=[];this.water=[];
    this.focus='';this.landed=false;
    this.end=this.nextSignatureAt=this.releaseAt=0;
    if(encounter)this.turn=0;
  }
  interrupt(now:number){
    const keep=this.opening;
    this.reset(false);
    if(keep&&now<keep.until){
      this.opening=keep;
      this.end=this.nextSignatureAt=keep.until;
    }
  }
  busy(){return this.end>0;}
  multiplier(now:number){
    const w=this.opening;
    return w&&now>=w.at&&now<w.until?regentRules.multiplier:1;
  }
  cues():RegentCue[]{
    const out:RegentCue[]=this.water.map(t=>({...t}));
    const court=this.court;
    if(court)out.push({...court,landing:point(court.landing),mirrors:court.mirrors.map(point)});
    const g=this.glides[0];
    if(g&&!court)out.push({...g,from:point(g.from),to:point(g.to)});
    if(this.opening)out.push({...this.opening});
    return out;
  }
  cast(c:SignatureContext){
    if(c.paused||this.busy())return;
    const now=c.tick,players=targetable(c);
    this.nextSignatureAt=now+ticks(.5);
    if(!players.length)return;
    const order=++this.turn;
    const seats=players.slice((order-1)%players.length).concat(players.slice(0,(order-1)%players.length));
    for(const seat of seats){
      const plan=regentCourt(c,seat,order);
      if(!plan?.mirrors.length)continue;
      const {landing,mirrors,end}=plan;
      const lock=now+ticks(regentRules.lock),until=lock+ticks(regentRules.burst);
      this.focus=seat.id;
      this.end=this.nextSignatureAt=now+ticks(regentRules.cycle);
      this.court={kind:'district-regent-court',id:c.id(),at:now,until,landing,
        arrive:now+ticks(regentRules.arrive),mirrors,lock,targetId:seat.id,aligned:-1};
      const variant=c.variant??(c.brutal?'brutal':'normal');
      const rows=tides[variant],row=rows[Math.min(c.phase,rows.length-1)];
      // Freeze the pattern and path now. Only the next announced pulse
      // may choose a new survivor and a new patch of floor.
      this.pulses=[{order:1,warn:until+ticks(.1),pattern:'wide'}];
      row.forEach((pattern,i)=>{
        if(pattern)this.pulses.push({order:i+2,warn:now+ticks(6.8+i*1.7),pattern});
      });
      if(distance(landing,end)>0){
        const returning=variant==='crazed';
        const start=until+ticks(.5),edge=now+ticks(returning?8.3:10.5);
        this.glides.push({kind:'district-regent-glide',id:c.id(),at:start,until:edge,from:landing,to:end});
        if(returning)this.glides.push({kind:'district-regent-glide',id:c.id(),at:edge,until:now+ticks(11.2),from:end,to:landing});
      }
      this.releaseAt=this.court.arrive;
      c.cueSound?.('regent-call');
      return;
    }
  }
  private warn(c:SignatureContext,mark:TideMark,at:number,order:number,origin:Tide['origin'],drains=false){
    const floodUntil=drains||mark.eye?at:Math.min(this.end,at+ticks(regentRules.flood));
    const tide:Tide={...mark,kind:'district-regent-tide',id:c.id(),warned:c.tick,at,order,origin,drains,floodUntil,
      until:Math.max(floodUntil,at+ticks(.27)),damage:(order===1?23:mark.eye?16:14)+(c.brutal?2:0)};
    this.water.push(tide);
    this.last={...mark};
    if(!order)this.first={...mark};
    this.releaseAt=at;
    c.cueSound?.(drains?'regent-crack':order?'regent-rise':'regent-lock');
  }
  private lock(c:SignatureContext,court:Court){
    const p=targetable(c).find(p=>p.id===court.targetId);
    if(!p)return;
    const mirror=court.mirrors[court.aligned];
    if(mirror)this.warn(c,{...mirror,radius:reflectionPool,eye:0},court.until,0,'lure',true);
    else {
      const plan=tidePlan(c,p,Math.atan2(c.boss.y-p.y,c.boss.x-p.x),'pool');
      if(plan)this.warn(c,plan.mark,court.until,0,'lure');
    }
  }
  private rise(c:SignatureContext,b:Pulse){
    const at=c.tick+ticks(regentRules.lead);
    if(b.pattern==='return'&&this.first){
      this.warn(c,this.first,at,b.order,'return');
      return;
    }
    if(b.pattern==='fill'&&this.last?.eye){
      this.warn(c,{...point(this.last),radius:this.last.eye,eye:0},at,b.order,'fill');
      return;
    }
    const roster=targetable(c),offset=Math.max(0,roster.findIndex(p=>p.id===this.focus));
    for(let i=0;i<roster.length;i++){
      const p=roster[(offset+b.order-1+i)%roster.length];
      const direction=Math.atan2(c.boss.y-p.y,c.boss.x-p.x);
      const pattern=b.pattern==='fill'||b.pattern==='return'?'pool':b.pattern;
      const plan=tidePlan(c,p,direction,pattern);
      if(!plan)continue;
      this.warn(c,plan.mark,at,b.order,b.order===1?'surge':'wave');
      return;
    }
  }
  step(c:SignatureContext){
    if(c.paused||!this.busy())return;
    const now=c.tick;
    if(now>=this.end){this.reset(false);return;}
    if(this.opening&&now>=this.opening.until)this.opening=undefined;
    this.water=this.water.filter(q=>now<q.until);
    const court=this.court;
    if(court){
      if(!this.landed&&now>=court.arrive){
        if(c.relocateBoss)c.relocateBoss(point(court.landing));
        else Object.assign(c.boss,point(court.landing));
        this.landed=true;
        c.cueSound?.('regent-land');
      }
      if(now<=court.lock){
        const player=targetable(c).find(p=>p.id===court.targetId);
        court.aligned=player?court.mirrors.findIndex(m=>distance(player,m)<=reflectionRadius-9):-1;
        if(now===court.lock)this.lock(c,court);
      }
      if(now>=court.until)this.court=undefined;
    }
    while(this.glides.length){
      const g=this.glides[0];
      if(now<g.at)break;
      const k=Math.min(1,(now-g.at)/(g.until-g.at)),f=k*k*(3-2*k);
      c.boss.x=g.from.x+(g.to.x-g.from.x)*f;
      c.boss.y=g.from.y+(g.to.y-g.from.y)*f;
      if(now<g.until)break;
      this.glides.shift();
    }
    while(this.pulses.length&&this.pulses[0].warn<=now){
      const pulse=this.pulses.shift()!;
      if(pulse.warn===now)this.rise(c,pulse);
    }
    for(const tide of this.water){
      if(tide.at!==now)continue;
      if(tide.drains){
        this.opening={kind:'district-regent-open',id:c.id(),at:now,until:now+ticks(regentRules.exposure)};
        this.pulses=this.pulses.filter(p=>p.order!==1);
        c.cueSound?.('regent-drain');
      }else c.cueSound?.('regent-splash');
      for(const p of c.targets){
        if(tideHit({x:p.oldX,y:p.oldY},p,tide))c.damage(p.id,tide.damage*c.damageScale,'direct');
      }
    }
  }
}
