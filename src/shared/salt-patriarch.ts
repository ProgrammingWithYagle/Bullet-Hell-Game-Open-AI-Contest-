import type { SignatureContext } from './boss-director.ts';
import { serviceBeamContact } from './service-director.ts';
import { distance } from './geometry.ts';
import { HZ, type Vec } from './protocol.ts';
import {
  saltBars,
  saltCourse,
  saltCrystal,
  saltPoint,
  saltProcession,
  type SaltBar,
  type SaltTrack,
} from './salt-floor.ts';

type Life = { id: number; at: number; until: number };
type Gates = Life & {
  kind: 'district-salt-gates';
  step: number;
  strike: number;
  axis: 'x' | 'y';
  pads: Vec[];
  bars: SaltBar[];
};
type Crystal = Life & {
  kind: 'district-salt-crystal';
  strike: number;
  bars: SaltBar[];
  center: Vec;
  repeat: boolean;
};
type Pillar = Life & { kind: 'district-salt-pillar'; arrive: number; landing: Vec; end: Vec };
type Opening = Life & { kind: 'district-salt-open'; pad: Vec; resume: number };
export type SaltCue = Gates | Crystal | Pillar | Opening;
export type SaltSound = 'salt-step' | 'salt-seal' | 'salt-break' | 'salt-rise' | 'salt-chime' | 'salt-burst';
export const saltRules = {
  cycle: 12,
  warning: 1.6,
  active: 1,
  crystalLead: 1.2,
  afterglow: 0.2,
  hold: 2,
  exposure: 3.4,
  multiplier: 1.8,
  across: 22,
  halfPad: 78,
} as const;

type Crossing = Vec & { tick: number; pad: number; side: number };
type Score = readonly (readonly [number, number?])[];
// Number of crystal axes at each step. A second entry re-aims after the
// first burst has expired, with its own lock and full warning.
const scores: Record<'normal' | 'brutal' | 'crazed', Score[]> = {
  normal: [
    [[1], [1], [2]],
    [[2], [1], [3]],
    [[2], [3], [3]],
  ],
  brutal: [
    [[2], [2], [3, 1]],
    [[3], [2, 1], [3]],
    [[2, 2], [3], [4, 1]],
    [[3, 2], [4], [4, 2]],
  ],
  crazed: [
    [[2, 1], [3], [2, 2]],
    [
      [2, 2],
      [3, 1],
      [3, 2],
    ],
    [
      [3, 2],
      [4, 1],
      [3, 3],
    ],
    [
      [4, 3],
      [3, 4],
      [4, 4],
    ],
  ],
};
const ticks = (seconds: number) => Math.round(seconds * HZ);
const point = ({ x, y }: Vec) => ({ x, y });
const copyBar = (bar: SaltBar) => ({ a: point(bar.a), b: point(bar.b), width: bar.width });
const roster = (c: SignatureContext) =>
  c.targets.filter(
    (p) =>
      !p.id.startsWith('retinue:') &&
      !p.id.startsWith('decoy:') &&
      (!('connected' in p) || p.connected === true) &&
      (!c.aimTargets || c.aimTargets.some((a) => a.id === p.id)),
  );

export function saltContact(from: Vec, to: Vec, bars: readonly SaltBar[]) {
  return bars.some(({ a, b, width }) =>
    serviceBeamContact(from, to, { x1: a.x, y1: a.y, x2: b.x, y2: b.y, width }),
  );
}

export class SaltPatriarch {
  private tracks?: readonly SaltTrack[];
  private gates?: Gates;
  private crystal?: Crystal;
  private pillar?: Pillar;
  private opening?: Opening;
  private crossings = new Map<string, Crossing>();
  private hit = new Set<string>();
  private score = scores.normal[0];
  private turn = 0;
  private index = 0;
  private next = 0;
  private pulses: number[] = [];
  private raised = false;
  private focus = '';
  nextSignatureAt = 0;
  releaseAt = 0;

