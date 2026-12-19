import type { SignatureContext } from './boss-director.ts';
import type { DistrictArea } from './district-director.ts';
import { distance, segmentCircleXY } from './geometry.ts';
import { ledgerCircles, ledgerRow, ledgerWalk } from './ledger-floor.ts';
import { HZ, type Vec } from './protocol.ts';

type Life = {id:number; at:number; until:number};
type Walk = Life & {kind:'district-ledger-walk'; from:Vec; to:Vec};
type Opening = Life & {kind:'district-ledger-open'; owner:string; seal:number; multiplier:number; gold:boolean};
export type LedgerPrint = Life & Vec & {
  kind:'district-ledger-print'; radius:number; warned:number; style:'seal'|'gold'|'line'|'copy';
  order:number; owner?:string; damage:number;
};
export type LedgerCue = Walk | Opening | LedgerPrint;
export type LedgerSound = 'ledger-paper'|'ledger-wax'|'ledger-shield'|'ledger-return'|'ledger-row'|'ledger-press';
export const ledgerRules = {
  warning:1.4, slow:4, stampLead:1.45, returnLead:1.65, opening:4.5,
  shield:1.45, gold:1.75, returnDamage:145, rowLead:1.36, spacing:.28,
} as const;
type Target=SignatureContext['targets'][number];
const player=(p:Target)=>!p.id.startsWith('retinue:')&&!p.id.startsWith('decoy:')&&
  (!('connected' in p)||p.connected===true);
const xy=({x,y}:Vec)=>({x,y});
const ticks=(s:number)=>Math.ceil(s*HZ);
function area(c:SignatureContext,style:'seal'|'cleanse',at:number,until:number,p:Vec,index:number,radius=0,targetId=''):DistrictArea {
  return {kind:'district-area',id:c.id(),style,at,until,...xy(p),index,targetId,radius,disabled:false,
    damage:0,width:0,height:0,progress:0,slow:style==='seal'?.2:0};
}

// The outer edge of a disc is decoration for entry. Both previous and current
// positions matter on the activation tick, since movement runs before the director.
const entered=(p:Target,pad:DistrictArea)=>distance(p,pad)<=pad.radius-9||
  Math.hypot(p.oldX-pad.x,p.oldY-pad.y)<=pad.radius-9||
  (Math.hypot(p.x-p.oldX,p.y-p.oldY)<36&&segmentCircleXY(p.oldX,p.oldY,p.x,p.y,pad.x,pad.y,pad.radius-9)!==null);

export class LedgerLeech {
  private seals:DistrictArea[]=[];
  private pads:DistrictArea[]=[];
  private prints:LedgerPrint[]=[];
  private openings:Opening[]=[];
  private walk:Walk|undefined;
  private cursor=0;
  private turn=0;
  private phase=0;
  private repeat:{mark:Vec&{radius:number};owner:string;warn:number;order:number}|undefined;
  private rowAt=0;
  private copyAt=0;
  nextSignatureAt=0;
  releaseAt=0;

