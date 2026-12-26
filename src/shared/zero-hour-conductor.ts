import type { SignatureContext } from './boss-director.ts';
import { caliperPrint, clearCaliperFloor } from './anatomist-floor.ts';
import { conductorStage, keyBox, keyPoint, stampRadius, type ConductorStage } from './conductor-floor.ts';
import { distance, moveBody, segmentCircle, segmentRect } from './geometry.ts';
import { HZ, type Vec } from './protocol.ts';

export const conductorRules = {
  beats: 4,
  lanes: 4,
  period: 0.9,
  warning: 1.8,
  cycle: 11,
  stampRadius,
  need: 3,
  open: 3.6,
  perfect: 1.2,
  multiplier: 1.9,
  dropWarning: 1.2,
  dropPeriod: 1.5,
} as const;
const ticks = (seconds: number) => Math.round(seconds * HZ);
const beatTicks = ticks(conductorRules.period);
type Life = { id: number; at: number; until: number };
type Step = { lane: number; center: Vec };
type Count = Life & {
  kind: 'endless-count';
  stage: ConductorStage;
  order: Step[];
  first: number;
  index: number;
  mask: number;
  arrive: number;
  landing: Vec;
  finish: Vec;
};
type Drop = Life & {
  kind: 'endless-spotlight';
  center: Vec;
  radius: number;
  strike: number;
  remaining: number;
};
type Rest = Life & { kind: 'endless-ovation'; perfect: boolean };
export type ConductorCue = Count | Drop | Rest;
export type ConductorSound =
  | 'conductor-lift'
  | 'conductor-stamp'
  | 'conductor-miss'
  | 'conductor-rest'
  | 'conductor-point'
  | 'conductor-drop';

type Pattern = readonly [number[], number[]];
// Each move is to a neighbour. The second row moves the circle along its own lane.
// Mirroring the whole sequence can put its first circle nearer the chosen survivor.
const forms: Record<'normal' | 'brutal' | 'crazed', Pattern[]> = {
  normal: [
    [
      [1, 2, 1, 2],
      [0, 0, 0, 0],
    ],
    [
      [1, 0, 1, 2],
      [0, 0, 0, 0],
    ],
    [
      [0, 1, 2, 3],
      [0, 0, 0, 0],
    ],
  ],
  brutal: [
    [
      [1, 2, 3, 2],
      [0, 12, 12, 0],
    ],
    [
      [0, 1, 2, 1],
      [0, 0, 16, -16],
    ],
    [
      [1, 0, 1, 0],
      [14, 0, -14, 0],
    ],
    [
      [0, 1, 2, 3],
      [-16, 16, -16, 16],
    ],
  ],
  crazed: [
    [
      [1, 2, 1, 0],
      [18, -18, 0, 18],
    ],
    [
      [0, 1, 0, 1],
      [-18, -18, 18, 18],
    ],
    [
      [1, 2, 1, 2],
      [-18, 18, 18, -18],
    ],
    [
      [1, 0, 1, 2],
      [-18, 18, -18, 18],
    ],
  ],
};
const point = ({ x, y }: Vec) => ({ x, y });
function human(p: SignatureContext['targets'][number]) {
  return (
    !p.id.startsWith('retinue:') &&
    !p.id.startsWith('decoy:') &&
    (!('connected' in p) || p.connected === true)
  );
}
function visible(c: SignatureContext) {
  return c.targets.filter((p) => human(p) && (!c.aimTargets || c.aimTargets.some((a) => a.id === p.id)));
}
export function conductorHits(s: ConductorStage, safe: number, from: Vec, to: Vec) {
  for (let lane = 0; lane < 4; lane++)
    if (lane !== safe && segmentRect(from, to, keyBox(s, lane), 9) !== null) return true;
  return false;
}
export function countStamps(mask: number) {
  return (mask & 1) + ((mask >> 1) & 1) + ((mask >> 2) & 1) + ((mask >> 3) & 1);
}

