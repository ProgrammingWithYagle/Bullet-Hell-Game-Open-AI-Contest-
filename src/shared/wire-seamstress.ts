import type { SignatureContext } from './boss-director.ts';
import type { DistrictProp } from './district-director.ts';
import { clearSeamFloor,seamContact,seamFloor,seamLayout,seamWalk,type SeamGate } from './seam-floor.ts';
import { distance,segmentCircle } from './geometry.ts';
import { HZ,type Vec } from './protocol.ts';

type Life={id:number;at:number;until:number};
type Walk=Life&{kind:'district-seam-walk';from:Vec;to:Vec;reply:boolean};
type Thread=Life&{kind:'district-seam-wire';from:Vec;to:Vec;width:number;score:number;anchors:number[];cut:boolean};
type Score=Life&Vec&{kind:'district-seam-score';bornAt:number;gate:SeamGate;reply:boolean};
type Needle=Life&{kind:'district-seam-needle';from:Vec;to:Vec;width:number;anchor:number;score:number;cut:boolean};
type Opening=Life&Vec&{kind:'district-seam-open';score:number;anchor:number;multiplier:number};
export type SeamCue=Walk|Thread|Score|Needle|Opening;
export type SeamSound='seamstress-cast'|'seamstress-drawn'|'seamstress-needle'|'seamstress-cut'|'seamstress-open';
export const seamRules={
  warning:1.8,replyWarning:1.6,live:2.3,health:80,advancedHealth:99,rest:2.7,multiplier:1.36,advancedMultiplier:1.48,
  damage:15,advancedDamage:18,needleDamage:12,needleDelay:.44,needleSpeed:570,minimumCycle:6.9,
} as const;
const ticks=(s:number)=>Math.ceil(HZ*s);
const point=({x,y}:Vec)=>({x,y});
const human=(p:SignatureContext['targets'][number])=>!p.id.startsWith('retinue:')&&!p.id.startsWith('decoy:')&&
  (!('connected' in p)||p.connected===true);

export function seamNeedlePosition(needle:Needle,tick:number) {
  const progress=Math.max(0,Math.min(1,(tick-needle.at)/(needle.until-needle.at)));
  return {x:needle.from.x+(needle.to.x-needle.from.x)*progress,y:needle.from.y+(needle.to.y-needle.from.y)*progress};
}

export class WireSeamstress {
  private walk:Walk|undefined;
  private score:Score|undefined;
  private needle:Needle|undefined;
  private opening:Opening|undefined;
  private props:DistrictProp[]=[];
  private threads:Thread[]=[];
  private contacts=new Set<string>();
  private needleContacts=new Set<string>();
  private pendingCut=false;
  private cutAnchor=0;
  private upcoming=0;
  private count=0;
  private originalPhase=0;
  private selection:string|undefined;
  private advanced=false;
  nextSignatureAt=0;
  releaseAt=0;

  reset(encounter:boolean) {
    this.walk=this.score=this.needle=this.opening=undefined;
    this.props=[];
    this.threads=[];
    this.contacts.clear();
    this.needleContacts.clear();
    this.pendingCut=false;
    this.cutAnchor=this.upcoming=this.nextSignatureAt=this.releaseAt=0;
    this.selection=undefined;
    if(encounter)this.count=0;
  }
  busy(){return Boolean(this.walk||this.score||this.opening||this.upcoming);}
  multiplier(now:number){return this.opening&&now<this.opening.until?this.opening.multiplier:1;}
  cues():(SeamCue|DistrictProp)[]{
    const rows:(SeamCue|DistrictProp)[]=[...this.props,...this.threads];
    if(this.walk)rows.push(this.walk);
    if(this.score)rows.push(this.score);
    if(this.needle)rows.push(this.needle);
    if(this.opening)rows.push(this.opening);
    return structuredClone(rows);
  }
  weakPoints(){return this.props.filter(p=>p.health>0);}
  hit(id:number,amount:number,now:number){
    const p=this.props.find(prop=>prop.id===id);
    if(!p||p.health<=0||now>=p.until)return 0;
    const actual=Math.min(p.health,Math.max(0,amount));
    p.health-=actual;
    if(p.health===0){
      this.pendingCut=true;
      this.cutAnchor ||= id;
      for(const thread of this.threads)if(thread.anchors.includes(id))thread.cut=true;
      if(this.needle?.anchor===id&&now<this.needle.at)this.needle.cut=true;
    }
    return actual;
  }
  private addressee(c:SignatureContext){
    const people=c.targets.filter(human);
    return people.find(p=>p.id===this.selection)??people[(this.count-1)%people.length];
  }

  cast(c:SignatureContext,selected:Vec){
    if(this.busy())return;
    this.selection='id' in selected&&typeof selected.id==='string'?selected.id:undefined;
    this.count++;
    this.originalPhase=c.phase;
    this.advanced=c.brutal;
    this.nextSignatureAt=c.tick+ticks(seamRules.minimumCycle);
    this.begin(c,false);
  }