  reset(encounter:boolean){
    this.walk=this.repeat=undefined;
    this.seals=[];this.pads=[];this.prints=[];
    this.rowAt=this.copyAt=this.nextSignatureAt=this.releaseAt=0;
    if(encounter){this.cursor=this.turn=0;this.openings=[];}
  }
  cues():(DistrictArea|LedgerCue)[]{
    const result:(DistrictArea|LedgerCue)[]=[...this.pads,...this.seals,...this.prints,...this.openings].map(row=>({...row}));
    if(this.walk)result.push({...this.walk,from:xy(this.walk.from),to:xy(this.walk.to)});
    return result;
  }
  busy(){return !!(this.rowAt||this.copyAt||this.repeat||this.prints.length||this.walk);}
  multiplier(now:number){
    let value=1;
    for(const o of this.openings)if(now>=o.at&&now<o.until)value=Math.max(value,o.multiplier);
    return value;
  }
  private move(c:SignatureContext,toward:Vec,turn:number){
    const to=ledgerWalk(c,toward,turn);
    if(!to)return;
    const speed=(c.brutal?196:166)*Math.min(1.16,c.movementSpeedScale??1);
    this.walk={kind:'district-ledger-walk',id:c.id(),from:xy(c.boss),to,at:c.tick,until:c.tick+ticks(distance(c.boss,to)/speed)};
  }
  cast(c:SignatureContext){
    if(this.busy()||c.paused)return;
    const now=c.tick,players=c.targets.filter(player);
    this.nextSignatureAt=now+ticks(.5);
    if(!players.length)return;
    // Rotate participants in roster order. An obstructed or unsafe seat must not
    // consume the other person's turn or generate a seal without a reachable pad.
    const start=this.cursor%players.length;
    const roster=[...players.slice(start),...players.slice(0,start)];
    this.turn++;
    const chosen=roster.slice(0,2);
    if(this.turn%2===0)chosen.reverse();
    let plan=ledgerCircles(c,chosen,c.boss,this.turn);
    if(!plan){
      for(const candidate of roster){
        plan=ledgerCircles(c,[candidate],c.boss,this.turn);
        if(plan){chosen.splice(0,chosen.length,candidate);break;}
      }
    }
    if(!plan){this.turn--;return;}
    this.phase=c.phase;
    this.cursor=(start+chosen.length)%players.length;
    const at=now+ticks(ledgerRules.warning),until=at+ticks(ledgerRules.slow);
    this.pads=plan.map((p,i)=>area(c,'cleanse',at,until,p,i,p.radius));
    this.seals=chosen.map((p,i)=>area(c,'seal',at,until,p,i,0,p.id));
    this.releaseAt=at;
    c.cueSound?.('ledger-paper');
    this.move(c,chosen[0],this.turn);
    this.rowAt=until;
    this.nextSignatureAt=now+ticks(9-.36*c.phase);
  }

  private print(c:SignatureContext,mark:Vec&{radius:number},style:LedgerPrint['style'],owner:string,at:number,order:number){
    const print:LedgerPrint={kind:'district-ledger-print',id:c.id(),...xy(mark),radius:mark.radius,style,
      ...(style==='seal'?{owner}:{}),
      warned:c.tick,at,until:at+ticks(.23),order,damage:(style==='line'||style==='copy'?14:19)+(c.brutal?3:0)};
    this.prints.push(print);
    return print;
  }
  private cleanse(c:SignatureContext,seal:DistrictArea,pad:DistrictArea){
    const now=c.tick,gold=pad.index===1,owner=seal.targetId;
    seal.disabled=true;
    this.prints=this.prints.filter(p=>p.style!=='seal'||p.owner!==owner||p.at<now);
    this.openings.push({kind:'district-ledger-open',id:c.id(),owner,seal:seal.id,gold,
      multiplier:gold?ledgerRules.gold:ledgerRules.shield,at:now,until:now+ticks(ledgerRules.opening)});
    if(!gold){c.cueSound?.('ledger-shield');return;}
    // Co-signers share one live impression. Its deadline is fixed by the
    // first arrival, so a late teammate cannot reset a visible countdown.
    if(!this.prints.some(p=>p.style==='gold'&&p.at>=now))
      this.print(c,pad,'gold',owner,now+ticks(ledgerRules.returnLead),0);
    c.hurtBoss?.(ledgerRules.returnDamage,owner);
    c.cueSound?.('ledger-return');
  }
  private write(c:SignatureContext,copy:boolean){
    const players=c.targets.filter(player);
    if(!players.length)return;
    const start=(this.cursor+(copy?1:0))%players.length;
    for(const p of [...players.slice(start),...players.slice(0,start)]){
      const angle=Math.atan2(c.boss.y-p.y,c.boss.x-p.x)+(copy?Math.PI/2:0);
      const marks=ledgerRow(c,p,angle,copy?3:this.phase?5:3);
      if(!marks.length)continue;
      // Read along the page, back from its edge, then fold in from both ends.
      const order=(copy?[0,2,1]:[[0,1,2],[4,3,2,1,0],[0,4,1,3,2],[2,1,3,0,4]][Math.min(3,this.phase)])
        .filter(i=>i<marks.length);
      const first=c.tick+ticks(ledgerRules.rowLead),spacing=ticks(ledgerRules.spacing);
      order.forEach((index,i)=>this.print(c,marks[index],copy?'copy':'line',p.id,first+i*spacing,i+1));
      const last=first+(order.length-1)*spacing;
      if(!copy&&c.brutal){
        if(c.variant==='crazed')this.copyAt=last+ticks(.26);
        else this.repeat={mark:marks[order[0]],owner:p.id,warn:first+ticks(.3),order:order.length+1};
      }
      this.move(c,p,this.turn+(copy?2:1));
      c.cueSound?.('ledger-row');
      return;
    }
    // If everyone is crossing a pit, keep this page queued until there is
    // a legal place for the first impression and give it a fresh warning.
    if(copy)this.copyAt=c.tick+ticks(.4);
    else this.rowAt=c.tick+ticks(.4);
  }

