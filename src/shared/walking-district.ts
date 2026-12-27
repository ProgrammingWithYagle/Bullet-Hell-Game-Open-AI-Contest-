import type { SignatureContext } from './boss-director.ts';
import { clamp, type Rect } from './geometry.ts';
import { DT, HZ, type Vec } from './protocol.ts';
import { routeBox, streetHit, streetMark, streetPlan } from './walking-floor.ts';

export const districtRules = {
  warning: 1.8,
  cycle: 13,
  arrival: 0.8,
  open: 6,
  duration: 4,
  extra: 0.8,
  speed: 55,
  width: 150,
  height: 130,
  core: 34,
  base: 1.5,
  bonus: 0.5,
  armor: 0.6,
  damage: 15,
} as const;
const ticks = (s: number) => Math.round(s * HZ);
type Life = { id: number; at: number; until: number };
export type EndlessProp = Life &
  Vec & {
    kind: 'endless-prop';
    role: 'block' | 'core';
    width: number;
    height: number;
    radius: number;
    health: number;
    maxHealth: number;
    startX: number;
    startY: number;
    endX: number;
    endY: number;
    settles: number;
    index: number;
  };

export function blockPosition(p: EndlessProp, now: number) {
  const length = Math.hypot(p.endX - p.startX, p.endY - p.startY),
    t = clamp(((now - p.at) * DT * districtRules.speed) / Math.max(1e-9, length), 0, 1);
  return { x: p.startX + (p.endX - p.startX) * t, y: p.startY + (p.endY - p.startY) * t };
}

export type DistrictSound =
  'district-lift' | 'district-rise' | 'district-crack' | 'district-mark' | 'district-fall' | 'district-bell';
type March = Life & {
  kind: 'endless-march';
  landing: Vec;
  finish: Vec;
  arrive: number;
  broken: number;
};
type Paving = Life & {
  kind: 'endless-paving';
  boxes: Rect[];
  strike: number;
  source: 0 | 1 | 2;
};
export type WalkingCue = March | Paving | EndlessProp;
type Call = '-' | 'h' | 'v' | 'x' | 'a' | 'b' | 'A' | 'B';
type Form = { offsets: number[]; width: number; lead: number; health: number; phases: Call[][] };
// Lowercase letters trace one street. Capitals add a crossing.
// The two roofs own A and B. The bell owns h, v and x.
const forms: Record<'normal' | 'brutal' | 'crazed', Form> = {
  normal: {
    offsets: [0, 2.5, 4.3, 6.2, 8, 10.5],
    width: 32,
    lead: 1.4,
    health: 64,
    phases: [
      ['v', 'a', 'b', '-', '-', 'h'],
      ['h', 'b', 'a', 'b', '-', 'v'],
      ['v', 'a', 'b', '-', 'A', 'x'],
    ],
  },
  brutal: {
    offsets: [0, 2.4, 4.1, 5.9, 7.6, 9.4, 11.1],
    width: 36,
    lead: 1.3,
    health: 80,
    phases: [
      ['v', 'a', 'b', '-', 'a', '-', 'x'],
      ['h', 'b', 'A', 'b', '-', 'h', 'v'],
      ['x', 'a', 'b', 'A', 'b', '-', 'h'],
      ['x', 'b', 'A', 'b', 'a', 'v', 'x'],
    ],
  },
  crazed: {
    offsets: [0, 1.8, 3.4, 5, 6.6, 8.2, 9.8, 11.4],
    width: 40,
    lead: 1.2,
    health: 96,
    phases: [
      ['h', 'a', 'b', 'v', 'a', 'b', '-', 'x'],
      ['x', 'b', 'a', 'h', 'B', 'a', '-', 'v'],
      ['v', 'a', 'B', 'x', 'b', 'A', 'v', 'h'],
      ['x', 'B', 'a', 'v', 'A', 'b', 'h', 'x'],
    ],
  },
};
function roof(call: Call) {
  return call === 'a' || call === 'A' ? 1 : call === 'b' || call === 'B' ? 2 : 0;
}
function visible(c: SignatureContext) {
  return c.targets.filter(
    (p) =>
      !p.id.startsWith('retinue:') &&
      !p.id.startsWith('decoy:') &&
      (!('connected' in p) || p.connected === true) &&
      (!c.aimTargets || c.aimTargets.some((a) => a.id === p.id)),
  );
}
const point = ({ x, y }: Vec) => ({ x, y });

