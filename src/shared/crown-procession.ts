import type { SignatureContext } from './boss-director.ts';
import { distance } from './geometry.ts';
import { bearerSight, carpetExit, litterClear, litterCorner, litterDestination, litterStart,
  royalCarpet, type Carpet } from './procession-floor.ts';
import { DT, HZ, type Vec } from './protocol.ts';
import type { RaidProp } from './raid-director.ts';
import { serviceBeamContact } from './service-director.ts';

export const processionRules = {
  attendants:4, attendantHealthHP:90, healthPerAlly:.2, routeSpeedPxPerSecond:65,
  scheduledRestSeconds:4, openingSeconds:5, warningSeconds:1.7, cycleSeconds:14,
  marchSeconds:8, carriedMultiplier:.55, loweredMultiplier:1.5, markedTransfer:1.5,
  decreeDamage:17, replyDamage:19, finalDamage:21, contactSeconds:.2,
} as const;
const rules = processionRules;
const ticks = (seconds:number) => Math.ceil(seconds*HZ);
type Span = { id:number; at:number; until:number };
type Walk = Span & Vec & {
  kind:'raid-state'; style:'procession'; endX:number; endY:number; restAt:number;
  stoppedUntil:number; progress:number; first:number;
};
type Print = { carpets:Carpet[]; exit:Vec };
type Decree = Span & {
  kind:'raid-carpet'; style:'order'|'reply'|'last-word'; warnAt:number; bearer:number;
  prints:Print[]; cancelled:boolean;
};
export type ProcessionCue = Walk | Decree;
export type ProcessionSound = 'crown-lift'|'crown-order'|'crown-stamp'|'crown-lower'|'crown-reply'|'crown-last';
type Actor = SignatureContext['targets'][number];
type March = {
  walk:Walk; legs:RaidProp[]; used:Set<number>; struck:Set<string>; call?:Decree;
  start:number; next:number; count:number; beat:number; phase:number;
  offset:number; scale:number;
};
const present = (p:Actor) => !p.id.startsWith('retinue:') && !p.id.startsWith('decoy:') &&
  (!('connected' in p) || p.connected === true) && (!('status' in p) || p.status === 'active');

export class CrownProcession {
  private deployed = false;
  private march?:March;
  private lowerNote = false;
  private serial = 0;

  reset(encounter:boolean) {
    this.march = undefined;
    this.lowerNote = false;
    if (encounter) { this.serial = 0; this.deployed = false; }
  }
  get busy() { return !!this.march; }
  get releaseAt() {
    const call = this.march?.call;
    return call && !call.cancelled ? call.at : 0;
  }
  cues(now:number) {
    const m = this.march;
    const list:(ProcessionCue|RaidProp)[] = [];
    if (m && now < m.walk.until) {
      list.push(m.walk, ...m.legs.filter(p => now < p.until));
      if (m.call && now < m.call.until) list.push(m.call);
    }
    return list;
  }
  weakPoints() {
    const m = this.march;
    return m && !m.walk.progress ? m.legs.filter(p => p.health > 0) : [];
  }
  bodyMultiplier(now:number) {
    const w = this.march?.walk;
    return w && now < w.until && (now >= w.restAt || now < w.stoppedUntil)
      ? rules.loweredMultiplier : rules.carriedMultiplier;
  }

  prepare(c:SignatureContext) {
    if (this.deployed) return;
    const eye = c.targets.find(present);
    if (!eye) return;
    const start = litterStart(c,c.boss,eye);
    if (!start) return;
    if (c.relocateBoss) c.relocateBoss(start);
    else Object.assign(c.boss,start);
    this.deployed = true;
  }

  begin(c:SignatureContext, target:Vec) {
    if (this.march) return this.march.walk.until;
    this.prepare(c);
    const players = c.targets.filter(present);
    if (!players.length || !litterClear(c,c.boss,c.boss)) return c.tick+ticks(1);
    const offset = Math.max(0,players.findIndex(p => p === target || 'id' in target && p.id === target.id));
    const end = litterDestination(c,c.boss,players[offset],this.serial++);
    const at = c.tick+ticks(rules.warningSeconds), restAt = at+ticks(rules.marchSeconds);
    const until = restAt+ticks(rules.scheduledRestSeconds);
    const form = c.variant ?? (c.brutal ? 'brutal' : 'normal');
    const walk:Walk = { kind:'raid-state', style:'procession', id:c.id(), at, until, restAt,
      x:c.boss.x, y:c.boss.y, endX:end.x, endY:end.y, stoppedUntil:0, progress:0, first:0 };
    const health = rules.attendantHealthHP*(1+rules.healthPerAlly*(players.length-1));
    const legs = Array.from({length:4}, (_,index):RaidProp => {
      const p = litterCorner(c.boss,index);
      return { kind:'raid-prop', role:'attendant', ...p, oldX:p.x, oldY:p.y, radius:22,
        id:c.id(), at:c.tick, until:restAt, index, health, maxHealth:health, active:false,
        interrupt:0, maximumInterrupt:0 };
    });
    const [count,beat] = form === 'normal' ? [3,90] : form === 'brutal' ? [4,72] : [5,57];
    this.march = { walk, legs, used:new Set(), struck:new Set(), start:c.tick, next:0, count, beat,
      phase:c.phase, offset, scale:c.damageScale };
    c.cueSound?.('crown-lift');
    this.order(c,this.march);
    return c.tick+ticks(rules.cycleSeconds);
  }

