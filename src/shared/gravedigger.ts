import type { SignatureContext } from './boss-director.ts';
import type { DistrictProp } from './district-director.ts';
import { clearEarth, clearGraveLane, digRules, earthBox, earthPosition, gravediggerWalk, movingEarthContact, ridgePlan, type RidgePlan } from './gravedigger-floor.ts';
import { distance, segmentRect } from './geometry.ts';
import { HZ, type Vec } from './protocol.ts';

type Life={id:number;at:number;until:number};
type Walk=Life&{kind:'district-digger-walk';from:Vec;to:Vec;reply:boolean};
type Lift=Life&{kind:'district-digger-lift';from:Vec;to:Vec;width:number;height:number;moveUntil:number;bornAt:number;ridge:number;reply:boolean};
type Dust=Life&Vec&{kind:'district-digger-dust';rays:RidgePlan['rays'];ridge:number;speed:number;bornAt:number};
type Pit=Life&RidgePlan['landing']&{kind:'district-digger-pit';exits:RidgePlan['exits'];warnAt:number;ridge:number};
type Opening=Life&Vec&{kind:'district-digger-open';ridge:number;multiplier:number};
export type GravediggerCue=Walk|Lift|Dust|Pit|Opening;
export type GravediggerSound='digger-raise'|'digger-dust'|'digger-cover'|'digger-crumble'|'digger-fall'|'digger-open';
const ticks=(seconds:number)=>Math.ceil(HZ*seconds);
const point=({x,y}:Vec)=>({x,y});
const eligible=(p:SignatureContext['targets'][number])=>!p.id.startsWith('retinue:')&&!p.id.startsWith('decoy:')&&
  (!('connected' in p)||p.connected===true);

export class Gravedigger {
  private walk:Walk|undefined;
  private lift:Lift|undefined;
  private dust:Dust|undefined;
  private pit:Pit|undefined;
  private ridge:DistrictProp|undefined;
  private opening:Opening|undefined;
  private pitContacts=new Set<string>();
  private selected:string|undefined;
  private cycle=0;
  private nextReply=0;
  private retryAt=0;
  private scoutingUntil=0;
  private castPhase=0;
  private following=false;
  private advanced=false;
  private lostRidgeAt=0;
  private latestCoverSound=-1;
  nextSignatureAt=0;
  releaseAt=0;

  reset(encounter:boolean) {
    this.walk=this.lift=this.dust=this.pit=this.ridge=this.opening=undefined;
    this.pitContacts.clear();
    this.nextReply=this.retryAt=this.scoutingUntil=this.lostRidgeAt=this.nextSignatureAt=this.releaseAt=0;
    this.latestCoverSound=-1;
    this.selected=undefined;
    if(encounter)this.cycle=0;
  }

  busy(){return Boolean(this.walk||this.lift||this.dust||this.pit||this.ridge||this.opening||this.nextReply||this.retryAt);}
  multiplier(now:number){return this.opening&&this.opening.at<=now&&now<this.opening.until?this.opening.multiplier:1;}
  weakPoints(){return this.ridge&&this.ridge.health>0?[this.ridge]:[];}

  cues():(GravediggerCue|DistrictProp)[] {
    const rows=[this.walk,this.lift,this.dust,this.pit,this.ridge,this.opening];
    return structuredClone(rows.filter((row):row is GravediggerCue|DistrictProp=>row!==undefined));
  }

  hit(id:number,amount:number,now:number) {
    const ridge=this.ridge;
    if(!ridge||ridge.id!==id||ridge.health<=0||now<ridge.at||now>=ridge.until)return 0;
    const dealt=Math.min(ridge.health,Math.max(0,amount));
    ridge.health-=dealt;
    if(ridge.health===0){
      this.lostRidgeAt=now;
      this.pit=undefined;
      this.lift=undefined;
    }
    return dealt;
  }

