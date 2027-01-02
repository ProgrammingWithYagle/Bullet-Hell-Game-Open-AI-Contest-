import type { SignatureContext } from './boss-director.ts';
import { anatomistBody, caliperPrint, caliperRayEnd, caliperRuling, caliperStride, clearCaliperFloor, type CaliperPrint } from './anatomist-floor.ts';
import { distance, segmentCircle } from './geometry.ts';
import { HZ, type Vec } from './protocol.ts';
import { serviceBeamContact } from './service-director.ts';

export type AnatomistSound = 'caliper-mark' | 'caliper-ruled' | 'caliper-exposed';
type Cue = { kind: 'service-anatomist'; id: number; at: number; until: number };
type Mark = Cue & Vec & { style: 'mark'; bornAt: number; lockAt: number; targetId: string; radius: number; exit?: Vec };
type Ruling = Cue & { style: 'ruling'; bornAt: number; from: Vec; to: Vec; width: number; exit: Vec; reverse: boolean };
type Fan = Cue & Vec & { style: 'fan'; bornAt: number; spokes: { angle: number; to: Vec }[] };
type Stride = Cue & { style: 'stride'; from: Vec; to: Vec };
type Cancelled = Cue & Vec & { style: 'cancelled' };
type Exposed = Cue & Vec & { style: 'exposed'; multiplier: number };
export type AnatomistCue = Mark | Ruling | Fan | Stride | Cancelled | Exposed;
type Target = SignatureContext['targets'][number];
type TrackingMark = Mark & { origin: Vec };
type Form = 'normal' | 'brutal' | 'crazed';
type Step = 'mark' | 'rule' | 'recut';
const ticks = (seconds: number) => Math.ceil(seconds * HZ);
const kind = 'service-anatomist' as const;

export const caliperRules = {
  limit: 2, markRadius: 70, lock: .7, snapWarning: 1.8, rulingWarning: 1.4,
  snapDamage: 16, rulingDamage: 14, active: .23, retreat: 19,
  fanWarning: 1.2, fanRange: 390, fanDamage: 10,
  exposure: 2.8, normalMultiplier: 1.35, advancedMultiplier: 1.55,
} as const;

function afterFirst(form: Form, phase: number): Step[] {
  if (form === 'normal') return phase === 0 ? [] : [phase === 1 ? 'rule' : 'recut'];
  if (form === 'brutal') return phase === 0 ? ['mark'] : phase < 3 ? ['rule', 'mark'] : ['rule', 'mark', 'recut'];
  return phase === 0 ? ['rule', 'mark'] : ['rule', 'mark', 'recut'];
}

const realPlayer = (id: string) => !id.startsWith('decoy:') && !id.startsWith('retinue:');
const connected = (target: Target) => !('connected' in target) || target.connected === true;
const centerPoint = ({ x, y }: Vec) => ({ x, y });

function markContact(c: SignatureContext, target: Target, mark: Mark) {
  const from = { x: target.oldX, y: target.oldY };
  const hit = segmentCircle(from, target, mark, mark.radius + anatomistBody);
  if (hit === null) return false;
  const at = { x: from.x + (target.x - from.x) * hit, y: from.y + (target.y - from.y) * hit };
  return clearCaliperFloor(c, mark, at, 0);
}

export class AnatomistCalipers {
  private marks: TrackingMark[] = [];
  private ruling: Ruling | undefined;
  private fan: (Fan & { speed: number }) | undefined;
  private stride: Stride | undefined;
  private cancelled: Cancelled[] = [];
  private exposure: Exposed | undefined;
  private queue: Step[] = [];
  private locked: Vec[] = [];
  private touched = new Set<string>();
  private qualified = new Set<string>();
  private failed = new Set<string>();
  private nextBeat = 0;
  private turn = 0;
  private phase = 0;
  private form: Form = 'normal';
  private running = false;
  private lockResolved = false;
  nextSignatureAt = 0;
  releaseAt = 0;

  reset(encounter: boolean) {
    this.marks = [];
    this.ruling = this.fan = this.stride = this.exposure = undefined;
    this.cancelled = [];
    this.queue = [];
    this.locked = [];
    this.touched.clear();
    this.qualified.clear();
    this.failed.clear();
    this.running = false;
    this.lockResolved = false;
    this.nextBeat = this.nextSignatureAt = this.releaseAt = 0;
    if (encounter) this.turn = 0;
  }

  occupied(now: number) {
    return this.running || (this.exposure?.until ?? 0) > now || (this.fan?.until ?? 0) > now;
  }

  multiplier(now: number) {
    return this.exposure && now >= this.exposure.at && now < this.exposure.until ? this.exposure.multiplier : 1;
  }