export class WalkingDistrict {
  private march?: March;
  private mark?: Paving;
  private released?: number;
  private blocks: EndlessProp[] = [];
  private bell?: EndlessProp;
  private calls: { at: number; call: Call }[] = [];
  private form = forms.normal;
  private turn = 0;
  private focus = '';
  private now = 0;
  nextSignatureAt = 0;

  get busy() {
    return !!(this.march || this.bell);
  }
  reset(encounter = false) {
    this.march = this.mark = this.bell = undefined;
    this.released = undefined;
    this.blocks = [];
    this.calls = [];
    this.nextSignatureAt = 0;
    this.focus = '';
    if (encounter) this.turn = 0;
  }
  interrupt(tick: number) {
    const bonus = this.bell && (this.bell.at <= tick || this.bell.index > 0) ? this.bell : undefined;
    this.reset();
    if (bonus && tick < bonus.until) {
      this.bell = bonus;
      this.nextSignatureAt = bonus.until;
    }
  }
  cues(): WalkingCue[] {
    const out: WalkingCue[] = this.blocks.filter((q) => q.health > 0);
    if (this.bell) out.push(this.bell);
    if (this.march)
      out.push({ ...this.march, landing: point(this.march.landing), finish: point(this.march.finish) });
    if (this.mark) out.push({ ...this.mark, boxes: this.mark.boxes.map((r) => ({ ...r })) });
    return out;
  }
  weakPoints() {
    const out = this.blocks.filter((p) => p.health > 0 && this.now >= p.at && this.now < p.until);
    if (this.bell && this.now >= this.bell.at && this.now < this.bell.until && this.bell.health > 0)
      out.push(this.bell);
    return out;
  }
  multiplier() {
    return districtRules.base + (this.bell?.index ?? 0) * districtRules.bonus;
  }
  armor(tick: number) {
    return this.bell && tick < this.bell.at && this.blocks.some((b) => b.health > 0)
      ? districtRules.armor
      : 1;
  }
  hit(id: number, amount: number) {
    const p = this.weakPoints().find((p) => p.id === id);
    if (!p || !(amount > 0)) return 0;
    const n = Math.min(p.health, amount);
    p.health -= n;
    if (p.role === 'block' && p.health === 0 && this.bell && this.march) {
      this.march.broken |= 1 << p.index;
      if (this.mark?.source === p.index + 1 && this.released !== this.mark.id) this.mark = undefined;
      this.bell.index++;
      this.bell.until += ticks(districtRules.extra);
      for (const b of this.blocks) b.until = this.bell.until;
    }
    return n;
  }
  cast(c: SignatureContext) {
    if (c.paused || this.busy) return;
    this.now = c.tick;
    this.nextSignatureAt = c.tick + ticks(0.5);
    const actors = visible(c);
    if (!actors.length) return;
    const p = actors[this.turn % actors.length];
    const s = streetPlan(c, p, this.turn);
    if (!s) return;
    const R = districtRules,
      form = forms[c.variant ?? (c.brutal ? 'brutal' : 'normal')];
    this.form = form;
    const rise = c.tick + ticks(R.warning),
      open = c.tick + ticks(R.open),
      until = open + ticks(R.duration);
    this.blocks = s.tracks.map(({ from, to }, index) => ({
      kind: 'endless-prop',
      id: c.id(),
      role: 'block',
      ...point(from),
      width: R.width,
      height: R.height,
      radius: 0,
      health: form.health,
      maxHealth: form.health,
      startX: from.x,
      startY: from.y,
      endX: to.x,
      endY: to.y,
      settles: rise + Math.ceil((s.run * HZ) / R.speed),
      index,
      at: rise,
      until,
    }));
    const hp = c.bossMaximumHealth ?? 3000;
    this.bell = {
      kind: 'endless-prop',
      id: c.id(),
      role: 'core',
      ...point(s.center),
      width: 0,
      height: 0,
      radius: R.core,
      health: hp,
      maxHealth: hp,
      startX: s.center.x,
      startY: s.center.y,
      endX: s.center.x,
      endY: s.center.y,
      settles: open,
      index: 0,
      at: open,
      until,
    };
    this.nextSignatureAt = c.tick + ticks(R.cycle);
    this.march = {
      kind: 'endless-march',
      id: c.id(),
      landing: point(s.landing),
      finish: point(s.finish),
      arrive: c.tick + ticks(R.arrival),
      at: c.tick,
      until: this.nextSignatureAt,
      broken: 0,
    };
    const calls = form.phases[Math.min(form.phases.length - 1, c.phase)];
    this.calls = calls
      .map((call, i) => ({ at: c.tick + ticks(form.offsets[i]), call }))
      .filter((q) => q.call !== '-');
    this.focus = actors[(this.turn + actors.length - 1) % actors.length].id;
    this.turn++;
    c.cueSound?.('district-lift');
  }