  coverContact(from:Vec,to:Vec,pad:number) {
    const p=this.ridge;
    if(!p||p.health<=0)return null;
    return movingEarthContact(from,to,{x:p.oldX,y:p.oldY},p,p,pad);
  }

  coverSound(now:number) {
    if(now<=this.latestCoverSound+3&&this.latestCoverSound>=0)return false;
    this.latestCoverSound=now;
    return true;
  }

  cast(c:SignatureContext,target:Vec) {
    if(this.busy())return;
    this.selected='id' in target&&typeof target.id==='string'?target.id:undefined;
    this.cycle++;
    this.castPhase=c.phase;
    this.advanced=c.brutal;
    this.scoutingUntil=c.tick+ticks(12.5);
    this.nextSignatureAt=c.tick+ticks(7.2);
    this.begin(c,false);
  }

  private target(c:SignatureContext) {
    const targets=c.targets.filter(eligible);
    return targets.find(p=>p.id===this.selected)??targets[(this.cycle-1)%targets.length];
  }

  private begin(c:SignatureContext,reply:boolean) {
    const target=this.target(c);
    if(!target)return;
    this.following=reply;
    const goal=gravediggerWalk(c,target,this.cycle+Number(reply));
    if(!goal){this.dig(c,target,reply,false);return;}
    const from=point(c.boss),speed=(c.brutal?141:114)*Math.min(1.17,c.movementSpeedScale??1);
    this.walk={kind:'district-digger-walk',id:c.id(),from,to:goal,at:c.tick,
      until:c.tick+ticks(distance(from,goal)/speed),reply};
  }

  private dig(c:SignatureContext,target:Vec,reply:boolean,canWalk:boolean) {
    const plan=ridgePlan(c,target,reply,this.cycle);
    if(!plan){
      if(canWalk&&c.tick<this.scoutingUntil)this.retryAt=c.tick+ticks(.16);
      else this.nextSignatureAt=c.tick+ticks(1.15);
      return;
    }
    const now=c.tick,at=now+ticks(reply?digRules.replyWarning:digRules.warning),ridge=c.id();
    const moveSpeed=this.advanced?digRules.advancedSpeed:digRules.speed;
    const moveUntil=at+ticks(distance(plan.from,plan.to)/moveSpeed);
    const falls=moveUntil+ticks(digRules.collapseWarning);
    this.lift={kind:'district-digger-lift',id:c.id(),from:plan.from,to:plan.to,width:plan.width,height:plan.height,
      bornAt:now,at,until:falls,moveUntil,ridge,reply};
    const dustAt=at+ticks(digRules.dustDelay),speed=this.advanced?digRules.advancedDustSpeed:digRules.dustSpeed;
    this.dust={kind:'district-digger-dust',id:c.id(),...plan.source,bornAt:now,at:dustAt,
      until:dustAt+ticks(Math.max(...plan.rays.map(ray=>ray.range))/speed)+1,rays:plan.rays,speed,ridge};
    this.pit={kind:'district-digger-pit',id:c.id(),...plan.landing,exits:plan.exits,at:falls,until:falls+ticks(digRules.pitSeconds),
      warnAt:moveUntil,ridge};
    this.pitContacts.clear();
    this.releaseAt=at;
    this.nextSignatureAt=Math.max(this.nextSignatureAt,this.pit.until+ticks(.35));
  }

