import { clearCaliperFloor } from './anatomist-floor.ts';
import type { SignatureContext } from './boss-director.ts';
import { distance } from './geometry.ts';
import { earthPosition } from './gravedigger-floor.ts';
import { crossedString,harpFloor,harpWalk,planHarp,type HarpLine,type HarpPlan } from './harp-floor.ts';
import { HZ,type Vec } from './protocol.ts';
import { serviceBeamContact } from './service-director.ts';

type Life={id:number;at:number;until:number};
type Walk=Life&{kind:'district-harp-walk';from:Vec;to:Vec};
type Score=Life&HarpPlan&{kind:'district-harp-score';firstAt:number;spacing:number;length:number;restAt:number;restEnds:number;
  radius:number;crossings:{player:string;notes:number}[];held:number;needed:number;mutedBy?:string};
type Note=Life&HarpLine&{kind:'district-harp-note';score:number;string:number;beat:number;skipped:boolean};
type Opening=Life&Vec&{kind:'district-harp-open';score:number;player:string;multiplier:number};
export type HarpCue=Walk|Score|Note|Opening;
export type HarpSound='harp-score'|'harp-low'|'harp-middle'|'harp-high'|'harp-muted'|'harp-open';
export const harpRules={warning:1.96,noteSpacing:1.12,noteLength:.43,advancedLength:.53,restWindow:1.78,hold:.53,
  answer:2.25,crazedBeat:.64,opening:3.12,multiplier:1.48,advancedMultiplier:1.59} as const;
const xy=({x,y}:Vec)=>({x,y});
const ticks=(s:number)=>Math.ceil(s*HZ);
const sounds=['harp-low','harp-middle','harp-high'] as const;
const person=(p:SignatureContext['targets'][number])=>!p.id.startsWith('retinue:')&&!p.id.startsWith('decoy:')&&
  (!('connected'in p)||p.connected===true);

export class WireHarpist {
  private walk:Walk|undefined;
  private score:Score|undefined;
  private opening:Opening|undefined;
  private notes:Note[]=[];
  private holds=new Map<string,number>();
  private hits=new Set<string>();
  private cycle=0;
  private preferred:string|undefined;
  private attemptUntil=0;
  private retryAt=0;
  nextSignatureAt=0;
  releaseAt=0;

  reset(encounter:boolean){
    this.walk=this.score=this.opening=undefined;
    this.notes=[];
    this.holds.clear();this.hits.clear();
    this.attemptUntil=this.retryAt=this.nextSignatureAt=this.releaseAt=0;
    if(encounter)this.cycle=0;
  }
  busy(){return Boolean(this.walk||this.score||this.retryAt);}
  multiplier(now:number){return this.opening&&now<this.opening.until?this.opening.multiplier:1;}
  cues():HarpCue[]{
    const rows:HarpCue[]=[...this.notes];
    if(this.walk)rows.push(this.walk);
    if(this.score)rows.push(this.score);
    if(this.opening)rows.push(this.opening);
    return structuredClone(rows);
  }
  private players(c:SignatureContext){return c.targets.filter(person);}

  cast(c:SignatureContext,target:Vec){
    if(this.busy())return;
    const players=this.players(c).sort((a,b)=>distance(a,target)-distance(b,target));
    const first=players[0];
    if(!first){this.nextSignatureAt=c.tick+ticks(.5);return;}
    this.preferred=first.id;
    this.attemptUntil=c.tick+ticks(10);
    this.cycle++;
    this.begin(c,first);
  }
  private begin(c:SignatureContext,target:Vec){
    const to=harpWalk(c,target,this.cycle);
    if(!to){this.tune(c);return;}
    const from=xy(c.boss),speed=(c.brutal?168:143)*Math.min(1.18,c.movementSpeedScale??1);
    this.walk={kind:'district-harp-walk',id:c.id(),from,to,at:c.tick,until:c.tick+ticks(distance(from,to)/speed)};
  }
  private tune(c:SignatureContext){
    const players=this.players(c).sort((a,b)=>Number(b.id===this.preferred)-Number(a.id===this.preferred));
    const now=c.tick;
    for(const player of players){
      const plan=planHarp(c,player,this.cycle);
      if(!plan)continue;
      const id=c.id(),firstAt=now+ticks(harpRules.warning),spacing=ticks(harpRules.noteSpacing);
      const length=ticks(c.brutal?harpRules.advancedLength:harpRules.noteLength);
      const restAt=firstAt+2*spacing+length,restEnds=restAt+ticks(harpRules.restWindow);
      const note=(index:number,beat:number,at:number):Note=>({kind:'district-harp-note',id:c.id(),score:id,
        ...plan.strings[index],string:index,beat,at,until:at+length,skipped:false});
      this.notes=plan.strings.map((_,index)=>note(index,index,firstAt+spacing*index));
      if(c.brutal)this.notes.push(note(1,3,restAt+ticks(harpRules.answer)));
      if(c.variant==='crazed')this.notes.push(note(0,4,restAt+ticks(harpRules.answer)+ticks(harpRules.crazedBeat)));
      const until=Math.max(restEnds+ticks(harpRules.opening),...this.notes.map(row=>row.until));
      this.score={...plan,kind:'district-harp-score',id,at:now,until,firstAt,spacing,length,restAt,restEnds,radius:harpFloor.restRadius,
        crossings:[],held:0,needed:ticks(harpRules.hold)};
      this.nextSignatureAt=Math.max(now+ticks(9-c.phase*.3),until+ticks(.23));
      this.releaseAt=firstAt;
      c.cueSound?.('harp-score');
      return;
    }
    if(players.length&&now<this.attemptUntil)this.retryAt=now+ticks(.34);
    else this.nextSignatureAt=now+ticks(.65);
  }

