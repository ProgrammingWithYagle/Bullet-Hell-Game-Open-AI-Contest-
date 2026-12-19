import type { SignatureContext } from './boss-director.ts';
import { clamp, distance, segmentCircle } from './geometry.ts';
import { bearing, heartClear, heartDock, pressureBreak, pumpLayout, pumpSize, xy } from './heart-floor.ts';
import { HZ, type Vec } from './protocol.ts';
import type { RaidLane, RaidPad } from './raid-director.ts';
import { serviceBeamContact } from './service-director.ts';

export type HeartSound = 'heart-fill' | 'heart-stream' | 'heart-turn' | 'heart-wash' | 'heart-return' | 'heart-break';
type Span = { kind:'raid-heart'; id:number; at:number; until:number };
type Drift = Span & { style:'drift'; from:Vec; to:Vec };
type Opening = Span & Vec & { radius:number; style:'opening'; turns:number; multiplier:number };
type Wave = Span & { warnAt:number; index:number };
type Wash = Wave & Vec & { style:'wash'; radius:number };
type Rupture = Wave & Vec & { style:'rupture'; radius:number; exit:Vec };
type Recoil = Wave & { style:'recoil'; x1:number; y1:number; x2:number; y2:number; width:number };
export type HeartCue = Drift | Opening | Wash | Rupture | Recoil;
type Actor = SignatureContext['targets'][number];
type Wheel = { pad:RaidPad; owner?:string; line:RaidLane; wash?:Wash; recoil?:Recoil };
type Pulse = {
  at:number; off:number; until:number; ruptureAt:number; focus:string;
  scale:number; turns:number; played:Set<HeartSound>; wheels:Wheel[]; lines:RaidLane[];
  hit:Set<string>; washed:Set<string>; returned:Set<string>; burst:Set<string>; rupture?:Rupture;
};

const kind='raid-heart' as const;
const ticks=(s:number)=>Math.ceil(s*HZ);
const valid=(p:Actor)=>!p.id.startsWith('retinue:') && !p.id.startsWith('decoy:') &&
  (!('connected' in p) || p.connected===true) && (!('status' in p) || p.status==='active');
export const heartRules = {
  hoses:4, warningSeconds:1.6, streamSeconds:2, valveHoldSeconds:1.5, reverseDamageHP:120,
  coreOpeningSeconds:4, openingMultiplier:1.5, linkedMultiplier:1.75, cycleSeconds:10,
  streamDamage:14, washDamage:13, returnDamage:15, ruptureDamage:17,
  washWarningSeconds:2, returnWarningSeconds:1.7, ruptureWarningSeconds:1.8,
} as const;

export class QuarantineHeart {
  private drift?:Drift;
  private opening?:Opening;
  private pulse?:Pulse;
  private nextMove=0;
  private serial=0;

  reset(encounter:boolean) {
    this.drift=this.pulse=this.opening=undefined;
    this.nextMove=0;
    if (encounter) this.serial=0;
  }
  get busy() { return !!this.pulse; }
  bodyMultiplier(now:number) {
    return this.opening && now>=this.opening.at && now<this.opening.until ? this.opening.multiplier : 1;
  }

  cues(now:number) {
    const list:(HeartCue|RaidLane|RaidPad)[]=[];
    if (this.drift && now<this.drift.until) list.push(this.drift);
    if (this.opening && now<this.opening.until) list.push(this.opening);
    const pulse=this.pulse;
    if (!pulse) return list;
    if (now<pulse.off) list.push(...pulse.lines);
    for (const {pad,wash,recoil} of pulse.wheels) {
      if (now<pad.until) list.push(pad);
      if (pad.disabled) continue;
      if (wash && now>=wash.warnAt && now<wash.until) list.push(wash);
      if (recoil && now>=recoil.warnAt && now<recoil.until) list.push(recoil);
    }
    if (pulse.rupture && now<pulse.rupture.until) list.push(pulse.rupture);
    return list;
  }

  prepare(c:SignatureContext) {
    const target=c.targets.find(valid);
    if (!target || heartClear(c,c.boss,c.boss)) return;
    const to=heartDock(c,target,1,[]);
    if (to) {
      if (c.relocateBoss) c.relocateBoss(to);
      else Object.assign(c.boss,to);
    }
  }