  private advanceRidge(c:SignatureContext,lift:Lift) {
    const now=c.tick;
    if(now<lift.at)return;
    if(now>=lift.until){
      this.ridge=this.lift=undefined;
      return;
    }
    if(!this.ridge) {
      const health=this.advanced?digRules.advancedHealth:digRules.health;
      this.ridge={kind:'district-prop',role:'ridge',id:lift.ridge,...lift.from,width:lift.width,height:lift.height,
        angle:lift.width<lift.height?Math.PI/2:0,radius:0,index:0,oldX:lift.from.x,oldY:lift.from.y,
        maxHealth:health,health,at:lift.at,until:lift.until,speed:this.advanced?digRules.advancedSpeed:digRules.speed};
      c.cueSound?.('digger-raise');
    }
    const ridge=this.ridge,next=earthPosition(lift.from,lift.to,(now-lift.at)/(lift.moveUntil-lift.at));
    ridge.oldX=ridge.x;
    ridge.oldY=ridge.y;
    if(clearEarth(c,ridge,next,ridge))Object.assign(ridge,next);
    else {
      this.ridge=this.lift=this.pit=undefined;
      this.nextSignatureAt=Math.max(now+ticks(.8),this.dust?.until??0);
    }
  }

  private stepPit(c:SignatureContext,pit:Pit) {
    const now=c.tick;
    if(now>=pit.until){
      this.pit=undefined;
      if(!this.following&&(c.variant==='crazed'&&this.castPhase>=1||c.brutal&&this.castPhase>=3))this.nextReply=now+ticks(.45);
      return;
    }
    if(now<pit.at)return;
    if(now===pit.at)c.cueSound?.('digger-fall');
    if(!clearEarth(c,pit,pit,pit))return;
    const bed=earthBox(pit,pit);
    for(const p of c.targets) {
      if(this.pitContacts.has(p.id)||segmentRect({x:p.oldX,y:p.oldY},p,bed,9)===null)continue;
      this.pitContacts.add(p.id);
      c.damage(p.id,(this.advanced?digRules.advancedPitDamage:digRules.pitDamage)*c.damageScale,'direct');
    }
  }

  step(c:SignatureContext) {
    if(c.paused)return;
    const now=c.tick,walk=this.walk;
    if(walk) {
      const ratio=Math.min(1,(now-walk.at+1)/(walk.until-walk.at));
      const next={x:walk.from.x+(walk.to.x-walk.from.x)*ratio,y:walk.from.y+(walk.to.y-walk.from.y)*ratio};
      const legal=clearGraveLane(c,c.boss,next,c.radius);
      if(legal)Object.assign(c.boss,next);
      if(legal&&now+1<walk.until)return;
      this.walk=undefined;
      const target=this.target(c);
      if(target)this.dig(c,target,walk.reply,legal);
      return;
    }
    if(this.lift)this.advanceRidge(c,this.lift);
    if(this.dust){
      const dust=this.dust;
      if(now===dust.at){
        c.cueSound?.('digger-dust');
        for(const ray of dust.rays)if(clearGraveLane(c,dust,ray.to,ray.radius))
          c.emitHostile?.(dust,ray.angle,dust.speed,(this.advanced?digRules.advancedDustDamage:digRules.dustDamage)*c.damageScale,
            ray.radius,ray.range);
      }
      if(now>=dust.until)this.dust=undefined;
    }
    if(this.pit)this.stepPit(c,this.pit);
    if(this.lostRidgeAt&&this.ridge) {
      const ridge=this.ridge,at=Math.max(now+ticks(.28),(this.dust?.at??now)+ticks(.53)),until=at+ticks(digRules.openSeconds);
      this.opening={kind:'district-digger-open',id:c.id(),...point(c.boss),at,until,ridge:ridge.id,
        multiplier:this.advanced?digRules.advancedOpeningMultiplier:digRules.openingMultiplier};
      this.ridge=this.pit=undefined;
      this.lostRidgeAt=0;
      this.nextSignatureAt=Math.max(this.nextSignatureAt,until+ticks(.32));
      c.cueSound?.('digger-crumble');
    }
    if(this.opening&&now===this.opening.at)c.cueSound?.('digger-open');
    if(this.opening&&now>=this.opening.until)this.opening=undefined;
    if(this.nextReply&&now>=this.nextReply){this.nextReply=0;this.scoutingUntil=now+ticks(7);this.begin(c,true);}
    if(this.retryAt&&now>=this.retryAt){this.retryAt=0;this.begin(c,this.following);}
  }
}