  private begin(c:SignatureContext,reply:boolean){
    const target=this.addressee(c);
    if(!target)return;
    const dest=seamWalk(c,target,this.count+(reply?1:0));
    if(!dest){this.stitch(c,target,reply);return;}
    const from=point(c.boss),speed=(this.advanced?136:115)*Math.min(1.17,c.movementSpeedScale??1);
    this.walk={kind:'district-seam-walk',id:c.id(),from,to:dest,at:c.tick,until:c.tick+ticks(distance(from,dest)/speed),reply};
  }

  private stitch(c:SignatureContext,target:Vec,reply:boolean){
    const plan=seamLayout(c,target,this.count,reply);
    if(!plan){this.nextSignatureAt=c.tick+ticks(2.2);return;}
    const now=c.tick,at=now+ticks(reply?seamRules.replyWarning:seamRules.warning),until=at+ticks(seamRules.live),id=c.id();
    const health=this.advanced?seamRules.advancedHealth:seamRules.health;
    this.props=plan.anchors.map((p,index)=>({kind:'district-prop',role:'anchor',id:c.id(),...p,oldX:p.x,oldY:p.y,
      angle:0,speed:0,index,radius:seamFloor.anchorRadius,width:0,height:0,health,maxHealth:health,at:now,until}));
    this.threads=plan.threads.map(thread=>({kind:'district-seam-wire',id:c.id(),from:thread.from,to:thread.to,
      width:seamFloor.wireWidth,at,until,score:id,anchors:thread.supports.map(index=>this.props[index].id),cut:false}));
    this.score={kind:'district-seam-score',id,...point(c.boss),bornAt:now,at,until,gate:plan.gate,reply};
    const {from,to,width,support}=plan.needle, needleAt=at+ticks(seamRules.needleDelay);
    this.needle={kind:'district-seam-needle',id:c.id(),from,to,width,at:needleAt,
      until:needleAt+ticks(distance(from,to)/seamRules.needleSpeed),anchor:this.props[support].id,score:id,cut:false};
    this.contacts.clear();
    this.needleContacts.clear();
    this.cutAnchor=0;
    this.releaseAt=at;
    this.nextSignatureAt=Math.max(this.nextSignatureAt,until+ticks(.38));
    c.cueSound?.('seamstress-cast');
  }

  step(c:SignatureContext){
    if(c.paused)return;
    const now=c.tick,walk=this.walk,score=this.score;
    if(this.pendingCut){c.cueSound?.('seamstress-cut');this.pendingCut=false;}
    if(this.opening&&now>=this.opening.until)this.opening=undefined;
    if(walk){
      const ratio=Math.min(1,(now-walk.at+1)/(walk.until-walk.at));
      const next={x:walk.from.x+(walk.to.x-walk.from.x)*ratio,y:walk.from.y+(walk.to.y-walk.from.y)*ratio};
      const safe=clearSeamFloor(c,c.boss,next,c.radius);
      if(safe)Object.assign(c.boss,next);
      if(safe&&now+1<walk.until)return;
      this.walk=undefined;
      const target=this.addressee(c);
      if(target)this.stitch(c,target,walk.reply);
      return;
    }
    if(score&&now>=score.until){
      this.score=undefined;
      this.needle=undefined;
      this.props=[];
      this.threads=[];
      if(this.cutAnchor) {
        const until=now+ticks(seamRules.rest);
        this.opening={kind:'district-seam-open',id:c.id(),...point(c.boss),at:now,until,
          score:score.id,anchor:this.cutAnchor,multiplier:this.advanced?seamRules.advancedMultiplier:seamRules.multiplier};
        this.nextSignatureAt=Math.max(this.nextSignatureAt,until+ticks(.41));
        c.cueSound?.('seamstress-open');
      } else if(!score.reply&&(c.variant==='crazed'&&this.originalPhase>=1||c.brutal&&this.originalPhase>=3)) this.upcoming=now+ticks(.52);
    }else if(score&&now>=score.at){
      if(now===score.at)c.cueSound?.('seamstress-drawn');
      for(const p of c.targets){
        if(this.contacts.has(p.id))continue;
        if(this.threads.some(thread=>!thread.cut&&clearSeamFloor(c,thread.from,thread.to,thread.width/2)&&
          seamContact({x:p.oldX,y:p.oldY},p,thread))){
          this.contacts.add(p.id);
          c.damage(p.id,(this.advanced?seamRules.advancedDamage:seamRules.damage)*c.damageScale,'direct');
        }
      }
      this.stepNeedle(c);
    }
    if(this.upcoming&&now>=this.upcoming){this.upcoming=0;this.begin(c,true);}
  }

  private stepNeedle(c:SignatureContext) {
    const needle=this.needle, now=c.tick;
    if(!needle||needle.cut||now<needle.at||now>=needle.until)return;
    if(now===needle.at)c.cueSound?.('seamstress-needle');
    const from=seamNeedlePosition(needle,now),to=seamNeedlePosition(needle,now+1),r=needle.width/2;
    if(!clearSeamFloor(c,from,to,r))return;
    for(const p of c.targets){
      const start={x:p.oldX-from.x,y:p.oldY-from.y},end={x:p.x-to.x,y:p.y-to.y};
      if(this.needleContacts.has(p.id)||segmentCircle(start,end,{x:0,y:0},r+9)===null)continue;
      this.needleContacts.add(p.id);
      c.damage(p.id,seamRules.needleDamage*c.damageScale,'direct');
    }
  }
}