  begin(c:SignatureContext, selected:Vec) {
    if (this.pulse) return this.pulse.until;
    this.prepare(c);
    const actors=c.targets.filter(valid);
    const lead=actors.find(p=>p===selected || ('id' in selected && p.id===selected.id)) ?? actors[0];
    if (!lead) return c.tick+ticks(.75);
    const heading=bearing(c.boss,lead)+(this.serial%2 ? -.64 : .64)+c.phase*Math.PI/8;
    const layout=pumpLayout(c,lead,heading);
    if (!layout) return c.tick+ticks(.75);
    this.serial++;
    const form=c.variant ?? (c.brutal?'brutal':'normal');
    const now=c.tick, at=now+ticks(heartRules.warningSeconds), off=at+ticks(heartRules.streamSeconds);
    const washAt=off+35, late=c.phase>=2;
    const coilWarn=c.phase===0 ? off+4 : washAt+(late ? 28 : 0)+18;
    const coilAt=coilWarn+ticks(heartRules.returnWarningSeconds);
    const end=form==='normal' ? (c.phase===0 ? off+56 : coilWarn) : coilAt+22;
    const ruptureAt=form==='crazed' ? end+7 : 0;
    const until=ruptureAt ? ruptureAt+ticks(heartRules.ruptureWarningSeconds)+18 : end;
    const pulse:Pulse=this.pulse={at,off,until,ruptureAt,focus:lead.id,scale:c.damageScale,turns:0,
      wheels:[],lines:[],played:new Set(),hit:new Set(),washed:new Set(),returned:new Set(),burst:new Set()};
    const {center}=layout;
    for (const {index,end:tip,valve,compact} of layout.outlets) {
      const line:RaidLane={kind:'raid-lane',style:'hose',id:c.id(),index,at,until:off,warnAt:now,
        x1:center.x,y1:center.y,x2:tip.x,y2:tip.y,width:pumpSize.hose,damage:heartRules.streamDamage,
        disabled:false,forceX:0,forceY:0,dependencies:[]};
      pulse.lines.push(line);
      if (!valve) continue;
      const closes=c.phase===0 ? (form==='normal'?end:coilAt) : washAt+(late && index%2 ? 28:0);
      const pad:RaidPad={kind:'raid-pad',style:'valve',...valve,index,id:c.id(),at:now,until:closes,
        radius:compact?pumpSize.compact:pumpSize.wheel,progress:0,disabled:false};
      const wheel:Wheel={pad,line};
      if (c.phase>=1) wheel.wash={kind,style:'wash',...valve,index,id:c.id(),at:closes,until:closes+15,
        radius:compact?pumpSize.compact:pumpSize.wash,warnAt:closes-ticks(heartRules.washWarningSeconds)};
      if (form!=='normal') wheel.recoil={kind,style:'recoil',index,id:c.id(),at:coilAt,until:coilAt+22,
        warnAt:coilWarn,x1:valve.x,y1:valve.y,x2:center.x,y2:center.y,width:pumpSize.recoil};
      pulse.wheels.push(wheel);
    }
    this.nextMove=now; this.drift=undefined;
    this.move(c,lead);
    c.cueSound?.('heart-fill');
    return Math.max(until+ticks(1),now+ticks(heartRules.cycleSeconds-.35*c.phase));
  }

  private move(c:SignatureContext, target:Actor) {
    const now=c.tick, pulse=this.pulse;
    if (now>=this.nextMove && !this.drift && this.bodyMultiplier(now)===1) {
      const valves=pulse?.wheels.filter(w=>!w.pad.disabled && now<w.pad.until).map(w=>w.pad) ?? [];
      const to=heartDock(c,target,this.serial%2 ? 1 : -1,valves);
      this.nextMove=now+ticks(.8);
      if (to) {
        const speed=136*clamp(c.movementSpeedScale??1,.88,1.32);
        const until=now+1+ticks(distance(c.boss,to)/speed);
        this.drift={kind,style:'drift',id:c.id(),from:xy(c.boss),to,at:now+1,until};
        this.nextMove=until+ticks(.8);
      }
    }
    const route=this.drift;
    if (route && now>=route.at) {
      const u=clamp((now-route.at+1)/(route.until-route.at),0,1);
      const point={x:route.from.x+(route.to.x-route.from.x)*u,y:route.from.y+(route.to.y-route.from.y)*u};
      if (heartClear(c,c.boss,point)) Object.assign(c.boss,point);
      else this.drift=undefined;
      if (u>=1) this.drift=undefined;
    }
  }

