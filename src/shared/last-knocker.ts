import type { SignatureContext } from './boss-director.ts';
import { HZ, type Vec } from './protocol.ts';
import { clamp, distance, segmentCircle } from './geometry.ts';
import { sectorIntersectsCircle } from './warden-signature.ts';
import {
  alongDoor,
  doorAngle,
  doorPart,
  findDoorstep,
  leafArc,
  stopPart,
  wedgeFits,
  type Doorstep,
} from './knocker-floor.ts';

const ticks = (s: number) => Math.round(s * HZ);
export const doorRules = {
  spacing: ticks(0.65),
  tell: ticks(1.8),
  swing: ticks(1.4),
  kickTime: ticks(1.8),
  returnTime: ticks(1.2),
  opening: ticks(3.5),
  cycle: ticks(9.5),
  boltTravel: ticks(1.2),
  boltRadius: 17,
  leafDamage: 22,
  boltDamage: 16,
  braceRadius: 35,
  breakFrame: 0.022,
  holdFrame: 0.014,
  reach: 9,
  hand: 74,
  runWidth: 34,
  recovery: 1.5,
  pin: 1.75,
  slam: 2.25,
};
const r = doorRules;
export type KnockerSound =
  | 'door-first'
  | 'door-second'
  | 'door-third'
  | 'door-stop'
  | 'door-enter'
  | 'door-bolt'
  | 'door-catch'
  | 'door-slam'
  | 'door-close'
  | 'door-open'
  | 'door-chain'
  | 'door-brace';
export type Deadbolt = { from: Vec; to: Vec; at: number; until: number; back: number };
export type Door = Doorstep & {
  kind: 'endless-state';
  style: 'knock';
  id: number;
  start: number;
  at: number;
  until: number;
  progress: number;
  endX: number;
  endY: number;
  slot: number;
  lock: number;
  stop: number;
  open: number;
  close: number;
  shut: number;
  chain: boolean;
  braced: boolean;
  tug: number;
  wedge?: Vec;
  jam: number;
  force: number;
  kick: number;
  bolts: Deadbolt[];
};
type Turn = {
  last: number;
  door: Door;
  down: Set<string>;
  hits: Set<string>;
  runners: Set<string>;
  bolts: number;
  returns: number;
};
const person = (p: { id: string; connected?: boolean }) =>
  !p.id.startsWith('retinue:') && !p.id.startsWith('decoy:') && p.connected !== false;

// State shown on the ground and authoritative contact use the same interval,
// including the last fraction of both the outward and the return sweep.
export function leafAt(s: Door, t: number) {
  const end = s.at + r.swing - 1;
  if (s.kick && t >= s.kick) return s.stop * clamp(1 - (t - s.kick) / ticks(0.3), 0, 1);
  if (s.close && t >= s.close) return s.stop * clamp((s.shut - 1 - t) / (s.shut - 1 - s.close), 0, 1);
  return Math.min(s.stop, clamp((t - s.at) / (end - s.at), 0, 1));
}
export function doorStrike(s: Door, t: number) {
  if (s.kick && t >= s.kick) return;
  const back = s.close > 0 && t >= s.close && t < s.shut;
  if (!back && (t < s.at || t > s.open)) return;
  const a = leafAt(s, t - 1),
    b = leafAt(s, t);
  return {
    x: s.x,
    y: s.y,
    radius: s.radius,
    aim: doorAngle(s, (a + b) / 2),
    arc: leafArc + Math.abs(a - b) * s.span,
    back,
  };
}
export function boltPosition(b: Deadbolt, t: number) {
  const u =
    b.back && t >= b.back ? 1 - (t - b.back) / (r.boltTravel - 1) : (t - b.at) / (b.until - 1 - b.at);
  const k = clamp(u, 0, 1);
  return { x: b.from.x + (b.to.x - b.from.x) * k, y: b.from.y + (b.to.y - b.from.y) * k };
}
export function doorHandle(s: Door) {
  return alongDoor(s, doorAngle(s, s.stop), s.radius - r.reach);
}
export function wedgeMark(s: Door, part = 0.58) {
  return alongDoor(s, doorAngle(s, part), Math.max(90, s.radius * 0.53));
}
export function atBrace(s: Door, p: Vec) {
  return distance(s.rear, p) <= r.braceRadius;
}
export function canWedge(s: Door, t: number) {
  return !s.wedge && t >= s.slot && t < s.lock;
}
export function canSlam(s: Door, t: number) {
  return !!s.wedge && !s.kick && t > s.open && t < s.at + r.swing - 1 + r.kickTime;
}
export function doorBonus(s: Door, t: number) {
  if (t < s.open || t >= s.until) return 1;
  if (s.kick && t >= s.kick) return r.slam;
  if (s.close && t >= s.close) return 1;
  return s.wedge ? r.pin : r.recovery;
}
export function grip(s: Door, p: Vec) {
  const a = doorAngle(s, s.stop),
    x = p.x - s.x,
    y = p.y - s.y;
  return { along: x * Math.cos(a) + y * Math.sin(a), across: y * Math.cos(a) - x * Math.sin(a) };
}

