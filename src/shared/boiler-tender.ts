import type { SignatureContext } from './boss-director.ts';
import { boilerFloor,boilerWalk,pressurePlan,type PressurePlan,type SteamRay } from './boiler-floor.ts';
import { clearCaliperFloor } from './anatomist-floor.ts';
import { earthPosition } from './gravedigger-floor.ts';
import { distance } from './geometry.ts';
import { HZ,type Vec } from './protocol.ts';

type Life={id:number;at:number;until:number};
type Walk=Life&{kind:'district-boiler-walk';from:Vec;to:Vec;reply:boolean};
type Charge=Life&Vec&{kind:'district-boiler-charge';dry:PressurePlan['dry'];firstAt:number;reply:boolean;valve?:number;operator?:string};
type Valve=Life&Vec&{kind:'district-boiler-valve';radius:number;charge:number;heading:number;needed:number;held:number;vented:boolean};
type Steam=Life&Vec&{kind:'district-boiler-steam';charge:number;valve:number;rays:SteamRay[];beat:number;speed:number;vented:boolean};
type Opening=Life&Vec&{kind:'district-boiler-open';charge:number;valve:number;player:string;multiplier:number};
export type BoilerCue=Walk|Charge|Valve|Steam|Opening;
export type BoilerSound='boiler-charge'|'boiler-vent'|'boiler-steam'|'boiler-open';
export const boilerRules={warning:1.63,replyWarning:1.46,charge:2.22,echo:1.02,hold:1.2,
  speed:238,advancedSpeed:266,damage:14,advancedDamage:15,opening:3.12,multiplier:1.45,advancedMultiplier:1.57} as const;
const ticks=(s:number)=>Math.ceil(s*HZ);
const xy=({x,y}:Vec)=>({x,y});
const alive=(p:SignatureContext['targets'][number])=>!p.id.startsWith('retinue:')&&!p.id.startsWith('decoy:')&&
  (!('connected' in p)||p.connected===true);

export class BoilerTender {
  private walk:Walk|undefined;
  private charge:Charge|undefined;
  private opening:Opening|undefined;
  private valves:Valve[]=[];
  private streams:Steam[]=[];
  private holds=new Map<string,{valve:number;ticks:number}>();
  private selected:string|undefined;
  private cycles=0;
  private phase=0;
  private advanced=false;
  private scoutUntil=0;
  private retryAt=0;
  private replyAt=0;
  private following=false;
  nextSignatureAt=0;
  releaseAt=0;