  reset(encounter: boolean) {
    this.tracks = this.gates = this.crystal = this.pillar = this.opening = undefined;
    this.crossings.clear();
    this.hit.clear();
    this.pulses = [];
    this.nextSignatureAt = this.releaseAt = this.next = this.index = 0;
    this.focus = '';
    this.raised = false;
    if (encounter) this.turn = 0;
  }
  interrupt(now: number) {
    const keep = this.opening;
    this.reset(false);
    if (keep && now < keep.until) {
      this.opening = keep;
      this.nextSignatureAt = keep.until;
    }
  }
  busy() {
    return !!(this.tracks || this.opening);
  }
  multiplier(now: number) {
    const w = this.opening;
    return w && now >= w.at && now < w.until ? saltRules.multiplier : 1;
  }
  cues(): SaltCue[] {
    const out: SaltCue[] = [];
    const { gates: g, crystal: k, pillar: p, opening: o } = this;
    if (g) out.push({ ...g, pads: g.pads.map(point), bars: g.bars.map(copyBar) });
    if (k) out.push({ ...k, bars: k.bars.map(copyBar), center: point(k.center) });
    if (p) out.push({ ...p, landing: point(p.landing), end: point(p.end) });
    if (o) out.push({ ...o, pad: point(o.pad) });
    return out;
  }
  cast(c: SignatureContext) {
    if (c.paused || this.busy()) return;
    const players = roster(c);
    this.nextSignatureAt = c.tick + ticks(0.5);
    for (let i = 0; i < players.length; i++) {
      const target = players[(this.turn + i) % players.length];
      const tracks = saltCourse(c, target, this.turn + 1);
      if (!tracks) continue;
      this.turn++;
      this.focus = target.id;
      this.tracks = tracks;
      const book = scores[c.variant ?? (c.brutal ? 'brutal' : 'normal')];
      this.score = book[Math.min(c.phase, book.length - 1)];
      const repeats = this.score.filter((row) => row.length === 2).length;
      this.nextSignatureAt =
        c.tick + ticks(saltRules.cycle + repeats * (saltRules.crystalLead + saltRules.afterglow));
      this.begin(c);
      return;
    }
  }
  private begin(c: SignatureContext) {
    const tracks = this.tracks!,
      step = this.index,
      at = c.tick;
    const strike = at + ticks(saltRules.warning),
      until = strike + ticks(saltRules.active);
    const pads = tracks.map((t) => saltPoint(t, step));
    this.gates = {
      kind: 'district-salt-gates',
      id: c.id(),
      at,
      strike,
      until,
      step: step + 1,
      axis: tracks[0].axis,
      pads,
      bars: tracks.flatMap((t) => saltBars(c, t, step)),
    };
    this.hit.clear();
    this.crossings.clear();
    this.pulses = this.score[step].filter((v): v is number => v !== undefined);
    this.next = until;
    this.releaseAt = strike;
    this.procession(c, pads[0]);
    c.cueSound?.('salt-step');
  }
  private procession(c: SignatureContext, p: Vec) {
    const plan = saltProcession(c, p, this.turn * 3 + this.index);
    if (!plan) return;
    this.raised = false;
    this.pillar = {
      kind: 'district-salt-pillar',
      id: c.id(),
      at: c.tick,
      arrive: c.tick + ticks(0.9),
      until: c.tick + ticks(2.5),
      landing: plan.landing,
      end: plan.end,
    };
  }
  private advance(c: SignatureContext) {
    const p = this.pillar;
    if (!p || c.tick < p.arrive) return;
    if (!this.raised) {
      if (c.relocateBoss) c.relocateBoss(point(p.landing));
      else Object.assign(c.boss, point(p.landing));
      c.cueSound?.('salt-rise');
      this.raised = true;
    }
    const a = Math.min(1, (c.tick - p.arrive) / (p.until - p.arrive)),
      r = a * a * (3 - 2 * a);
    c.boss.x = p.landing.x + r * (p.end.x - p.landing.x);
    c.boss.y = p.landing.y + r * (p.end.y - p.landing.y);
    if (c.tick >= p.until) this.pillar = undefined;
  }
  // Sustained input and a continuous walk on one pad by one survivor.
  // A missing frame of input, a jump in position or a disconnect loses the arm.
  private crossed(c: SignatureContext, g: Gates) {
    const axis = g.axis,
      sideAxis = axis === 'x' ? 'y' : 'x';
    const next = new Map<string, Crossing>();
    for (const p of roster(c)) {
      if (!c.interactors?.includes(p.id)) continue;
      const old = { x: p.oldX, y: p.oldY };
      if (distance(old, p) > 32) continue;
      for (const [pad, q] of g.pads.entries()) {
        const u = old[axis] - q[axis],
          v = p[axis] - q[axis];
        if (
          Math.abs(old[sideAxis] - q[sideAxis]) > saltRules.halfPad ||
          Math.abs(p[sideAxis] - q[sideAxis]) > saltRules.halfPad ||
          Math.abs(u) > 54 ||
          Math.abs(v) > 54
        )
          continue;
        const last = this.crossings.get(p.id);
        const same = last && last.pad === pad && last.tick === c.tick - 1 && distance(last, old) < 0.01;
        const side = same ? last.side : Math.abs(u) >= saltRules.across ? Math.sign(u) : 0;
        if (side && side * v <= -saltRules.across) return pad;
        if (side) next.set(p.id, { ...point(p), pad, side, tick: c.tick });
      }
    }
    this.crossings = next;
    return -1;
  }
  private breakStep(c: SignatureContext, g: Gates, index: number) {
    const at = c.tick,
      pad = g.pads[index],
      hold = ticks(saltRules.hold);
    this.next += hold;
    this.nextSignatureAt += hold;
    this.opening = {
      kind: 'district-salt-open',
      id: c.id(),
      at,
      until: at + ticks(saltRules.exposure),
      pad,
      resume: this.next,
    };
    this.gates = undefined;
    this.crossings.clear();
    this.hit.clear();
    if (index !== 0) this.procession(c, pad);
    c.cueSound?.('salt-break');
  }
  private aim(c: SignatureContext, count: number, repeat: boolean) {
    const players = roster(c);
    const first = Math.max(
      0,
      players.findIndex((p) => p.id === this.focus),
    );
    const at = c.tick,
      strike = at + ticks(saltRules.crystalLead),
      until = strike + ticks(saltRules.afterglow);
    this.next = until;
    const heading = ((this.turn + this.index) * Math.PI) / 4 + (repeat ? Math.PI / 8 : 0);
    for (let i = 0; i < players.length; i++) {
      const p = players[(first + this.index + Number(repeat) + i) % players.length];
      const plan = saltCrystal(c, p, count, heading);
      if (!plan) continue;
      this.crystal = {
        kind: 'district-salt-crystal',
        id: c.id(),
        at,
        strike,
        until,
        bars: plan.bars,
        center: point(p),
        repeat,
      };
      this.releaseAt = strike;
      c.cueSound?.('salt-chime');
      return;
    }
  }
  step(c: SignatureContext) {
    if (c.paused || !this.busy()) return;
    const now = c.tick;
    if (this.opening && now >= this.opening.until) this.opening = undefined;
    if (!this.tracks) return;
    if (this.crystal && now >= this.crystal.until) this.crystal = undefined;
    if (this.gates && now >= this.gates.until) {
      this.gates = undefined;
      this.crossings.clear();
      this.hit.clear();
    }
    if (now >= this.next) {
      const count = this.pulses.shift();
      if (count) this.aim(c, count, this.score[this.index].length - this.pulses.length > 1);
      else if (++this.index < 3) this.begin(c);
      else {
        this.reset(false);
        return;
      }
    }
    const gates = this.gates;
    if (gates && now > gates.at) {
      const crossed = this.crossed(c, gates);
      if (crossed >= 0) this.breakStep(c, gates, crossed);
      else if (now >= gates.strike) {
        if (now === gates.strike) c.cueSound?.('salt-seal');
        for (const p of c.targets) {
          if (this.hit.has(p.id) || !saltContact({ x: p.oldX, y: p.oldY }, p, gates.bars)) continue;
          this.hit.add(p.id);
          c.damage(p.id, 18 * c.damageScale, 'direct');
        }
      }
    }
    this.advance(c);
    const crystal = this.crystal;
    if (crystal && crystal.strike === now) {
      c.cueSound?.('salt-burst');
      for (const p of c.targets)
        if (saltContact({ x: p.oldX, y: p.oldY }, p, crystal.bars))
          c.damage(p.id, 22 * c.damageScale, 'direct');
    }
  }
}
