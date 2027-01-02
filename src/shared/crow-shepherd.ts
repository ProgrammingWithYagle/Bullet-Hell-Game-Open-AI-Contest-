import { clearCaliperFloor } from './anatomist-floor.ts';
import type { SignatureContext } from './boss-director.ts';
import { crowFloor,crowWalk,planCrowFlight } from './crow-floor.ts';
import type { DistrictProp } from './district-director.ts';
import { distance,segmentCircle } from './geometry.ts';
import { earthPosition } from './gravedigger-floor.ts';
import { HZ,type Vec } from './protocol.ts';

type Life={id:number;at:number;until:number};
type Walk=Life&{kind:'district-crow-walk';from:Vec;to:Vec};
type Fly=Life&{kind:'district-crow-flight';bypass:{from:Vec;to:Vec};gatherAt:number;reserveAt?:number;scattered:boolean};
type Open=Life&Vec&{kind:'district-crow-open';flight:number;player:string;multiplier:number};
export type CrowBird=Life&Vec&{kind:'district-bird';oldX:number;oldY:number;from:Vec;endX:number;endY:number;
  angle:number;speed:number;radius:number;flight:number;flock:number;order:number;damage:number};
export type CrowCue=Walk|Fly|Open;
export type CrowSound='crow-warn'|'crow-flight'|'crow-perch-down'|'crow-reserve';
export const crowRules={warning:1.5,spacing:.86,reserveSpacing:1.05,opening:3.12,perchHealth:75,advancedPerchHealth:92,
  speed:158,advancedSpeed:178,multiplier:1.48,advancedMultiplier:1.59} as const;
const ticks=(seconds:number)=>Math.ceil(seconds*HZ);
const xy=({x,y}:Vec)=>({x,y});
const real=(p:SignatureContext['targets'][number])=>!p.id.startsWith('retinue:')&&!p.id.startsWith('decoy:')&&
  (!('connected'in p)||p.connected===true);
type Target=SignatureContext['targets'][number];

export class CrowShepherd {
  private walk:Walk|undefined;
  private flight:Fly|undefined;
  private opening:Open|undefined;
  private perch:DistrictProp|undefined;
  private birds:CrowBird[]=[];
  private contacts=new Set<string>();
  private preferred:string|undefined;
  private queuedOpening:{actor:string;at:number;flight:number}|undefined;
  private cycle=0;
  private retryAt=0;
  private retryUntil=0;
  nextSignatureAt=0;
  releaseAt=0;

  reset(encounter:boolean){
    this.walk=this.flight=this.opening=this.perch=this.queuedOpening=undefined;
    this.birds=[];this.contacts.clear();
    this.retryAt=this.retryUntil=this.nextSignatureAt=this.releaseAt=0;
    if(encounter)this.cycle=0;
  }
  busy(){return Boolean(this.walk||this.flight||this.retryAt);}
  multiplier(now:number){return this.opening&&now>=this.opening.at&&now<this.opening.until?this.opening.multiplier:1;}
  cues():(CrowCue|CrowBird|DistrictProp)[]{
    const rows:(CrowCue|CrowBird|DistrictProp)[]=[...this.birds];
    for(const cue of [this.walk,this.flight,this.opening,this.perch])if(cue)rows.push(cue);
    return structuredClone(rows);
  }
  weakPoints(){return this.perch&&this.perch.health>0?[this.perch]:[];}
  hit(id:number,amount:number,now:number,actor?:string){
    const perch=this.perch,flight=this.flight;
    if(!perch||!flight||perch.id!==id||now>=flight.gatherAt||!actor||!Number.isFinite(amount)||amount<=0)return 0;
    const actual=Math.min(amount,perch.health);
    perch.health-=actual;
    if(perch.health>0)return actual;
    this.perch=undefined;
    this.birds=this.birds.filter(bird=>bird.flock!==2);
    flight.scattered=true;
    this.queuedOpening={actor,at:now+1,flight:flight.id};
    return actual;
  }

