import type { SignatureContext } from './boss-director.ts';
import { clamp, distance, segmentCircle } from './geometry.ts';
import { HZ, type Vec } from './protocol.ts';
import {
  bearing, chartBodyClear, chartSize, copyPoint, eclipsePrint, sightingPosition, starPoint, sweptStar, traceOrbit,
  type Meridian,
} from './astronomer-floor.ts';

export type AstronomerSound = 'stars-sight' | 'stars-travel' | 'stars-return' | 'stars-align' |
  'stars-double' | 'stars-eclipse' | 'stars-close';
type Span = { kind:'endless-sky'; id:number; at:number; until:number };
type Drift = Span & { style:'drift'; from:Vec; to:Vec };
type Aperture = Span & Vec & { style:'aperture'; count:number; multiplier:number };
type Sweep = 'transit'|'parallax'|'retrograde';
type Shadow = 'eclipse'|'totality';
export type Transit = Span & { style:Sweep; marked:number; chart:Meridian; focus:number; observed:boolean };
export type Eclipse = Span & { style:Shadow; marked:number; disks:(Vec & {radius:number})[]; exit:Vec; path:Vec[] };
export type SkyCue = Drift|Aperture|Transit|Eclipse;
export const isTransit = (cue: SkyCue): cue is Transit => 'chart' in cue;
type Actor = SignatureContext['targets'][number];
type Observation = { position:Vec; tick:number; count:number };
type Projection = { cue:Transit|Eclipse; damage:number; hit:Set<string>; observations:Map<string,Observation> };
type Sequence = { lead:string; side:number; phase:number; order:(Sweep|Shadow)[]; chain:number; next:number; previous?:Meridian };
const kind='endless-sky' as const;
const ticks=(seconds:number)=>Math.ceil(seconds*HZ);
export const skyRules = {
  warning:1.7, returnWarning:2.4, eclipseWarning:2, shadowDuration:.45, pause:.5, rest:1.1,
  openingSeconds:5, focus:chartSize.trace, single:1.55, double:1.85, starDamage:17, eclipseDamage:21, phaseDamage:1.5,
} as const;
const observer=(p: Actor)=>!p.id.startsWith('retinue:') && !p.id.startsWith('decoy:') &&
  (!('connected' in p)||p.connected===true) && (!('status' in p)||p.status==='active');

export class UnlitAstronomer {
  private serial=0;
  private sequence?:Sequence;
  private wave?:Projection;
  private drift?:Drift;
  private aperture?:Aperture;
  nextSignatureAt=0;

  get busy(){ return !!this.sequence; }

  reset(encounter:boolean) {
    this.sequence=this.wave=this.drift=this.aperture=undefined;
    if(encounter)this.serial=0;
    this.nextSignatureAt=0;
  }

  cues(now:number) {
    return structuredClone([this.drift,this.wave?.cue,this.aperture].filter((q):q is SkyCue=>!!q&&now<q.until));
  }

  multiplier(now:number) {
    const a=this.aperture;
    return a&&now>=a.at&&now<a.until?a.multiplier:1;
  }

  prepare(c:SignatureContext) {
    const p=c.targets.find(observer);
    if(!p||chartBodyClear(c,c.boss,c.boss))return;
    const start=sightingPosition(c,p,1,[]);
    if(start)c.relocateBoss?.(start);
  }

  cast(c:SignatureContext,selected:Vec) {
    if(this.busy)return;
    const people=c.targets.filter(observer);
    const lead=people.find(p=>p===selected||('id' in selected&&p.id===selected.id))??people[0];
    if(!lead){this.nextSignatureAt=c.tick+ticks(.6);return;}
    const form=c.variant??(c.brutal?'brutal':'normal');
    const order:Sequence['order']=['transit'];
    if(form!=='normal')order.push('parallax');
    if(c.phase>=2)order.push('eclipse');
    if(form==='crazed')order.push('totality');
    this.sequence={lead:lead.id,side:this.serial++%2?-1:1,phase:c.phase,order,chain:0,next:c.tick};
    this.project(c,this.sequence);
  }

