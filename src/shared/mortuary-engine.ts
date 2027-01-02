import type { SignatureContext } from './boss-director.ts';
import type { DistrictProp, DistrictState } from './district-director.ts';
import { engineRoute, engineSeat, flywheelRadius, steamContact, steamPlan, type SteamPattern, type SteamRail } from './engine-floor.ts';
import { distance } from './geometry.ts';
import { HZ, type Vec } from './protocol.ts';

type Life = { id:number; at:number; until:number };
type Drive = Life & {kind:'district-engine-drive'; from:Vec; to:Vec};
type Steam = Life & {
  kind:'district-engine-steam'; pattern:SteamPattern; rails:SteamRail[]; warned:number;
  order:number; damage:number; stoppable:boolean;
};
export type Flywheel = { progress:number; goal:number; cutoff:number; jammed:boolean };
export type EngineCue = Drive | Steam;
export type EngineSound = 'engine-ratchet'|'engine-slide'|'engine-strike'|'engine-wheel'|'engine-vent'|'engine-jam';
export const engineRules = {
  lead:1, armor:4, exposure:11, resistance:.6, bodyOpening:1.35, cutoff:4.2,
  torque:72, extra:18, laneLead:1.38, fanLead:2.1,
} as const;

type Target = SignatureContext['targets'][number];
type Beat = { warn:number; at:number; pattern:SteamPattern; offset:number; order:number; stoppable:boolean };
const point=({x,y}:Vec)=>({x,y});
const ticks=(seconds:number)=>Math.ceil(seconds*HZ);
const participant=(p:Target)=>!p.id.startsWith('retinue:')&&!p.id.startsWith('decoy:')&&
  (!('connected' in p)||p.connected===true);

export class MortuaryEngine {
  private armor?:DistrictState;
  private core?:DistrictProp;
  private route:Drive[]=[];
  private steam:Steam[]=[];
  private beats:Beat[]=[];
  private turn=0;
  private cursor=0;
  private focus='';
  private end=0;
  nextSignatureAt=0;
  releaseAt=0;