// The ordinary print solver covers most of the floor. At a tight corner
// a smaller disk just inside the wall keeps the warning and a dry exit together.
export function batonSpot(
  f: Pick<SignatureContext, 'bounds' | 'obstacles' | 'hazardCircles'>,
  p: Vec,
  radius: number,
) {
  if (!clearCaliperFloor(f, p, p, 9)) return;
  const easy = caliperPrint(f, p, [], radius);
  const walk = (exit: Vec) =>
    clearCaliperFloor(f, p, exit, 9) &&
    distance(moveBody(p, { x: exit.x - p.x, y: exit.y - p.y }, 9, f.obstacles), exit) < 0.0001;
  if (easy && walk(easy.exit)) return easy;
  if (easy) {
    for (let i = 1; i < 32; i++) {
      const angle = (i * Math.PI) / 16;
      const exit = { x: p.x + Math.cos(angle) * 108, y: p.y + Math.sin(angle) * 108 };
      if (distance(exit, easy) > easy.radius + 20 && walk(exit)) return { ...easy, exit };
    }
  }
  for (let i = 0; i < 32; i++) {
    const angle = (i * Math.PI) / 16;
    const along = (d: number) => ({ x: p.x + Math.cos(angle) * d, y: p.y + Math.sin(angle) * d });
    const center = along(15),
      exit = along(66);
    if (clearCaliperFloor(f, center, center, 18.3) && walk(exit))
      return { ...center, radius: 18, exit, origin: point(p) };
  }
  // Some cover corridors are only wide enough for one survivor.
  for (const radius of [15, 12, 8]) {
    if (!clearCaliperFloor(f, p, p, radius + 0.25)) continue;
    for (let i = 0; i < 32; i++) {
      const angle = (i * Math.PI) / 16,
        d = radius + 26;
      const exit = { x: p.x + Math.cos(angle) * d, y: p.y + Math.sin(angle) * d };
      if (walk(exit)) return { ...point(p), radius, exit, origin: point(p) };
    }
  }
}

export class ZeroHourConductor {
  private count?: Count;
  private drop?: Drop;
  private rest?: Rest;
  private turn = 0;
  private focus = '';
  private pending = 0;
  private nextDrop = 0;
  private dropRadius = 0;
  private arrived = false;
  nextSignatureAt = 0;

  get busy() {
    return !!(this.count || this.drop || this.rest || this.pending);
  }
  reset(encounter = false) {
    this.count = this.drop = this.rest = undefined;
    this.pending = this.nextDrop = this.nextSignatureAt = 0;
    this.focus = '';
    this.arrived = false;
    if (encounter) this.turn = 0;
  }
  interrupt(tick: number) {
    const reward = this.rest;
    this.reset();
    if (reward && tick < reward.until) {
      this.rest = reward;
      this.nextSignatureAt = reward.until;
    }
  }
  multiplier(now: number) {
    return this.rest && this.rest.at <= now && now < this.rest.until ? conductorRules.multiplier : 1;
  }
  cues(): ConductorCue[] {
    const out: ConductorCue[] = [],
      q = this.count;
    if (q)
      out.push({
        ...q,
        stage: { ...q.stage, center: point(q.stage.center) },
        order: q.order.map((s) => ({ lane: s.lane, center: point(s.center) })),
        landing: point(q.landing),
        finish: point(q.finish),
      });
    if (this.drop) out.push({ ...this.drop, center: point(this.drop.center) });
    if (this.rest) out.push({ ...this.rest });
    return out;
  }

  cast(c: SignatureContext) {
    if (c.paused || this.busy) return;
    const actors = visible(c);
    const variant = c.variant ?? (c.brutal ? 'brutal' : 'normal');
    const patterns = forms[variant];
    const [lanes, offsets] = patterns[Math.min(c.phase, patterns.length - 1)];
    this.nextSignatureAt = c.tick + ticks(0.5);
    for (let i = 0; i < actors.length; i++) {
      const target = actors[(this.turn + i) % actors.length];
      const plan = conductorStage(c, target, this.turn, lanes[0], offsets[0]);
      if (!plan) continue;
      this.focus = target.id;
      this.turn++;
      // At base Tank speed, budget for reaction and an optional 32 px step off the circle.
      const lead = Math.max(
        ticks(conductorRules.warning),
        ticks(0.5) + Math.ceil(((plan.approach + 32) * HZ) / 180),
      );
      const first = c.tick + lead;
      const order = lanes.map((n, i) => {
        const lane = plan.flip ? 3 - n : n;
        return { lane, center: keyPoint(plan.stage, lane, offsets[i]) };
      });
      this.count = {
        kind: 'endless-count',
        id: c.id(),
        at: c.tick,
        until: first + beatTicks * 3 + ticks(0.3),
        stage: plan.stage,
        order,
        first,
        index: 0,
        mask: 0,
        arrive: c.tick + beatTicks,
        landing: plan.arrival,
        finish: plan.finish,
      };
      this.arrived = false;
      this.dropRadius = variant === 'normal' ? 66 : variant === 'brutal' ? 74 : 80;
      this.nextSignatureAt = first + ticks(conductorRules.cycle - conductorRules.warning);
      c.cueSound?.('conductor-lift');
      return;
    }
  }