  private project(c:SignatureContext,seq:Sequence) {
    const style=seq.order[0];
    const people=c.targets.filter(observer);
    const lead=people.find(p=>p.id===seq.lead)??people[0];
    if(!style||!lead){
      this.sequence=undefined;
      this.nextSignatureAt=c.tick+ticks(skyRules.rest);
      return;
    }
    const other=style==='parallax'||style==='totality';
    const preferred=other?(people.find(p=>p!==lead)??lead):lead;
    const onFloor=(p:Actor)=>(c.hazardCircles??[]).every(pit=>distance(p,pit)>pit.radius+chartSize.player);
    const target=onFloor(preferred)?preferred:people.find(onFloor);
    const side=other?-seq.side:seq.side;
    const returning=style==='retrograde';
    // A return reuses a known clear path. For a new path, wait out a lava
    // crossing if nobody else has a safe approach. Keep the queued pattern.
    const chart=returning&&seq.previous ? {...seq.previous,reverse:true} :
      target&&traceOrbit(c,target,bearing(c.boss,target)+side*(other?Math.PI/2:.28),side);
    if(!chart) {
      this.nextSignatureAt=seq.next=c.tick+ticks(.65);
      return;
    }
    seq.order.shift();
    if(style==='transit'&&target)seq.lead=target.id;
    const marked=c.tick;
    let cue:Transit|Eclipse, base:number, sights:Vec[];
    if(style==='eclipse'||style==='totality') {
      const at=marked+ticks(skyRules.eclipseWarning);
      const print=eclipsePrint(chart);
      // The three filled disks stay still. The dashed curve only shows a way out.
      cue={kind,id:c.id(),style,marked,at,until:at+ticks(skyRules.shadowDuration),...print,
        path:Array.from({length:9},(_,i)=>starPoint(chart,0,i*5))};
      sights=[print.exit];
      base=skyRules.eclipseDamage;
      c.cueSound?.('stars-eclipse');
    } else {
      const at=marked+ticks(returning?skyRules.returnWarning:skyRules.warning);
      cue={kind,id:c.id(),style,marked,at,until:at+chart.duration,chart,focus:0,observed:false};
      sights=[starPoint(chart,0,0),starPoint(chart,0,skyRules.focus-1),starPoint(chart,0,chart.duration-1)];
      base=skyRules.starDamage;
      c.cueSound?.(returning?'stars-return':'stars-sight');
    }
    this.wave={cue,hit:new Set(),observations:new Map(),damage:(base+seq.phase*skyRules.phaseDamage)*c.damageScale};
    this.nextSignatureAt=seq.next=cue.until+ticks(skyRules.pause);
    const to=sightingPosition(c,target??lead,side,sights);
    if(to) {
      const speed=170*clamp(c.movementSpeedScale??1,.85,1.4), at=marked+1;
      this.drift={kind,id:c.id(),style:'drift',from:copyPoint(c.boss),to,at,until:at+ticks(distance(c.boss,to)/speed)};
    }
  }

  private follow(c:SignatureContext,seq:Sequence,wave:Projection,cue:Transit) {
    if(cue.observed)return;
    const t=c.tick-cue.at;
    const lens=starPoint(cue.chart,0,t);
    const tracks=new Map<string,Observation>();
    cue.focus=0;
    for(const p of c.targets) {
      if(wave.hit.has(p.id))continue;
      const old={x:p.oldX,y:p.oldY};
      const r='radius' in p&&typeof p.radius==='number'?p.radius:chartSize.player;
      if(sweptStar(cue.chart,-1,t,old,p,r)||sweptStar(cue.chart,1,t,old,p,r)){
        wave.hit.add(p.id);
        c.damage(p.id,wave.damage);
        continue;
      }
      if(!observer(p)||distance(p,lens)>cue.chart.lens-chartSize.player)continue;
      const prev=wave.observations.get(p.id);
      const count=prev&&prev.tick===c.tick-1&&distance(old,prev.position)<.02?prev.count+1:1;
      tracks.set(p.id,{position:copyPoint(p),tick:c.tick,count});
      cue.focus=Math.max(cue.focus,count);
    }
    wave.observations=tracks;
    if(cue.focus<skyRules.focus)return;
    cue.observed=true;
    this.drift=undefined;
    const count=++seq.chain;
    this.aperture={kind,id:c.id(),style:'aperture',at:c.tick,until:c.tick+ticks(skyRules.openingSeconds),
      ...copyPoint(c.boss),count,multiplier:count===1?skyRules.single:skyRules.double};
    c.cueSound?.(count===1?'stars-align':'stars-double');
  }

  step(c:SignatureContext) {
    const now=c.tick,drift=this.drift,seq=this.sequence;
    if(drift&&now>=drift.at){
      const t=Math.min(1,(now-drift.at+1)/(drift.until-drift.at));
      const point={x:drift.from.x+(drift.to.x-drift.from.x)*t,y:drift.from.y+(drift.to.y-drift.from.y)*t};
      if(chartBodyClear(c,c.boss,point))Object.assign(c.boss,point);
      else this.drift=undefined;
      if(t>=1)this.drift=undefined;
    }
    if(this.aperture) {
      if(now>=this.aperture.until)this.aperture=undefined;
      else Object.assign(this.aperture,copyPoint(c.boss));
    }
    if(!seq)return;
    const wave=this.wave;
    if(wave) {
      const {cue,hit}=wave;
      if(now>=cue.until) {
        if(isTransit(cue)&&!cue.observed) {
          const repeat=cue.style==='transit'?seq.phase>=1:cue.style==='parallax'&&seq.phase>=3;
          if(repeat){ seq.previous=cue.chart; seq.order.unshift('retrograde'); }
          else seq.chain=0;
        }
        this.wave=undefined;
      } else if(now>=cue.at) {
        if(now===cue.at)c.cueSound?.(isTransit(cue)?'stars-travel':'stars-close');
        if(isTransit(cue))this.follow(c,seq,wave,cue);
        else for(const p of c.targets) {
          if(hit.has(p.id))continue;
          const r='radius' in p&&typeof p.radius==='number'?p.radius:chartSize.player;
          if(cue.disks.some(d=>segmentCircle({x:p.oldX,y:p.oldY},p,d,d.radius+r)!==null)){
            hit.add(p.id);
            c.damage(p.id,wave.damage);
          }
        }
      }
    }
    if(now>=seq.next)this.project(c,seq);
  }
}