  hit(id:number, amount:number, now:number) {
    const m = this.march, p = m?.legs.find(q => q.id === id && q.health > 0);
    if (!m || !p || now < p.at || now >= m.walk.restAt || !Number.isFinite(amount)) return 0;
    const actual = Math.min(p.health,Math.max(0,amount));
    p.health -= actual;
    if (p.health <= 0) {
      p.active = false;
      p.until = now+ticks(.4);
      if (m.call?.bearer === id && now < m.call.at) m.call.cancelled = true;
      m.walk.stoppedUntil = now+ticks(rules.openingSeconds);
      m.walk.until = Math.max(m.walk.until,m.walk.stoppedUntil);
      this.lowerNote = true;
    }
    return actual;
  }

  private order(c:SignatureContext, m:March) {
    const n = m.next++, players = c.targets.filter(present);
    if (!players.length) return;
    const start = (m.offset+n)%players.length, target = players[start];
    const style = n === 4 ? 'last-word' : n === 3 ? 'reply' : 'order';
    // The reply belongs to the original shoulder. It cannot jump to a survivor.
    const cost = (p:RaidProp) => distance(p,target) + (bearerSight(c,target,c.boss,p.index) ? 0 : 1000);
    const owner = style === 'last-word' ? undefined : style === 'reply' ?
      m.legs.find(p => p.id === m.walk.first && p.health > 0) :
      m.legs.filter(p => p.health > 0 && !m.used.has(p.id)).sort((a,b) => cost(a)-cost(b))[0];
    if (!owner && style !== 'last-word') return;
    const phase = style === 'last-word' ? 3 : style === 'reply' ? Math.max(2,m.phase) : m.phase;
    const prints:Print[] = [], limit = players.length >= 9 ? 3 : players.length >= 3 ? 2 : 1;
    for (let i=0; i<players.length && prints.length<limit; i++) {
      const actor = players[(start+i)%players.length];
      if (prints.some(p => p.carpets.some(line => serviceBeamContact(actor,actor,line,36)))) continue;
      const print = royalCarpet(c,owner ?? c.boss,actor,phase,players);
      if (!print) continue;
      if (prints.length) {
        const proposed = [...prints,print], together = proposed.flatMap(p => p.carpets);
        if (proposed.some(p => together.some(line => serviceBeamContact(p.exit,p.exit,line,18))) ||
            players.some(p => !carpetExit(c,p,together))) continue;
      }
      prints.push(print);
    }
    if (!prints.length) return;
    if (owner) {
      m.used.add(owner.id);
      if (n === 0) m.walk.first = owner.id;
      owner.active = true;
    }
    m.struck.clear();
    const at = c.tick+ticks(rules.warningSeconds);
    m.call = { kind:'raid-carpet', style, prints, bearer:owner?.id ?? 0, id:c.id(), warnAt:c.tick,
      at, until:at+ticks(rules.contactSeconds), cancelled:false };
    c.cueSound?.(style === 'last-word' ? 'crown-last' : style === 'reply' ? 'crown-reply' : 'crown-order');
  }

  step(c:SignatureContext) {
    const m = this.march, now = c.tick;
    if (!m) return;
    const { walk } = m;
    if (now >= walk.until) { this.march = undefined; this.lowerNote = false; return; }
    if (this.lowerNote || now === walk.restAt) { c.cueSound?.('crown-lower'); this.lowerNote = false; }
    if (now >= walk.restAt) {
      walk.progress = 1;
      // The survivors kneel for the whole rest. Keep their artwork but yield the firing lane.
      for (const leg of m.legs) if (leg.health > 0) {
        leg.active = false;
        leg.until = walk.until;
        leg.oldX = leg.x;
        leg.oldY = leg.y;
      }
      m.call = undefined;
      return;
    }
    if (now >= walk.at && now >= walk.stoppedUntil) {
      const dx = walk.endX-c.boss.x, dy = walk.endY-c.boss.y, d = Math.hypot(dx,dy);
      if (d > .001) {
        const scale = Math.min(1,rules.routeSpeedPxPerSecond*DT/d);
        const next = { x:c.boss.x+dx*scale, y:c.boss.y+dy*scale };
        if (litterClear(c,c.boss,next)) Object.assign(c.boss,next);
        else { walk.endX = c.boss.x; walk.endY = c.boss.y; }
      }
    }
    for (const leg of m.legs) {
      if (leg.health <= 0) continue;
      leg.oldX = leg.x; leg.oldY = leg.y;
      Object.assign(leg,litterCorner(c.boss,leg.index));
      if (!m.call || now >= m.call.at) leg.active = false;
    }
    if (m.call && now >= m.call.until) m.call = undefined;
    if (m.next < m.count && now === m.start+m.next*m.beat) this.order(c,m);
    const call = m.call;
    if (!call || call.cancelled || now < call.at || now >= call.until) return;
    if (now === call.at) c.cueSound?.('crown-stamp');
    const damage = call.style === 'last-word' ? rules.finalDamage :
      call.style === 'reply' ? rules.replyDamage : rules.decreeDamage;
    for (const actor of c.targets) {
      if (m.struck.has(actor.id)) continue;
      const before = { x:actor.oldX, y:actor.oldY };
      const radius = 'radius' in actor && typeof actor.radius === 'number' ? actor.radius : 9;
      if (call.prints.some(p => p.carpets.some(line => serviceBeamContact(before,actor,line,radius)))) {
        m.struck.add(actor.id);
        c.damage(actor.id,damage*m.scale);
      }
    }
  }
}