export class LastKnocker {
  private current?: Turn;
  private visit = 0;
  private chainNext = false;
  nextSignatureAt = 0;
  get busy() {
    return !!this.current;
  }
  get releaseAt() {
    return this.current?.door.at ?? 0;
  }
  reset(encounter: boolean) {
    this.current = undefined;
    this.nextSignatureAt = 0;
    this.chainNext = false;
    if (encounter) this.visit = 0;
  }
  interrupt(now: number) {
    if (!this.current) return;
    this.current = undefined;
    this.nextSignatureAt = now + ticks(1);
  }
  cues(): Door[] {
    return this.current ? [this.current.door] : [];
  }
  multiplier(t: number) {
    return this.current ? doorBonus(this.current.door, t) : 1;
  }

  cast(c: SignatureContext, target: Vec) {
    if (this.current) return;
    const start = c.tick,
      at = start + r.tell,
      open = at + r.swing - 1;
    const site = findDoorstep(c, target, this.visit++);
    if (!site) {
      this.nextSignatureAt = start + ticks(1);
      return;
    }
    const hard = c.variant === 'crazed',
      phase = c.phase;
    const closer = phase >= 1 || c.brutal;
    const bolts = hard ? (phase >= 1 ? 2 : 1) : c.brutal ? Math.min(phase, 2) : phase >= 2 ? 1 : 0;
    const returns = phase >= 3 ? bolts : hard && phase >= 2 ? 1 : 0;
    const door: Door = {
      ...site,
      kind: 'endless-state',
      style: 'knock',
      start,
      at,
      open,
      progress: 1,
      id: c.id(),
      chain: this.chainNext,
      braced: false,
      tug: 0,
      endX: c.boss.x,
      endY: c.boss.y,
      stop: 1,
      force: 0,
      jam: 0,
      kick: 0,
      bolts: [],
      slot: start + (hard ? r.spacing : 0),
      lock: start + 2 * r.spacing,
      close: closer ? open + r.kickTime : 0,
      shut: closer ? open + r.kickTime + r.returnTime : 0,
      until: open + r.opening,
    };
    this.chainNext = false;
    this.current = {
      last: start,
      door,
      down: new Set(c.interactors),
      runners: new Set(),
      hits: new Set(),
      bolts,
      returns,
    };
    this.nextSignatureAt = start + r.cycle;
    c.cueSound?.('door-first');
  }
  private lockBolt(c: SignatureContext, turn: Turn, i: number) {
    const s = turn.door,
      people = c.targets.filter(person);
    const target =
      people.sort((a, b) => distance(b, s) - distance(a, s))[i % Math.max(1, people.length)] ??
      c.targets[0];
    if (!target) return;
    // The straight shadow on the floor passes over masonry. The iron
    // itself travels only along the announced part of the track.
    const a = s.angle + (i ? 0 : Math.PI / 2),
      at = s.at + ticks(i ? 1.4 : 0.4);
    s.bolts.push({
      from: alongDoor(target, a, -192),
      to: alongDoor(target, a, 192),
      at,
      until: at + r.boltTravel,
      back: i < turn.returns ? s.close : 0,
    });
  }

  private plant(c: SignatureContext, turn: Turn) {
    const s = turn.door,
      now = c.tick,
      held = new Set(c.interactors);
    if (canWedge(s, now)) {
      for (const p of c.targets) {
        if (!person(p) || !held.has(p.id) || turn.down.has(p.id) || !wedgeFits(s, p)) continue;
        s.wedge = { x: p.x, y: p.y };
        s.stop = stopPart(s, p);
        const part = doorPart(s, p);
        s.force = s.chain ? 1 - part : part;
        s.jam = s.open = s.at + Math.ceil(s.stop * (r.swing - 1));
        c.cueSound?.('door-stop');
        break;
      }
    }
    turn.down = held;
  }