  step(c:SignatureContext){
    if(c.paused)return;
    const now=c.tick;
    if(this.walk){
      const {from,to,at,until}=this.walk,t=Math.min(1,(now-at)/(until-at));
      c.boss.x=from.x+(to.x-from.x)*t;c.boss.y=from.y+(to.y-from.y)*t;
      if(now>=until)this.walk=undefined;
    }
    this.openings=this.openings.filter(o=>o.until>now);
    this.prints=this.prints.filter(p=>p.until>now);
    this.seals=this.seals.filter(seal=>{
      const actor=c.targets.find(p=>p.id===seal.targetId&&player(p));
      if(now>=seal.until||!actor||seal.disabled)return false;
      Object.assign(seal,xy(actor));
      if(now<seal.at)return true;
      const pad=this.pads.find(disc=>entered(actor,disc));
      if(pad){this.cleanse(c,seal,pad);return false;}
      if(now===seal.at){
        const mark=ledgerRow(c,actor,0,1)[0];
        if(mark)this.print(c,mark,'seal',actor.id,now+ticks(ledgerRules.stampLead),0);
      }
      return true;
    });
    if(!this.seals.length)this.pads=[];
    if(this.seals.some(s=>now===s.at))c.cueSound?.('ledger-wax');
    if(this.rowAt&&now>=this.rowAt){this.rowAt=0;this.write(c,false);}
    if(this.copyAt&&now>=this.copyAt){this.copyAt=0;this.write(c,true);}
    if(this.repeat&&now>=this.repeat.warn){
      const {mark,owner,order}=this.repeat;
      this.repeat=undefined;
      this.print(c,mark,'copy',owner,now+ticks(ledgerRules.rowLead),order);
      c.cueSound?.('ledger-row');
    }
    let release=Infinity,pressed=false;
    const struck=new Set<string>();
    for(const mark of this.prints){
      if(now<mark.at)release=Math.min(release,mark.at);
      if(now!==mark.at)continue;
      pressed=true;
      for(const p of c.targets){
        if(!struck.has(p.id)&&segmentCircleXY(p.oldX,p.oldY,p.x,p.y,mark.x,mark.y,mark.radius+9)!==null){
          struck.add(p.id);
          c.damage(p.id,mark.damage*c.damageScale,'direct');
        }
      }
    }
    if(pressed)c.cueSound?.('ledger-press');
    if(Number.isFinite(release))this.releaseAt=release;
    if(this.busy())this.nextSignatureAt=Math.max(this.nextSignatureAt,now+ticks(.42));
  }
}