  reset(encounter:boolean){
    this.armor=this.core=undefined;
    this.route=[];this.steam=[];this.beats=[];
    this.focus='';
    this.nextSignatureAt=this.end=this.releaseAt=0;
    if(encounter)this.turn=this.cursor=0;
  }
  interrupt(now:number){
    // Stagger cancels the machinery. An already exposed wheel keeps its
    // original expiry, including a projectile arriving on this very tick.
    this.armor=undefined;this.route=[];this.steam=[];this.beats=[];this.releaseAt=0;
    if(!this.core||now>=this.core.until)this.reset(false);
    else if(this.core.flywheel)this.core.flywheel.cutoff=Math.min(this.core.flywheel.cutoff,now);
  }
  cues():(EngineCue|DistrictState|DistrictProp)[]{
    const result:(EngineCue|DistrictState|DistrictProp)[]=[];
    if(this.armor)result.push({...this.armor});
    const leg=this.route[0];
    if(leg)result.push({...leg,from:point(leg.from),to:point(leg.to)});
    if(this.core&&this.core.flywheel)result.push({...this.core,flywheel:{...this.core.flywheel}});
    for(const jet of this.steam)result.push({...jet,rails:jet.rails.map(r=>({from:point(r.from),to:point(r.to),radius:r.radius}))});
    return result;
  }
  busy(){return this.end!==0;}
  weakPoints(){return this.core&&this.core.health>0?[this.core]:[];}
  jammed(){return this.core?.flywheel?.jammed===true;}
  multiplier(now:number){
    if(this.armor&&now>=this.armor.at&&now<this.armor.until)return 1-engineRules.resistance;
    return this.core&&now>=this.core.at&&now<this.core.until&&this.jammed()?engineRules.bodyOpening:1;
  }
  hit(id:number,amount:number,now:number,actor?:string){
    const core=this.core;
    if(!core||id!==core.id||now<core.at||now>=core.until||!(amount>0)||!Number.isFinite(amount))return 0;
    const actual=Math.min(core.health,amount);
    core.health-=actual;
    const gauge=core.flywheel;
    if(gauge&&actor&&actual>0&&!gauge.jammed&&now<gauge.cutoff){
      gauge.progress=Math.min(gauge.goal,gauge.progress+actual);
      if(gauge.progress===gauge.goal){
        gauge.jammed=true;
        this.beats=this.beats.filter(b=>!b.stoppable);
        this.steam=this.steam.filter(j=>!j.stoppable);
        if(this.releaseAt===gauge.cutoff)this.releaseAt=0;
      }
    }
    return actual;
  }
  cast(c:SignatureContext){
    if(this.busy()||c.paused)return;
    const now=c.tick,players=c.targets.filter(participant);
    this.nextSignatureAt=now+ticks(.5);
    if(!players.length)return;
    const target=players[this.cursor++%players.length],phase=Math.min(3,c.phase);
    this.focus=target.id;
    const side=++this.turn%2?1:-1;
    const at=now+ticks(engineRules.lead),open=at+ticks(engineRules.armor);
    this.end=this.nextSignatureAt=open+ticks(engineRules.exposure);
    this.armor={kind:'district-state',style:'armor',id:c.id(),at,until:open,...point(c.boss),
      progress:0,endX:c.boss.x,endY:c.boss.y,targetId:'',index:0};
    const path=engineRoute(c,target,this.turn,960);
    const length=path.reduce((sum,p,i)=>sum+distance(i?path[i-1]:c.boss,p),0);
    const speed=Math.max(length/4.7,198*Math.min(1.2,c.movementSpeedScale??1));
    let from=point(c.boss),start=now,travel=0;
    for(const to of path){
      travel+=distance(from,to);
      const until=Math.max(start+1,now+ticks(travel/speed));
      this.route.push({kind:'district-engine-drive',id:c.id(),at:start,until,from,to});
      from=to;start=until;
    }
    const book=(warn:number,pattern:SteamPattern,offset:number,stoppable=false)=>{
      const tick=now+ticks(warn);
      this.beats.push({warn:tick,at:stoppable?open+ticks(engineRules.cutoff):tick+ticks(engineRules.laneLead),
        pattern,offset:offset*side,order:this.beats.length+1,stoppable});
    };
    // Book the entire sequence on entry. A phase change may not turn a
    // committed straight stroke into a cross, or move the whistle deadline.
    book(0,phase===3?'cross':'lane',0);
    book(1.75,phase>=2?'cross':'lane',Math.PI/2);
    book(3.46,(['lane','cross','fan','cross'] as const)[phase],phase===3?Math.PI/4:-.58);
    book(engineRules.lead+engineRules.armor+engineRules.cutoff-engineRules.fanLead,'fan',0,true);
    book(10.04,(['lane','cross','cross','fan'] as const)[phase],.8);
    if(phase>=2||c.variant==='crazed')book(11.81,c.variant==='crazed'?'cross':'lane',-.8);
    if(c.brutal)book(13.68,c.variant==='crazed'?'fan':'cross',c.variant==='crazed'?Math.PI/2:0);
    this.releaseAt=at;
    c.cueSound?.('engine-ratchet');
  }
  private open(c:SignatureContext,at:number){
    const players=c.targets.filter(participant);
    const seat=players.findIndex(p=>p.id===this.focus);
    if(seat>0)players.unshift(...players.splice(seat,1));
    const pos=engineSeat(c,players,this.turn);
    if(!pos)return;
    const maxHealth=c.bossMaximumHealth??1800;
    const goal=engineRules.torque+engineRules.extra*Math.max(0,Math.min(4,players.length-1));
    this.core={kind:'district-prop',role:'core',id:c.id(),at,until:this.end,...pos,oldX:pos.x,oldY:pos.y,
      health:maxHealth,maxHealth,radius:flywheelRadius,width:0,height:0,angle:0,speed:0,index:0,
      flywheel:{goal,progress:0,cutoff:at+ticks(engineRules.cutoff),jammed:false}};
    c.cueSound?.('engine-wheel');
  }
  private warn(c:SignatureContext,b:Beat){
    const roster=c.targets.filter(p=>participant(p)&&(!c.aimTargets||c.aimTargets.some(q=>p.id===q.id)));
    if(!roster.length)return;
    const first=Math.max(0,roster.findIndex(p=>p.id===this.focus));
    for(let i=0;i<roster.length;i++){
      const p=roster[(first+b.order-1+i)%roster.length];
      const plan=steamPlan(c,p,Math.atan2(p.y-c.boss.y,p.x-c.boss.x)+b.offset,b.pattern);
      if(!plan)continue;
      this.steam.push({kind:'district-engine-steam',id:c.id(),pattern:b.pattern,order:b.order,
        warned:c.tick,at:b.at,until:b.at+ticks(.23),stoppable:b.stoppable,rails:plan.rails,
        damage:(b.stoppable?26:b.pattern==='lane'?17:20)+(c.brutal?2:0)});
      if(b.order>1)c.cueSound?.(b.pattern==='fan'?'engine-vent':'engine-slide');
      return;
    }
  }
  step(c:SignatureContext){
    if(c.paused||!this.end)return;
    const now=c.tick;
    if(now>=this.end){this.reset(false);return;}
    while(this.route.length){
      const {from,to,at,until}=this.route[0],t=Math.min(1,(now-at)/(until-at));
      c.boss.x=from.x+(to.x-from.x)*t;c.boss.y=from.y+(to.y-from.y)*t;
      if(now<until)break;
      this.route.shift();
    }
    if(this.armor){
      Object.assign(this.armor,point(c.boss));
      if(now>=this.armor.until){
        this.open(c,this.armor.until);
        this.armor=undefined;
      }
    }
    this.steam=this.steam.filter(j=>now<j.until);
    while(this.beats.length&&this.beats[0].warn<=now){
      const b=this.beats.shift()!;
      if(b.warn===now)this.warn(c,b);
    }
    for(const jet of this.steam){
      if(now!==jet.at)continue;
      c.cueSound?.('engine-strike');
      for(const p of c.targets){
        const old={x:p.oldX,y:p.oldY};
        if(jet.rails.some(r=>steamContact(old,p,r)))c.damage(p.id,jet.damage*c.damageScale,'direct');
      }
    }
    const warning=this.steam.find(j=>now<j.at);
    if(warning)this.releaseAt=warning.at;
  }
}