  cast(c:SignatureContext,target:Vec){
    if(this.busy())return;
    const first=c.targets.filter(real).sort((a,b)=>distance(a,target)-distance(b,target))[0];
    if(!first){this.nextSignatureAt=c.tick+ticks(.5);return;}
    this.preferred=first.id;
    this.retryUntil=c.tick+ticks(8);
    this.cycle++;
    this.begin(c,first);
  }
  private begin(c:SignatureContext,player:Target){
    const to=crowWalk(c,player,this.cycle);
    if(!to){this.call(c);return;}
    const from=xy(c.boss),speed=(c.brutal?171:148)*Math.min(1.18,c.movementSpeedScale??1);
    this.walk={kind:'district-crow-walk',id:c.id(),at:c.tick,until:c.tick+ticks(distance(from,to)/speed),from,to};
  }
  private call(c:SignatureContext){
    const now=c.tick,players=c.targets.filter(real).sort((a,b)=>Number(b.id===this.preferred)-Number(a.id===this.preferred));
    for(const player of players){
      const plan=planCrowFlight(c,player,this.cycle);
      if(!plan)continue;
      const id=c.id(),firstAt=now+ticks(crowRules.warning),spacing=ticks(crowRules.spacing);
      const gatherAt=firstAt+2*spacing,reserveAt=c.variant==='crazed'?gatherAt+ticks(crowRules.reserveSpacing):undefined;
      const speed=(c.brutal?crowRules.advancedSpeed:crowRules.speed)*Math.min(1.17,c.movementSpeedScale??1);
      this.birds=plan.groups.flatMap((rows,flock)=>rows.map(({from,to,angle},order):CrowBird=>{
        const at=flock===3?reserveAt!:firstAt+flock*spacing;
        return {kind:'district-bird',id:c.id(),...from,oldX:from.x,oldY:from.y,from,endX:to.x,endY:to.y,angle,speed,
          at,until:at+ticks(distance(from,to)/speed),flight:id,flock,order,radius:crowFloor.birdRadius,damage:c.brutal?15:12};
      }));
      const until=Math.max(...this.birds.map(bird=>bird.until))+ticks(.45);
      this.flight={kind:'district-crow-flight',id,at:now,until,bypass:plan.bypass,gatherAt,reserveAt,scattered:false};
      const {x,y}=plan.perch,radius=crowFloor.perchRadius,maxHealth=c.brutal?crowRules.advancedPerchHealth:crowRules.perchHealth;
      this.perch={kind:'district-prop',role:'roost',id:c.id(),x,y,oldX:x,oldY:y,at:now,until:gatherAt,width:0,height:0,radius,
        health:maxHealth,maxHealth,angle:0,speed:0,index:0};
      this.nextSignatureAt=Math.max(now+ticks(8-c.phase*.24),until+ticks(.23));
      this.releaseAt=firstAt;
      c.cueSound?.('crow-warn');
      return;
    }
    if(players.length&&now<this.retryUntil)this.retryAt=now+ticks(.38);
    else this.nextSignatureAt=now+ticks(.65);
  }

  step(c:SignatureContext){
    if(c.paused)return;
    const now=c.tick;
    if(this.walk){
      const {from,to,at,until}=this.walk,next=earthPosition(from,to,Math.min(1,(now-at)/(until-at)));
      if(clearCaliperFloor(c,c.boss,next,c.radius))Object.assign(c.boss,next);
      if(now>=until){this.walk=undefined;this.call(c);}
    }
    if(this.retryAt&&now>=this.retryAt){
      this.retryAt=0;
      const players=c.targets.filter(real),player=players.find(row=>row.id===this.preferred)??players[0];
      if(player)this.begin(c,player);
      else this.nextSignatureAt=now+ticks(.5);
    }
    if(this.queuedOpening){
      const {actor,at,flight}=this.queuedOpening;
      this.queuedOpening=undefined;
      this.opening={kind:'district-crow-open',id:c.id(),...xy(c.boss),at,until:at+ticks(crowRules.opening),flight,player:actor,
        multiplier:c.brutal?crowRules.advancedMultiplier:crowRules.multiplier};
      c.cueSound?.('crow-perch-down');
    }
    if(this.opening&&now>=this.opening.until)this.opening=undefined;
    if(!this.flight)return;
    if(this.perch&&now>=this.flight.gatherAt)this.perch=undefined;
    for(const bird of this.birds){
      if(now<bird.at||now>=bird.until)continue;
      if(now===bird.at&&bird.order===2)c.cueSound?.(bird.flock===3?'crow-reserve':'crow-flight');
      const to={x:bird.endX,y:bird.endY},from=xy(bird),length=distance(from,to);
      const fraction=length?Math.min(1,bird.speed/HZ/length):0;
      const next={x:from.x+(to.x-from.x)*fraction,y:from.y+(to.y-from.y)*fraction};
      if(!clearCaliperFloor(c,from,next,bird.radius)){bird.until=now;continue;}
      Object.assign(bird,{oldX:from.x,oldY:from.y,...next});
      for(const p of c.targets){
        const hit=bird.flock+':'+p.id;
        if(this.contacts.has(hit)||segmentCircle({x:from.x-p.oldX,y:from.y-p.oldY},{x:next.x-p.x,y:next.y-p.y},
          {x:0,y:0},bird.radius+9)===null)continue;
        this.contacts.add(hit);
        c.damage(p.id,bird.damage*c.damageScale,'direct');
      }
    }
    this.birds=this.birds.filter(bird=>now<bird.until);
    if(now>=this.flight.until){this.flight=undefined;this.birds=[];this.contacts.clear();}
  }
}