  private move(c: SignatureContext, q: Count) {
    if (c.tick < q.arrive) return;
    if (!this.arrived) {
      c.relocateBoss?.(q.landing);
      this.arrived = true;
    }
    const t = Math.min(1, (c.tick - q.arrive) / (q.first + beatTicks * 3 - q.arrive));
    const u = t * t * (3 - 2 * t);
    c.boss.x = q.landing.x + (q.finish.x - q.landing.x) * u;
    c.boss.y = q.landing.y + (q.finish.y - q.landing.y) * u;
  }

  private strike(c: SignatureContext, q: Count) {
    const step = q.order[q.index];
    let earned = false;
    for (const p of c.targets) {
      const old = { x: p.oldX, y: p.oldY };
      if (conductorHits(q.stage, step.lane, old, p)) c.damage(p.id, 14 * c.damageScale, 'direct');
      else if (human(p) && distance(p, step.center) <= stampRadius) earned = true;
    }
    if (earned) q.mask |= 1 << q.index;
    q.index++;
    c.cueSound?.(earned ? 'conductor-stamp' : 'conductor-miss');
    if (q.index !== 4) return;
    const n = countStamps(q.mask);
    if (n >= conductorRules.need) {
      const perfect = n === 4;
      this.rest = {
        kind: 'endless-ovation',
        id: c.id(),
        at: c.tick,
        perfect,
        until: c.tick + ticks(conductorRules.open + (perfect ? conductorRules.perfect : 0)),
      };
      c.cueSound?.('conductor-rest');
    } else {
      this.pending = 4 - n;
      this.nextDrop = q.until;
    }
  }

  private aim(c: SignatureContext) {
    const targets = visible(c),
      start = targets.findIndex((p) => p.id === this.focus);
    this.pending--;
    this.nextDrop = c.tick + ticks(conductorRules.dropPeriod);
    for (let i = 0; i < targets.length; i++) {
      const p = targets[(start + 1 + i) % targets.length];
      const spot = batonSpot(c, p, this.dropRadius);
      if (!spot) continue;
      this.focus = p.id;
      this.drop = {
        kind: 'endless-spotlight',
        id: c.id(),
        at: c.tick,
        until: this.nextDrop,
        strike: c.tick + ticks(conductorRules.dropWarning),
        center: point(spot),
        radius: spot.radius,
        remaining: this.pending,
      };
      c.cueSound?.('conductor-point');
      return;
    }
  }

  step(c: SignatureContext) {
    if (c.paused) return;
    const now = c.tick;
    if (this.rest && now >= this.rest.until) this.rest = undefined;
    const q = this.count;
    if (q) {
      this.move(c, q);
      if (q.index < 4 && now === q.first + beatTicks * q.index) this.strike(c, q);
      if (now >= q.until) this.count = undefined;
    }
    if (this.drop && now >= this.drop.until) this.drop = undefined;
    if (this.pending && now >= this.nextDrop) this.aim(c);
    const d = this.drop;
    if (d && now === d.strike) {
      c.cueSound?.('conductor-drop');
      for (const p of c.targets)
        if (segmentCircle({ x: p.oldX, y: p.oldY }, p, d.center, d.radius + 9) !== null)
          c.damage(p.id, 22 * c.damageScale, 'direct');
    }
  }
}
