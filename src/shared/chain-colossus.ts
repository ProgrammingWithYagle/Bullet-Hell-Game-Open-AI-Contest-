import type { SignatureContext } from './boss-director.ts';
import { colossusFloor, dragToAnchor, placeColossusAnchor, planColossusDrag, planColossusStride,
  type ColossusFloor, type DragShape } from './colossus-floor.ts';
import { distance } from './geometry.ts';
import { DT, HZ, type Vec } from './protocol.ts';
import type { RaidLane, RaidProp } from './raid-director.ts';
import { serviceBeamContact } from './service-director.ts';

type Clock={id:number;at:number;until:number};
type Snap=Clock & {
  kind:'raid-colossus';style:'snap';warnAt:number;anchor:number;index:number;disabled:boolean;
  x1:number;y1:number;x2:number;y2:number;width:number;damage:number;
};
type Ring=Clock & Vec & {
  kind:'raid-colossus';style:'ring';warnAt:number;anchor:number;index:number;disabled:boolean;
  gapAngle:number;gap:number;speed:number;damage:number;
};
type Stride=Clock & {kind:'raid-colossus';style:'stride';from:Vec;to:Vec};
type Recovery=Clock & Vec & {kind:'raid-colossus';style:'recovery';multiplier:number};
export type ColossusCue=Snap|Ring|Stride|Recovery;
export type ColossusSound='colossus-pull'|'colossus-snap'|'colossus-break';
type Chain=RaidLane|Snap|Ring;
type Sequence={index:number;total:number;next:number;phase:number;advanced:boolean;crazed:boolean};
const ticks=(seconds:number)=>Math.ceil(seconds*HZ);
const pullForce=45, pylonHealth=110, openingDuration=4;

export class ChainColossus {
  private anchors:RaidProp[]=[];
  private chains:Chain[]=[];
  private stride?:Stride;
  private recovery?:Recovery;
  private set?:Sequence;
  private position:Vec={x:0,y:0};
  private readonly contacts=new Map<number,Set<string>>();

  reset() {
    this.anchors=[];
    this.chains=[];
    this.stride=undefined;
    this.recovery=undefined;
    this.set=undefined;
    this.contacts.clear();
  }

  cues(now:number) {
    const chain=this.chains.filter(cue=>(cue.warnAt??cue.at)<=now && now<cue.until && !cue.disabled);
    const anchors=this.weakPoints(now);
    const cues:(RaidProp|RaidLane|ColossusCue)[]=[...anchors,...chain];
    if(this.stride && now<this.stride.until) cues.push(this.stride);
    if(this.recovery && this.recovery.at<=now && now<this.recovery.until) cues.push(this.recovery);
    return cues;
  }

  busy(now:number) {
    return Boolean(this.set && this.set.index<this.set.total) ||
      this.chains.some(cue=>!cue.disabled && now<cue.until);
  }

  bodyMultiplier(now:number) {
    return this.recovery && this.recovery.at<=now && now<this.recovery.until ? this.recovery.multiplier : 1;
  }

  recovering(now:number) {
    return this.bodyMultiplier(now)>1;
  }

  weakPoints(now:number) {
    return this.anchors.filter(anchor=>anchor.health>0 && anchor.until>now);
  }

  private markAnchors(now:number) {
    for(const anchor of this.anchors) {
      anchor.active=this.chains.some(cue=>!cue.disabled && now<cue.until &&
        (cue.kind==='raid-lane'?cue.dependencies.includes(anchor.id):cue.anchor===anchor.id));
    }
  }

  private addAnchor(c:SignatureContext,point:Vec,index:number,until:number) {
    const members=c.livingParticipants??c.targets.length;
    const health=pylonHealth*(c.brutal?2:1)*(1+.2*Math.max(0,members-1));
    const anchor:RaidProp={kind:'raid-prop',role:'pylon',id:c.id(),...point,oldX:point.x,oldY:point.y,
      index,radius:26,at:c.tick,until,health,maxHealth:health,active:false,interrupt:0,maximumInterrupt:0};
    this.anchors.push(anchor);
    return anchor;
  }