  cues(): AnatomistCue[] {
    const marks = this.marks.map(({ origin, ...mark }) => mark);
    const fixed = [this.ruling, this.stride, this.exposure].filter(cue => cue !== undefined);
    const all: AnatomistCue[] = [...marks, ...this.cancelled, ...fixed];
    if (this.fan) {
      const { speed, ...fan } = this.fan;
      all.push(fan);
    }
    return structuredClone(all);
  }

  cast(c: SignatureContext) {
    if (this.occupied(c.tick)) return;
    this.phase = c.phase;
    this.form = c.variant ?? (c.brutal ? 'brutal' : 'normal');
    this.queue = afterFirst(this.form, this.phase);
    this.locked = [];
    this.qualified.clear();
    this.failed.clear();
    this.running = true;
    this.nextSignatureAt = c.tick + ticks(6.6);
    this.beginMark(c);
  }

  castFan(c: SignatureContext, target: Vec, speed: number) {
    if (this.occupied(c.tick) || speed <= 0) return false;
    const origin = centerPoint(c.boss);
    const heading = Math.atan2(target.y - origin.y, target.x - origin.x);
    const spokes = Array.from({ length: 5 }, (_, n) => {
      const angle = heading + (n - 2) * .23;
      const to = caliperRayEnd(c, origin, angle, caliperRules.fanRange, 5);
      return { angle, to };
    }).filter(shot => distance(origin, shot.to) >= 20);
    if (!spokes.length) return false;
    const at = c.tick + ticks(caliperRules.fanWarning);
    // Keep the next mark clear until every length-limited shot has expired.
    const until = at + Math.ceil(Math.max(...spokes.map(shot => distance(origin, shot.to))) / speed * HZ) + 1;
    this.fan = { kind, style: 'fan', id: c.id(), ...origin, bornAt: c.tick, at, until, spokes, speed };
    this.releaseAt = at;
    c.warn?.();
    return true;
  }

  private beginMark(c: SignatureContext) {
    const { tick } = c, aim = c.aimTargets ?? c.targets;
    const chosen: Target[] = [];
    const turn = this.turn++;
    for (let n = 0; n < aim.length && chosen.length < caliperRules.limit; n++) {
      const target = aim[(turn + n) % aim.length];
      if (connected(target) && chosen.every(mark => distance(mark, target) > 126)) chosen.push(target);
    }
    const lockAt = tick + ticks(caliperRules.lock);
    this.releaseAt = tick + ticks(caliperRules.snapWarning);
    this.nextBeat = this.releaseAt + ticks(caliperRules.active);
    this.lockResolved = false;
    this.touched.clear();
    const prints: CaliperPrint[] = [];
    for (const target of chosen) {
      const mark = caliperPrint(c, target, prints, caliperRules.markRadius);
      if (mark) prints.push(mark);
      this.marks.push({ kind, style: 'mark', id: c.id(), targetId: target.id, ...centerPoint(mark ?? target),
        origin: centerPoint(target), radius: mark?.radius ?? 0, exit: mark?.exit,
        bornAt: tick, lockAt, at: this.releaseAt, until: this.nextBeat });
    }
    if (chosen.length) c.cueSound?.('caliper-mark');
    if (!chosen.length) return;
    const to = caliperStride(c, chosen[0], turn);
    if (to) {
      const from = centerPoint(c.boss);
      const at = tick + ticks(.12);
      const speed = (this.phase === 0 ? 87 : 108) * Math.min(c.movementSpeedScale ?? 1, 1.21);
      this.stride = { kind, style: 'stride', id: c.id(), from, to, at,
        until: at + Math.ceil(distance(from, to) / speed * HZ) };
    }
  }

  private updateMarks(c: SignatureContext) {
    const { tick } = c;
    const aim = c.aimTargets ?? c.targets;
    const settled: CaliperPrint[] = [];
    for (const mark of this.marks) {
      const target = aim.find(candidate => candidate.id === mark.targetId && connected(candidate));
      if (target) mark.origin = centerPoint(target);
      const geometry = caliperPrint(c, mark.origin, settled, caliperRules.markRadius);
      if (geometry) settled.push(geometry);
      Object.assign(mark, centerPoint(geometry ?? mark.origin), { radius: geometry?.radius ?? 0, exit: geometry?.exit });
    }
    if (!this.marks.length || tick < this.marks[0].lockAt) return;
    this.lockResolved = true;
    this.cancelled = this.marks.filter(mark => mark.radius === 0).map(mark =>
      ({ kind, style: 'cancelled', id: mark.id, ...centerPoint(mark), at: tick, until: mark.at }));
    this.marks = this.marks.filter(mark => mark.radius > 0);
    this.locked = this.marks.map(centerPoint);
  }

