import { clearCaliperFloor } from './anatomist-floor.ts';
import type { SignatureContext } from './boss-director.ts';
import { chalkFloor,chalkWalk,planChalkCourt,type ChalkCourt,type ChalkStroke } from './chalk-floor.ts';
import { distance } from './geometry.ts';
import { earthPosition } from './gravedigger-floor.ts';
import { HZ,type Vec } from './protocol.ts';
import { serviceBeamContact } from './service-director.ts';

type Life={id:number;at:number;until:number};
type Walk=Life&{kind:'district-chalk-walk';from:Vec;to:Vec};
type Court=Life&{kind:'district-chalk-court';center:Vec;edges:ChalkStroke[];gate:ChalkCourt['gate'];eraseAt:number;
  wallAt:number;cutAt:number;lastRulingUntil:number;radius:number;held:number;needed:number;appellant?:string};
type Ruling=Life&ChalkStroke&{kind:'district-chalk-ruling';court:number;beat:number;skipped:boolean};
type Opening=Life&Vec&{kind:'district-chalk-open';court:number;player:string;multiplier:number};
export type ChalkCue=Walk|Court|Ruling|Opening;
export type ChalkSound='chalk-draw'|'chalk-erase'|'chalk-ruling'|'chalk-appeal'|'chalk-open';
export const chalkRules={erase:.62,first:2.96,wallActive:.77,cutDelay:1.53,cutActive:.56,appeal:.8,
  replyDelay:1.72,crazedSpacing:.62,opening:3.16,multiplier:1.44,advancedMultiplier:1.56} as const;
const xy=({x,y}:Vec)=>({x,y});
const ticks=(s:number)=>Math.ceil(s*HZ);
const survivor=(p:SignatureContext['targets'][number])=>!p.id.startsWith('retinue:')&&!p.id.startsWith('decoy:')&&
  (!('connected'in p)||p.connected===true);

export class ChalkMagistrate {
  private court:Court|undefined;
  private walk:Walk|undefined;
  private opening:Opening|undefined;
  private rulings:Ruling[]=[];
  private hold=new Map<string,number>();
  private hits=new Set<string>();
  private turn=0;
  private marked:string|undefined;
  private firstAt=0;
  private retryAt=0;
  nextSignatureAt=0;
  releaseAt=0;

  reset(encounter:boolean){
    this.walk=this.court=this.opening=undefined;
    this.rulings=[];
    this.hold.clear();this.hits.clear();
    this.firstAt=this.retryAt=this.releaseAt=this.nextSignatureAt=0;
    if(encounter)this.turn=0;
  }
  busy(){return Boolean(this.court||this.walk||this.retryAt);}
  multiplier(now:number){return this.opening&&now<this.opening.until?this.opening.multiplier:1;}
  cues():ChalkCue[]{
    const cues:ChalkCue[]=[...this.rulings];
    if(this.walk)cues.push(this.walk);
    if(this.court)cues.push(this.court);
    if(this.opening)cues.push(this.opening);
    return structuredClone(cues);
  }
  private players(c:SignatureContext){return c.targets.filter(survivor);}
  cast(c:SignatureContext,target:Vec){
    if(this.busy())return;
    const players=this.players(c).sort((a,b)=>distance(target,a)-distance(target,b));
    const named=players[0];
    if(!named){this.nextSignatureAt=c.tick+ticks(.4);return;}
    ++this.turn;
    this.marked=named.id;
    this.firstAt=c.tick;
    this.begin(c,named);
  }
  private begin(c:SignatureContext,target:Vec){
    const to=chalkWalk(c,target,this.turn);
    if(!to){this.draw(c);return;}
    const from=xy(c.boss),speed=(c.brutal?169:145)*Math.min(c.movementSpeedScale??1,1.2);
    this.walk={kind:'district-chalk-walk',id:c.id(),from,to,at:c.tick,until:c.tick+ticks(distance(from,to)/speed)};
  }
  private draw(c:SignatureContext){
    const now=c.tick;
    const players=this.players(c).sort((a,b)=>Number(b.id===this.marked)-Number(a.id===this.marked));
    // A nearby court is announced only after its gate and appeal approach both fit.
    for(const target of players){
      const plan=planChalkCourt(c,target,this.turn);
      if(!plan)continue;
      const wallAt=now+ticks(chalkRules.first),cutAt=wallAt+ticks(chalkRules.cutDelay);
      const id=c.id(),ruling=(beam:ChalkStroke,beat:number,at:number,duration:number):Ruling=>
        ({...beam,kind:'district-chalk-ruling',id:c.id(),court:id,beat,at,until:at+ticks(duration),skipped:false});
      this.rulings=plan.edges.flatMap((edge,i)=>i===plan.gate.edge?[]:[ruling(edge,0,wallAt,chalkRules.wallActive)]);
      this.rulings.push(ruling(plan.cut,1,cutAt,chalkRules.cutActive));
      if(c.brutal)this.rulings.push(ruling(plan.cut,2,cutAt+ticks(chalkRules.replyDelay),chalkRules.cutActive));
      if(c.variant==='crazed')this.rulings.push(ruling(plan.reply,3,cutAt+ticks(chalkRules.replyDelay)+ticks(chalkRules.crazedSpacing),chalkRules.cutActive));
      const lastRulingUntil=Math.max(...this.rulings.map(row=>row.until));
      const until=Math.max(cutAt+ticks(chalkRules.opening),lastRulingUntil);
      this.court={kind:'district-chalk-court',id,center:plan.center,edges:plan.edges,gate:plan.gate,at:now,until,
        eraseAt:now+ticks(chalkRules.erase),wallAt,cutAt,lastRulingUntil,held:0,needed:ticks(chalkRules.appeal),radius:chalkFloor.appealRadius};
      this.nextSignatureAt=Math.max(now+ticks(9-c.phase*.36),until+ticks(.28));
      this.releaseAt=wallAt;
      c.cueSound?.('chalk-draw');
      return;
    }
    if(now<this.firstAt+ticks(10.5)&&players.length)this.retryAt=now+ticks(.39);
    else this.nextSignatureAt=now+ticks(.7);
  }