  private warn(c:SignatureContext,target:Vec,set:Sequence,anchor:RaidProp|undefined,drag:DragShape|undefined) {
    const now=c.tick, first=set.index===0;
    const at=now+ticks(first?1.8:1.55);
    const end=at+ticks(first?2.6:1.65);
    const {index,phase,advanced}=set;
    const snap=advanced || phase>0;
    if(anchor) anchor.active=true;
    if(drag && anchor) {
      const dependencies=first && phase===0 && !advanced ? this.anchors.map(row=>row.id) : [anchor.id];
      const {from,to,width,escape,direction}=drag;
      const lane:RaidLane={kind:'raid-lane',style:'pull',id:c.id(),at,until:end,warnAt:now,index,
        x1:from.x,y1:from.y,x2:to.x,y2:to.y,width,escape,damage:0,
        forceX:pullForce*direction.x,forceY:pullForce*direction.y,dependencies,disabled:false};
      this.chains.push(lane);
      if(snap) this.chains.push({kind:'raid-colossus',style:'snap',id:c.id(),anchor:anchor.id,index,disabled:false,
        warnAt:end-ticks(1.14),at:end,until:end+ticks(.42),x1:from.x,y1:from.y,x2:to.x,y2:to.y,width:26,
        damage:(set.crazed?18:16)*c.damageScale});
    } else {
      const origin=anchor??c.boss;
      this.chains.push({kind:'raid-colossus',style:'ring',id:c.id(),anchor:anchor?.id??0,index,disabled:false,
        warnAt:now,at,until:at+ticks(.49),x:origin.x,y:origin.y,
        gapAngle:Math.atan2(target.y-origin.y,target.x-origin.x),gap:Math.PI*.48,speed:115+phase*10,
        damage:12*c.damageScale});
    }
    c.cueSound?.('colossus-pull');
    const last=this.chains.at(-1)!;
    if(first && phase===0 && !advanced) {
      for(const prop of this.anchors) prop.until=last.until;
    } else if(anchor) anchor.until=last.until;
    set.index++;
    set.next=last.until+ticks(.52);
  }

  begin(c:SignatureContext,target:Vec,turn:number) {
    this.reset();
    this.position={x:c.boss.x,y:c.boss.y};
    const floor=colossusFloor(c), heading=Math.atan2(c.boss.y-target.y,c.boss.x-target.x);
    const phase=c.phase, advanced=c.brutal, crazed=c.variant==='crazed';
    const total=advanced && phase>=3 ? 3 : phase>=2 || advanced && phase>=1 || crazed ? 2 : 1;
    const set:Sequence={index:0,total,next:c.tick,phase,advanced,crazed};
    this.set=set;
    const expires=c.tick+ticks(28);
    const anchorCount=phase===0 && !advanced ? 3 : total;
    const drag=planColossusDrag(floor,target,heading+turn%3*.45);
    if(drag) this.addAnchor(c,drag.to,0,expires);
    for(let offset=this.anchors.length; offset<anchorCount; offset++) {
      const angle=heading+(offset-1)*Math.PI*.57;
      const preferred={x:target.x+Math.cos(angle)*200,y:target.y+Math.sin(angle)*200};
      const point=placeColossusAnchor(floor,preferred,target,this.anchors);
      if(point) this.addAnchor(c,point,offset,expires);
    }
    this.warn(c,target,set,this.anchors[0],drag);
    if(phase>0 || advanced) {
      const origin={x:c.boss.x,y:c.boss.y};
      const destination=planColossusStride(c,this.anchors[0]??target,phase>=2?132:103);
      if(destination) {
        const at=c.tick+ticks(.55);
        const speed=(75+phase*7)*Math.min(1.3,c.movementSpeedScale??1);
        this.stride={kind:'raid-colossus',style:'stride',id:c.id(),at,
          until:at+Math.ceil(distance(origin,destination)/speed*HZ),from:origin,to:destination};
      }
    }
    return c.tick+ticks(11.8+(total-1)*3.2);
  }