  private beginRuling(c: SignatureContext, step: 'rule' | 'recut') {
    for (const center of step === 'recut' ? this.locked.toReversed() : this.locked) {
      const reverse = step === 'recut';
      const direction = Math.atan2(center.y - c.boss.y, center.x - c.boss.x) + (reverse ? Math.PI / 2 : 0);
      const lane = caliperRuling(c, center, direction, reverse ? 220 : 163);
      if (!lane) continue;
      this.releaseAt = c.tick + ticks(caliperRules.rulingWarning);
      this.nextBeat = this.releaseAt + ticks(caliperRules.active);
      this.ruling = { kind, style: 'ruling', id: c.id(), ...lane, bornAt: c.tick, at: this.releaseAt,
        until: this.nextBeat, reverse };
      this.touched.clear();
      c.cueSound?.('caliper-ruled');
      return true;
    }
    return false;
  }

  private finishMarks(c: SignatureContext) {
    for (const mark of this.marks) {
      if (!realPlayer(mark.targetId)) continue;
      const target = c.targets.find(p => p.id === mark.targetId && connected(p));
      if (target && !this.touched.has(target.id) && distance(target, mark) >= mark.radius + anatomistBody + caliperRules.retreat)
        this.qualified.add(target.id);
      else this.failed.add(mark.targetId);
    }
    this.marks = [];
  }

  private finish(c: SignatureContext) {
    this.running = false;
    if (!c.targets.some(target => this.qualified.has(target.id) && !this.failed.has(target.id) && connected(target))) return;
    this.exposure = { kind, style: 'exposed', id: c.id(), ...centerPoint(c.boss), at: c.tick,
      until: c.tick + ticks(caliperRules.exposure),
      multiplier: this.form === 'normal' ? caliperRules.normalMultiplier : caliperRules.advancedMultiplier };
    this.nextSignatureAt = Math.max(this.nextSignatureAt, this.exposure.until + ticks(.4));
    c.cueSound?.('caliper-exposed');
  }

  step(c: SignatureContext) {
    if (c.paused) return;
    const { tick } = c;
    const fan = this.fan;
    if (fan && tick === fan.at) {
      for (const shot of fan.spokes) c.emitHostile?.(fan, shot.angle, fan.speed,
        caliperRules.fanDamage * c.damageScale, 5, distance(fan, shot.to));
    }
    if (fan && tick >= fan.until) this.fan = undefined;
    const stride = this.stride;
    if (stride && tick >= stride.at) {
      const progress = Math.min(1, (tick - stride.at + 1) / (stride.until - stride.at));
      const point = { x: stride.from.x + (stride.to.x - stride.from.x) * progress,
        y: stride.from.y + (stride.to.y - stride.from.y) * progress };
      if (clearCaliperFloor(c, c.boss, point, c.radius)) Object.assign(c.boss, point);
      else this.stride = undefined;
      if (tick + 1 >= stride.until) this.stride = undefined;
    }
    if (this.exposure && tick >= this.exposure.until) this.exposure = undefined;
    this.cancelled = this.cancelled.filter(cue => tick < cue.until);
    if (!this.running) return;
    if (!this.lockResolved && this.marks.length) this.updateMarks(c);

    if (this.releaseAt <= tick && tick < this.nextBeat) {
      const ruling = this.ruling;
      const beam = ruling && { x1: ruling.from.x, y1: ruling.from.y, x2: ruling.to.x, y2: ruling.to.y, width: ruling.width };
      const bodies = [...c.targets, ...(c.aimTargets ?? []).filter(target => target.id.startsWith('decoy:'))];
      for (const target of bodies) {
        if (this.touched.has(target.id)) continue;
        const hit = beam ? serviceBeamContact({ x: target.oldX, y: target.oldY }, target, beam) :
          this.marks.some(mark => markContact(c, target, mark));
        if (!hit) continue;
        this.touched.add(target.id);
        if (realPlayer(target.id)) this.failed.add(target.id);
        c.damage(target.id, (ruling ? caliperRules.rulingDamage : caliperRules.snapDamage) * c.damageScale);
      }
    }
    if (tick < this.nextBeat) return;
    this.finishMarks(c);
    this.ruling = undefined;
    while (this.queue.length) {
      const step = this.queue.shift()!;
      if (step === 'mark') { this.beginMark(c); return; }
      if (this.beginRuling(c, step)) return;
    }
    this.finish(c);
  }
}