  private cross(c:SignatureContext,score:Score){
    for(const p of this.players(c)){
      if(c.tick<(p.dashUntil??0))continue;
      const previous=score.crossings.find(row=>row.player===p.id),index=previous?.notes??0;
      const start=score.firstAt+index*score.spacing+score.length;
      const end=index===2?score.restEnds:score.firstAt+(index+1)*score.spacing;
      if(index>=3||c.tick<start||c.tick>=end||!crossedString({x:p.oldX,y:p.oldY},p,score.steps,index))continue;
      if(previous)previous.notes++;
      else score.crossings.push({player:p.id,notes:1});
    }
  }

  private damp(c:SignatureContext,score:Score){
    const active=new Set<string>();
    score.held=0;
    for(const p of this.players(c)){
      if(distance(p,score.rest)>score.radius||c.tick<(p.dashUntil??0)||!c.interactors?.includes(p.id)||
        !score.crossings.some(row=>row.player===p.id&&row.notes===3))continue;
      active.add(p.id);
      const next=(this.holds.get(p.id)??0)+1;
      this.holds.set(p.id,next);
      score.held=Math.max(score.held,next);
      if(next<score.needed)continue;
      score.mutedBy=p.id;
      const echo=this.notes.find(row=>row.beat===3);
      if(echo)echo.skipped=true;
      this.holds.clear();
      c.cueSound?.('harp-muted');
      return;
    }
    for(const id of this.holds.keys())if(!active.has(id))this.holds.delete(id);
  }

  step(c:SignatureContext){
    if(c.paused)return;
    const now=c.tick;
    if(this.walk){
      const {from,to,at,until}=this.walk;
      const next=earthPosition(from,to,Math.min(1,(now-at)/(until-at)));
      if(clearCaliperFloor(c,c.boss,next,c.radius))Object.assign(c.boss,next);
      if(now>=until){this.walk=undefined;this.tune(c);}
    }
    if(this.retryAt&&now>=this.retryAt){
      this.retryAt=0;
      const players=this.players(c),target=players.find(p=>p.id===this.preferred)??players[0];
      if(target)this.begin(c,target);
      else this.nextSignatureAt=now+ticks(.5);
    }
    const score=this.score;
    if(!score)return;
    if(now<score.restEnds)this.cross(c,score);
    if(now>=score.restAt&&now<score.restEnds&&!score.mutedBy)this.damp(c,score);
    if(now===score.restEnds&&score.mutedBy){
      this.opening={kind:'district-harp-open',id:c.id(),...xy(c.boss),at:now,until:now+ticks(harpRules.opening),
        score:score.id,player:score.mutedBy,multiplier:c.brutal?harpRules.advancedMultiplier:harpRules.multiplier};
      c.cueSound?.('harp-open');
    }
    for(const note of this.notes){
      if(note.skipped||now<note.at||now>=note.until)continue;
      if(now===note.at)c.cueSound?.(sounds[note.string]);
      for(const p of c.targets){
        const key=note.id+':'+p.id;
        if(this.hits.has(key)||!serviceBeamContact({x:p.oldX,y:p.oldY},p,note))continue;
        this.hits.add(key);
        c.damage(p.id,(c.brutal?18:16)*c.damageScale,'direct');
      }
    }
    this.notes=this.notes.filter(row=>now<row.until);
    if(this.opening&&now>=this.opening.until)this.opening=undefined;
    if(now>=score.until){this.score=undefined;this.holds.clear();this.hits.clear();}
  }
}