  private turn(c:SignatureContext, pulse:Pulse, wheel:Wheel) {
    const {pad}=wheel;
    if (pad.disabled || c.tick>=pad.until) return;
    const using=(p:Actor)=>valid(p) && c.interactors?.includes(p.id) && distance(p,pad)+pumpSize.body<=pad.radius;
    const owner=c.targets.find(p=>p.id===wheel.owner && using(p)) ?? c.targets.find(using);
    if (!owner || owner.id!==wheel.owner) pad.progress=0;
    wheel.owner=owner?.id;
    if (!owner || ++pad.progress<ticks(heartRules.valveHoldSeconds)) return;
    pad.disabled=wheel.line.disabled=true;
    const multiplier=++pulse.turns===1 ? heartRules.openingMultiplier : heartRules.linkedMultiplier;
    const first=this.opening?.at!==c.tick;
    this.opening={kind,style:'opening',...xy(c.boss),radius:c.radius,id:c.id(),at:c.tick,until:c.tick+ticks(heartRules.coreOpeningSeconds),
      turns:pulse.turns,multiplier};
    this.drift=undefined;
    c.hurtBoss?.(heartRules.reverseDamageHP,owner.id);
    if (first) c.cueSound?.('heart-turn');
  }

  step(c:SignatureContext) {
    const now=c.tick, pulse=this.pulse;
    const target=c.targets.find(p=>valid(p) && p.id===pulse?.focus) ?? c.targets.find(valid);
    if (target) this.move(c,target);
    if (!pulse) return;
    if (now>=pulse.until) { this.pulse=undefined;return; }
    const sound=(event:HeartSound)=>{
      if (!pulse.played.has(event)) { pulse.played.add(event); c.cueSound?.(event); }
    };
    for (const wheel of pulse.wheels) this.turn(c,pulse,wheel);
    if (now===pulse.at && pulse.lines.some(h=>!h.disabled)) sound('heart-stream');
    if (pulse.ruptureAt && now===pulse.ruptureAt && target) {
      const other=c.targets.find(p=>valid(p) && p.id!==target.id) ?? target;
      const place=pressureBreak(c,other,bearing(c.boss,other));
      if (place) {
        const at=now+ticks(heartRules.ruptureWarningSeconds);
        pulse.rupture={kind,style:'rupture',id:c.id(),index:0,warnAt:now,at,until:at+18,...place};
        sound('heart-break');
      }
    }
    for (const {wash,recoil,pad} of pulse.wheels) if (!pad.disabled) {
      if (wash?.warnAt===now) sound('heart-wash');
      if (recoil?.warnAt===now) sound('heart-return');
    }
    for (const p of c.targets) {
      const before={x:p.oldX,y:p.oldY};
      const radius='radius' in p && typeof p.radius==='number'?p.radius:pumpSize.body;
      const hurt=(seen:Set<string>,amount:number)=>{
        if (seen.has(p.id)) return;
        seen.add(p.id);
        c.damage(p.id,amount*pulse.scale);
      };
      if (now>=pulse.at && now<pulse.off && pulse.lines.some(h=>!h.disabled && serviceBeamContact(before,p,h,radius)))
        hurt(pulse.hit,heartRules.streamDamage);
      for (const {pad,wash,recoil} of pulse.wheels) {
        if (pad.disabled) continue;
        if (wash && now>=wash.at && now<wash.until && segmentCircle(before,p,wash,wash.radius+radius)!==null)
          hurt(pulse.washed,heartRules.washDamage);
        if (recoil && now>=recoil.at && now<recoil.until && serviceBeamContact(before,p,recoil,radius))
          hurt(pulse.returned,heartRules.returnDamage);
      }
      const q=pulse.rupture;
      if (q && now>=q.at && now<q.until && segmentCircle(before,p,q,q.radius+radius)!==null)
        hurt(pulse.burst,heartRules.ruptureDamage);
    }
  }
}