  // Before player actions, make melee contacts and moving collision use this same tick.
  sync(tick: number) {
    this.now = tick;
    if (this.march && tick >= this.march.until) this.march = undefined;
    if (this.bell && tick >= this.bell.until) {
      this.bell = undefined;
      this.blocks = [];
    }
    if (this.mark && tick >= this.mark.until) this.mark = undefined;
    for (const b of this.blocks) Object.assign(b, blockPosition(b, tick));
  }
  private move(c: SignatureContext, q: March) {
    if (c.tick < q.arrive || !this.bell) return;
    if (c.tick === q.arrive) c.relocateBoss?.(q.landing);
    const retreat = q.landing.x === this.bell.x && q.landing.y === this.bell.y;
    const end = retreat ? this.blocks[0].at : this.bell.at;
    const t = clamp((c.tick - q.arrive) / (end - q.arrive), 0, 1),
      u = t * t * (3 - 2 * t);
    c.boss.x = q.landing.x + (q.finish.x - q.landing.x) * u;
    c.boss.y = q.landing.y + (q.finish.y - q.landing.y) * u;
  }
  private aim(c: SignatureContext, call: Call) {
    const source = roof(call);
    const b = this.blocks[source - 1];
    if (source && (!b || !b.health)) return;
    const strike = c.tick + ticks(this.form.lead);
    const vertical = source ? b.startX === b.endX : call === 'v';
    const cross = call === 'x' || call === 'A' || call === 'B';
    const targets = visible(c),
      previous = targets.findIndex((p) => p.id === this.focus);
    // A paving mark and its escape must stay clear through the impact,
    // including the future position of either still-moving building.
    const sweep = this.blocks
      .filter((p) => p.health > 0 && strike >= p.at)
      .map((p) => routeBox({ from: p, to: blockPosition(p, strike) }));
    const floor = {
      bounds: c.bounds,
      obstacles: c.obstacles.concat(sweep),
      hazardCircles: c.hazardCircles,
    };
    for (let i = 0; i < targets.length; i++) {
      const p = targets[(previous + i + 1) % targets.length];
      const mark = streetMark(floor, p, vertical, cross, this.form.width);
      if (!mark) continue;
      this.focus = p.id;
      this.mark = {
        kind: 'endless-paving',
        id: c.id(),
        at: c.tick,
        strike,
        until: strike + ticks(0.2),
        boxes: mark.boxes,
        source,
      };
      c.cueSound?.('district-mark');
      return;
    }
  }
  step(c: SignatureContext) {
    if (c.paused) return;
    this.sync(c.tick);
    const q = this.march;
    if (q) this.move(c, q);
    if (c.tick === this.blocks[0]?.at) c.cueSound?.('district-rise');
    if (c.tick === this.bell?.at) c.cueSound?.('district-bell');
    if (this.calls[0]?.at === c.tick) this.aim(c, this.calls.shift()!.call);
    const m = this.mark;
    if (!m || m.strike !== c.tick) return;
    this.released = m.id;
    c.cueSound?.('district-fall');
    for (const p of c.targets) {
      if (streetHit(m.boxes, { x: p.oldX, y: p.oldY }, p))
        c.damage(p.id, districtRules.damage * c.damageScale, 'direct');
    }
  }
}