  breakAnchor(anchor:RaidProp,now:number) {
    let active=false;
    for(const cue of this.chains) {
      const linked=cue.kind==='raid-lane' ? cue.dependencies.includes(anchor.id) : cue.anchor===anchor.id;
      if(!linked || cue.disabled || now>=cue.until) continue;
      cue.disabled=true;
      active=true;
    }
    if(active) {
      this.recovery={kind:'raid-colossus',style:'recovery',id:anchor.id,at:now,until:now+ticks(openingDuration),
        ...this.position,multiplier:1.5};
      this.stride=undefined;
      if(this.set) this.set.next=Math.max(this.set.next,this.recovery.until+ticks(.52));
      const remaining=new Set(this.anchors.slice(this.set?.index??this.anchors.length).map(prop=>prop.id));
      for(const prop of this.anchors) if(!remaining.has(prop.id)) prop.until=Math.min(prop.until,now);
      this.markAnchors(now);
    }
    return active;
  }

  step(c:SignatureContext) {
    const now=c.tick, move=this.stride;
    if(c.paused) return;
    if(move && now>=move.at) {
      const portion=Math.min(1,(now-move.at+1)/(move.until-move.at));
      c.boss.x=move.from.x+(move.to.x-move.from.x)*portion;
      c.boss.y=move.from.y+(move.to.y-move.from.y)*portion;
      if(now+1>=move.until) this.stride=undefined;
    }
    this.position={x:c.boss.x,y:c.boss.y};
    if(this.recovery) Object.assign(this.recovery,this.position);
    const set=this.set;
    if(set && set.index<set.total && now>=set.next) this.reply(c,set,colossusFloor(c));
    for(const cue of this.chains) {
      if(cue.kind==='raid-lane' || cue.disabled || now<cue.at || now>=cue.until) continue;
      let tagged=this.contacts.get(cue.id);
      if(!tagged) {
        this.contacts.set(cue.id,tagged=new Set());
        c.cueSound?.('colossus-snap');
        if(cue.style==='ring') this.ring(c,cue);
      }
      if(cue.style==='snap') {
        for(const player of c.targets) {
          if(tagged.has(player.id) || !serviceBeamContact({x:player.oldX,y:player.oldY},player,cue)) continue;
          tagged.add(player.id);
          c.damage(player.id,cue.damage,'direct');
        }
      }
    }
    this.markAnchors(now);
    this.chains=this.chains.filter(cue=>{
      if(now<cue.until) return true;
      this.contacts.delete(cue.id);
      return false;
    });
  }

  private reply(c:SignatureContext,set:Sequence,floor:ColossusFloor) {
    const anchor=this.anchors[set.index];
    const live=c.aimTargets??c.targets;
    if(!anchor || anchor.health<=0 || anchor.until<=c.tick || !live.length) {
      set.index++;
      set.next=c.tick+ticks(.52);
      return;
    }
    const ordered=set.crazed?live.toSorted((a,b)=>distance(b,anchor)-distance(a,anchor)):live;
    for(const player of ordered) {
      const drag=dragToAnchor(floor,player,anchor);
      if(drag) {this.warn(c,player,set,anchor,drag);return;}
    }
    this.warn(c,ordered[0],set,anchor,undefined);
  }

  private ring(c:SignatureContext,cue:Ring) {
    for(let index=0;index<14;index++) {
      const angle=cue.gapAngle+cue.gap/2+(index/13)*(2*Math.PI-cue.gap);
      c.emitHostile?.(cue,angle,cue.speed,cue.damage,5);
    }
  }
}