  private appeal(c:SignatureContext,court:Court){
    const live=new Set<string>();
    court.held=0;
    for(const p of this.players(c)){
      if(distance(p,court.center)>court.radius||c.tick<(p.dashUntil??0)||!c.interactors?.includes(p.id))continue;
      live.add(p.id);
      const progress=(this.hold.get(p.id)??0)+1;
      this.hold.set(p.id,progress);
      court.held=Math.max(court.held,progress);
      if(progress<court.needed)continue;
      court.appellant=p.id;
      this.rulings.find(row=>row.beat===1)!.skipped=true;
      this.hold.clear();
      c.cueSound?.('chalk-appeal');
      return;
    }
    for(const player of this.hold.keys())if(!live.has(player))this.hold.delete(player);
  }

  step(c:SignatureContext){
    if(c.paused)return;
    const now=c.tick;
    if(this.walk){
      const walk=this.walk;
      const next=earthPosition(walk.from,walk.to,Math.min(1,(now-walk.at)/(walk.until-walk.at)));
      if(clearCaliperFloor(c,c.boss,next,c.radius))Object.assign(c.boss,next);
      if(now>=walk.until){this.walk=undefined;this.draw(c);}
    }
    if(this.retryAt&&now>=this.retryAt){
      this.retryAt=0;
      const players=this.players(c);
      const target=players.find(p=>p.id===this.marked)??players[0];
      if(target)this.begin(c,target);
      else this.nextSignatureAt=now+ticks(.4);
    }
    const court=this.court;
    if(!court)return;
    if(now===court.eraseAt)c.cueSound?.('chalk-erase');
    if(now>=court.wallAt&&now<court.cutAt&&!court.appellant)this.appeal(c,court);
    if(now===court.cutAt&&court.appellant){
      this.opening={kind:'district-chalk-open',id:c.id(),...xy(c.boss),court:court.id,player:court.appellant,
        at:now,until:now+ticks(chalkRules.opening),multiplier:c.brutal?chalkRules.advancedMultiplier:chalkRules.multiplier};
      c.cueSound?.('chalk-open');
    }
    for(const ruling of this.rulings){
      if(ruling.skipped||now<ruling.at||now>=ruling.until)continue;
      if(now===ruling.at&&(ruling.beat>0||ruling===this.rulings[0]))c.cueSound?.('chalk-ruling');
      for(const p of c.targets){
        const key=ruling.beat+':'+p.id;
        if(this.hits.has(key)||!serviceBeamContact({x:p.oldX,y:p.oldY},p,ruling))continue;
        this.hits.add(key);
        c.damage(p.id,(c.brutal?18:16)*c.damageScale,'direct');
      }
    }
    this.rulings=this.rulings.filter(row=>now<row.until);
    if(this.opening&&now>=this.opening.until)this.opening=undefined;
    if(now>=court.until){this.court=undefined;this.hits.clear();this.hold.clear();}
  }
}