  reset(encounter:boolean){
    this.walk=this.charge=this.opening=undefined;
    this.valves=[];this.streams=[];this.holds.clear();
    this.selected=undefined;
    this.scoutUntil=this.retryAt=this.replyAt=this.nextSignatureAt=this.releaseAt=0;
    if(encounter)this.cycles=0;
  }
  busy(){return Boolean(this.walk||this.charge||this.opening||this.retryAt||this.replyAt);}
  multiplier(now:number){return this.opening&&now<this.opening.until?this.opening.multiplier:1;}
  cues():BoilerCue[]{
    const rows:BoilerCue[]=[...this.valves,...this.streams];
    if(this.walk)rows.push(this.walk);
    if(this.charge)rows.push(this.charge);
    if(this.opening)rows.push(this.opening);
    return structuredClone(rows);
  }
  cast(c:SignatureContext,target:Vec){
    if(this.busy())return;
    this.cycles++;
    this.selected='id' in target&&typeof target.id==='string'?target.id:undefined;
    this.phase=c.phase;
    this.advanced=c.brutal;
    this.scoutUntil=c.tick+ticks(12.4);
    this.nextSignatureAt=c.tick+ticks(8.1);
    this.begin(c,false);
  }
  private target(c:SignatureContext){
    const players=c.targets.filter(alive);
    return players.find(p=>p.id===this.selected)??players[(this.cycles-1)%players.length];
  }
  private begin(c:SignatureContext,reply:boolean){
    const target=this.target(c);
    if(!target)return;
    this.following=reply;
    const to=boilerWalk(c,target,this.cycles+Number(reply));
    if(!to){this.pressurize(c,target,reply);return;}
    const from=xy(c.boss),speed=(this.advanced?151:128)*Math.min(1.17,c.movementSpeedScale??1);
    this.walk={kind:'district-boiler-walk',id:c.id(),from,to,at:c.tick,until:c.tick+ticks(distance(from,to)/speed),reply};
  }
  private pressurize(c:SignatureContext,target:Vec,reply:boolean){
    const plan=pressurePlan(c,target,this.cycles+Number(reply));
    if(!plan){
      if(c.tick<this.scoutUntil)this.retryAt=c.tick+ticks(.21);
      else this.nextSignatureAt=c.tick+ticks(1.07);
      return;
    }
    const {outlets,hub,dry}=plan;
    const now=c.tick,firstAt=now+ticks(reply?boilerRules.replyWarning:boilerRules.warning)+ticks(boilerRules.charge);
    const id=c.id(),speed=this.advanced?boilerRules.advancedSpeed:boilerRules.speed;
    this.valves=outlets.map(({valve,heading})=>({kind:'district-boiler-valve',id:c.id(),...valve,at:now,until:firstAt,
      radius:boilerFloor.valveRadius,charge:id,heading,needed:ticks(boilerRules.hold),held:0,vented:false}));
    this.streams=outlets.flatMap(({source,beats},index)=>beats.map((rays,beat)=>{
      const at=firstAt+beat*ticks(boilerRules.echo);
      return {kind:'district-boiler-steam',id:c.id(),...source,at,until:at+ticks(Math.max(...rays.map(ray=>ray.range))/speed)+1,
        charge:id,valve:this.valves[index].id,rays,beat,speed,vented:false};
    }));
    const until=Math.max(...this.streams.map(stream=>stream.until))+1;
    this.charge={kind:'district-boiler-charge',id,...hub,dry,at:now,until,firstAt,reply};
    this.releaseAt=firstAt;
    this.nextSignatureAt=Math.max(this.nextSignatureAt,until+ticks(.38));
    c.cueSound?.('boiler-charge');
  }
  private turn(c:SignatureContext,charge:Charge){
    const active=new Set<string>();
    for(const valve of this.valves)valve.held=0;
    for(const p of c.targets){
      if(!alive(p)||c.tick<(p.dashUntil??0)||!(c.interactors??[]).includes(p.id))continue;
      const valve=this.valves.find(row=>distance(p,row)<=boilerFloor.interactRange);
      if(!valve)continue;
      active.add(p.id);
      const previous=this.holds.get(p.id),progress=previous?.valve===valve.id?previous.ticks+1:1;
      this.holds.set(p.id,{valve:valve.id,ticks:progress});
      valve.held=Math.max(valve.held,progress);
      if(progress<valve.needed)continue;
      valve.vented=true;
      charge.valve=valve.id;charge.operator=p.id;
      for(const stream of this.streams)if(stream.valve===valve.id)stream.vented=true;
      this.holds.clear();
      c.cueSound?.('boiler-vent');
      return;
    }
    for(const player of this.holds.keys())if(!active.has(player))this.holds.delete(player);
  }
  step(c:SignatureContext){
    if(c.paused)return;
    const now=c.tick,walk=this.walk,charge=this.charge;
    if(walk){
      const position=earthPosition(walk.from,walk.to,Math.min(1,(now-walk.at+1)/(walk.until-walk.at)));
      const safe=clearCaliperFloor(c,c.boss,position,c.radius);
      if(safe)Object.assign(c.boss,position);
      if(safe&&now+1<walk.until)return;
      this.walk=undefined;
      const target=this.target(c);
      if(target)this.pressurize(c,target,walk.reply);
      return;
    }
    if(charge&&!charge.operator&&now<charge.firstAt)this.turn(c,charge);
    if(charge&&now===charge.firstAt&&charge.valve!==undefined&&charge.operator){
      const until=now+ticks(boilerRules.opening);
      this.opening={kind:'district-boiler-open',id:c.id(),...xy(c.boss),at:now,until,charge:charge.id,valve:charge.valve,
        player:charge.operator,multiplier:this.advanced?boilerRules.advancedMultiplier:boilerRules.multiplier};
      this.nextSignatureAt=Math.max(this.nextSignatureAt,until+ticks(.37));
      c.cueSound?.('boiler-open');
    }
    const releases=this.streams.filter(row=>row.at===now&&!row.vented);
    if(releases.length)c.cueSound?.('boiler-steam');
    for(const stream of releases)for(const ray of stream.rays)
      if(clearCaliperFloor(c,stream,ray.to,ray.radius)){
        const damage=this.advanced?boilerRules.advancedDamage:boilerRules.damage;
        c.emitHostile?.(stream,ray.angle,stream.speed,damage*c.damageScale,ray.radius,ray.range);
      }
    if(charge&&now>=charge.until){
      this.charge=undefined;this.valves=[];this.streams=[];this.holds.clear();
      if(!charge.operator&&!charge.reply&&(c.variant==='crazed'&&this.phase>=1||c.brutal&&this.phase>=3))
        this.replyAt=now+ticks(.52);
    }
    if(this.opening&&now>=this.opening.until)this.opening=undefined;
    if(this.replyAt&&now>=this.replyAt){this.replyAt=0;this.scoutUntil=now+ticks(8);this.begin(c,true);}
    if(this.retryAt&&now>=this.retryAt){this.retryAt=0;this.begin(c,this.following);}
  }
}