  private catchDoor(c: SignatureContext, s: Door) {
    const brace = c.targets.find((p) => person(p) && atBrace(s, p));
    if (!brace) {
      c.cueSound?.(s.wedge ? 'door-catch' : 'door-open');
      return;
    }
    // The jamb takes the blow. Outbound bolts already in motion
    // finish their tracks, but the spring can't draw them back.
    s.braced = true;
    s.close = s.shut = 0;
    for (const b of s.bolts) b.back = 0;
    c.cueSound?.('door-brace');
    c.hurtBoss?.((c.bossMaximumHealth ?? 0) * (s.wedge ? r.holdFrame : r.breakFrame), brace.id);
  }

  private run(c: SignatureContext, turn: Turn) {
    const s = turn.door;
    if (!canSlam(s, c.tick)) return;
    s.tug = 0;
    const next = new Set<string>();
    for (const p of c.targets) {
      if (!person(p)) continue;
      const spot = grip(s, p);
      if (spot.along < 0 || Math.abs(spot.across) > r.runWidth) continue;
      // If the Knocker chained this door, pick up the ring at the far
      // end and haul it in. Each person must cover their own distance.
      const end = s.radius - r.reach,
        hand = r.hand,
        start = Math.min(end - 30, s.radius * 0.66);
      const wasRunning = turn.runners.has(p.id) && Math.hypot(p.x - p.oldX, p.y - p.oldY) <= 55;
      const begin = s.chain ? spot.along >= end - 9 && spot.along <= end + 13 : spot.along <= start;
      if (!wasRunning && !begin) continue;
      next.add(p.id);
      const fraction = s.chain
        ? (end - spot.along) / (end - hand)
        : (spot.along - start) / (end - start);
      s.tug = Math.max(s.tug, clamp(fraction, 0, 1));
      if (!wasRunning || fraction < 1) continue;
      s.kick = c.tick;
      this.chainNext = !s.chain;
      s.until += ticks(1);
      c.cueSound?.(s.chain ? 'door-chain' : 'door-slam');
      c.hurtBoss?.((c.bossMaximumHealth ?? 0) * (0.012 + 0.034 * s.force), p.id);
      break;
    }
    turn.runners = next;
  }

  step(c: SignatureContext) {
    const turn = this.current;
    if (!turn || c.tick <= turn.last) return;
    turn.last = c.tick;
    const s = turn.door,
      now = c.tick;
    if (now >= s.until) {
      this.current = undefined;
      return;
    }
    if (now === s.start + r.spacing) {
      s.progress = 2;
      if (turn.bolts) this.lockBolt(c, turn, 0);
      c.cueSound?.('door-second');
    }
    if (now === s.lock) {
      s.progress = 3;
      if (turn.bolts > 1) this.lockBolt(c, turn, 1);
      c.cueSound?.('door-third');
    }
    this.plant(c, turn);
    if (now === s.at) {
      c.relocateBoss?.({ x: s.x, y: s.y });
      c.cueSound?.('door-enter');
    }
    if (now === s.open) this.catchDoor(c, s);
    this.run(c, turn);
    if (s.kick) return;
    if (now === s.close) c.cueSound?.('door-close');
    const strike = doorStrike(s, now);
    const impact = (id: string, part: string, amount: number) => {
      const key = part + ':' + id;
      if (turn.hits.has(key)) return;
      turn.hits.add(key);
      c.damage(id, amount * c.damageScale, 'direct');
    };
    if (strike)
      for (const p of c.targets) {
        if (sectorIntersectsCircle(strike, p, 9))
          impact(p.id, strike.back ? 'back' : 'out', r.leafDamage);
      }
    for (const [i, b] of s.bolts.entries()) {
      const back = b.back && now >= b.back && now < b.back + r.boltTravel;
      if (!back && (now < b.at || now >= b.until)) continue;
      if (now === b.at) c.cueSound?.('door-bolt');
      const from = boltPosition(b, now - 1),
        to = boltPosition(b, now);
      for (const p of c.targets) {
        if (
          segmentCircle(
            { x: p.oldX - from.x, y: p.oldY - from.y },
            { x: p.x - to.x, y: p.y - to.y },
            { x: 0, y: 0 },
            r.boltRadius + 9,
          ) !== null
        )
          impact(p.id, 'bolt' + i + (back ? 'back' : ''), r.boltDamage);
      }
    }
  }
}
