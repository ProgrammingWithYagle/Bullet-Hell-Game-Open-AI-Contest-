import type { SignatureContext } from './boss-director.ts';
import { clearFoldFloor, foldedStride, foldRadius, foldVolley, reflectedVelocity, type FoldPath, type FoldSeam } from './folded-floor.ts';
import { distance } from './geometry.ts';
import { HZ, type Shot, type Vec } from './protocol.ts';

export type FoldedSound = 'fold-mark' | 'fold-return' | 'fold-open';
type Timed = { kind: 'endless-folded'; id: number; at: number; until: number };
type Fan = Timed & { style: 'fan'; origin: Vec; bornAt: number; seam?: FoldSeam; flank: Vec; paths: FoldPath[]; beat: number; safeRadius: number };
type Stride = Timed & { style: 'stride'; from: Vec; to: Vec };
type Opening = Timed & Vec & { style: 'opening'; multiplier: number };
export type FoldedCue = Fan | Stride | Opening;
type TrackedFan = Fan & { speed: number; released: boolean; emitted: boolean };
type Bank = { bank: Vec; seam: FoldSeam };
type Flight = { end: Vec; bank?: Bank };
type ShotAdvance = { end: boolean; velocity?: Vec };
type Stage = { lean: number; count: number; across: boolean };
const cueKind = 'endless-folded' as const;
const ticks = (s: number) => Math.ceil(HZ * s);
const center = ({ x, y }: Vec) => ({ x, y });
const human = (id: string) => !id.startsWith('decoy:') && !id.startsWith('retinue:');
const connected = (target: SignatureContext['targets'][number]) => !('connected' in target) || target.connected === true;

export const foldedRules = {
  warning: 1.7, replyWarning: 1.4, radius: foldRadius.shot, refuge: foldRadius.refuge, holdTicks: 12,
  openingSeconds: 2.7, openingMultiplier: 1.35, advanceMultiplier: 1.53,
  damage: 13, launchSpeed: 211,
} as const;

function stages(c: SignatureContext, side: number): Stage[] {
  const lead: Stage = { lean: c.phase ? side * .25 : 0, count: c.phase > 1 || c.brutal ? 7 : 5, across: false };
  const reply: Stage = { lean: -.44 * side, count: c.brutal ? 9 : 7, across: true };
  const answer: Stage = { lean: .52 * side, count: 7, across: true };
  if (c.variant === 'crazed') {
    const angled = { ...lead, lean: side * .4, across: true };
    return c.phase === 0 ? [angled, reply] : [angled, reply, answer];
  }
  if (c.brutal) return c.phase >= 3 ? [lead, reply, answer] : [lead, reply];
  return c.phase === 0 ? [lead] : c.phase === 1 ? [reply] : [lead, reply];
}

export class FoldedMan {
  private shots = new Map<number, Flight>();
  private shelter = new Map<string, { at: number; ticks: number }>();
  private qualified = new Set<string>();
  private fan: TrackedFan | undefined;
  private stride: Stride | undefined;
  private opening: Opening | undefined;
  private queue: Stage[] = [];
  private targetId: string | undefined;
  private walkingFor: Stage | undefined;
  private castCount = 0;
  private beat = 0;
  private sequence = false;
  private nextBeat = 0;
  private advanced = false;
  nextSignatureAt = 0;
  releaseAt = 0;

  reset(encounter: boolean) {
    this.shots.clear();
    this.shelter.clear();
    this.qualified.clear();
    this.fan = this.stride = this.opening = this.walkingFor = undefined;
    this.targetId = undefined;
    this.queue = [];
    this.sequence = false;
    this.nextBeat = this.nextSignatureAt = this.releaseAt = this.beat = 0;
    if (encounter) this.castCount = 0;
  }

  interrupt(now: number) {
    if (this.fan && (!this.fan.emitted || now >= this.fan.until)) this.fan = undefined;
    this.stride = this.walkingFor = this.opening = undefined;
    this.endSequence(now);
    this.releaseAt = 0;
    this.shelter.clear();
    this.qualified.clear();
  }

  private endSequence(now: number) {
    this.sequence = false;
    this.queue = [];
    this.nextSignatureAt = Math.max(this.nextSignatureAt, now + ticks(1.45));
  }

  occupied(now: number) {
    return this.sequence || (this.fan?.until ?? 0) > now || (this.opening?.until ?? 0) > now;
  }

  multiplier(now: number) {
    return this.opening && this.opening.at <= now && now < this.opening.until ? this.opening.multiplier : 1;
  }

  cues(): FoldedCue[] {
    const cues: FoldedCue[] = [];
    if (this.fan) {
      const { speed, released, emitted, ...fan } = this.fan;
      cues.push(fan);
    }
    if (this.stride) cues.push(this.stride);
    if (this.opening) cues.push(this.opening);
    return structuredClone(cues);
  }

  private target(c: SignatureContext) {
    const available = (c.aimTargets ?? c.targets).filter(connected);
    if (!available.length) return;
    const prior = available.findIndex(p => p.id === this.targetId);
    const sequence = this.castCount + this.beat;
    const chosen = prior >= 0 && this.beat === 0 ? available[prior] : available[sequence % available.length];
    this.targetId = chosen.id;
    return chosen;
  }

  cast(c: SignatureContext, selected: Vec) {
    if (this.occupied(c.tick)) return;
    this.qualified.clear();
    this.shelter.clear();
    this.castCount++;
    this.beat = 0;
    this.advanced = c.brutal;
    this.targetId = 'id' in selected && typeof selected.id === 'string' ? selected.id : undefined;
    this.queue = stages(c, this.castCount % 2 ? -1 : 1);
    this.sequence = true;
    this.nextSignatureAt = c.tick + ticks(6.8);
    this.begin(c);
  }

  private begin(c: SignatureContext) {
    const stage = this.queue.shift(), target = this.target(c);
    if (!stage || !target) { this.finish(c); return; }
    const to = foldedStride(c, target, this.castCount + this.beat, stage.across);
    if (to) {
      const from = center(c.boss);
      const speed = (distance(from, target) > 488 ? 166 : this.advanced ? 141 : 118) * Math.min(1.18, c.movementSpeedScale ?? 1);
      this.stride = { kind: cueKind, style: 'stride', id: c.id(), from, to, at: c.tick,
        until: c.tick + Math.ceil(distance(from, to) / speed * HZ) };
      this.walkingFor = stage;
    } else this.mark(c, stage, target);
  }

  private mark(c: SignatureContext, stage: Stage, target: Vec) {
    const origin = center(c.boss);
    const plan = foldVolley(c, origin, target, this.castCount + this.beat, stage.lean, stage.count);
    if (!plan) {
      this.nextBeat = c.tick + ticks(.75);
      this.beat++;
      return;
    }
    const bornAt = c.tick;
    const at = bornAt + ticks(this.beat ? foldedRules.replyWarning : foldedRules.warning);
    const speed = foldedRules.launchSpeed + (this.advanced ? 21 : 0) + this.beat * 10;
    const longest = Math.max(...plan.paths.map(path => path.bank ? distance(origin, path.bank) + distance(path.bank, path.end) : distance(origin, path.end)));
    const until = at + Math.ceil(longest / speed * HZ) + 3;
    this.fan = { kind: cueKind, style: 'fan', id: c.id(), bornAt, at, until, origin, ...plan,
      safeRadius: foldedRules.refuge, beat: this.beat++, speed, released: false, emitted: false };
    this.shelter.clear();
    this.releaseAt = at;
    this.nextBeat = until + ticks(.31);
    c.cueSound?.(this.fan.beat ? 'fold-return' : 'fold-mark');
  }

  private finish(c: SignatureContext) {
    this.endSequence(c.tick);
    if (c.targets.some(target => this.qualified.has(target.id) && connected(target))) {
      this.opening = { kind: cueKind, style: 'opening', id: c.id(), ...center(c.boss), at: c.tick,
        until: c.tick + ticks(foldedRules.openingSeconds),
        multiplier: this.advanced ? foldedRules.advanceMultiplier : foldedRules.openingMultiplier };
      this.nextSignatureAt = Math.max(this.nextSignatureAt, this.opening.until + ticks(.35));
      c.cueSound?.('fold-open');
    }
  }

  private watchShelter(c: SignatureContext, fan: Fan) {
    if (!fan.seam) return;
    const safe = fan.seam.safe;
    for (const target of c.targets) {
      if (!human(target.id) || !connected(target) || distance(target, safe) + foldRadius.survivor > fan.safeRadius) continue;
      const prior = this.shelter.get(target.id);
      const held = prior && prior.at === c.tick - 1 ? prior.ticks + 1 : 1;
      this.shelter.set(target.id, { at: c.tick, ticks: held });
      if (held === foldedRules.holdTicks) this.qualified.add(target.id);
    }
  }

  step(c: SignatureContext) {
    if (c.paused) return;
    const { tick } = c;
    if (this.opening && tick >= this.opening.until) this.opening = undefined;
    if (this.fan && tick >= this.fan.until) this.fan = undefined;
    if (!this.sequence) return;
    const stride = this.stride;
    if (stride && tick >= stride.at) {
      const u = Math.min(1, (tick - stride.at + 1) / (stride.until - stride.at));
      const next = { x: stride.from.x + (stride.to.x - stride.from.x) * u,
        y: stride.from.y + (stride.to.y - stride.from.y) * u };
      const open = clearFoldFloor(c, c.boss, next, c.radius);
      if (open) Object.assign(c.boss, next);
      if (open && tick + 1 < stride.until) return;
      this.stride = undefined;
      const stage = this.walkingFor, target = this.target(c);
      this.walkingFor = undefined;
      if (stage && target) this.mark(c, stage, target);
      else this.finish(c);
      return;
    }
    const fan = this.fan;
    if (fan && tick >= fan.at && tick < fan.until) {
      if (!fan.released) {
        fan.released = true;
        for (const path of fan.paths) {
          const id = c.emitControlled?.(fan.origin, path.angle, fan.speed, foldedRules.damage * c.damageScale, foldedRules.radius);
          if (id !== undefined) {
            fan.emitted = true;
            this.shots.set(id, { end: path.end, bank: path.bank && fan.seam ? { bank: path.bank, seam: fan.seam } : undefined });
          }
        }
      }
      if (fan.emitted) this.watchShelter(c, fan);
    }
    if (tick >= this.nextBeat) this.begin(c);
  }

  /** Limit just this owned shot to its warned route. The game still resolves collisions first. */
  limitShot(shot: Shot, from: Vec, to: Vec): ShotAdvance | undefined {
    if (shot.owner !== 'hostile') return;
    const route = this.shots.get(shot.id);
    if (!route) return;
    const goal = route.bank?.bank ?? route.end;
    if (distance(from, goal) > distance(from, to) + 1e-5) return;
    Object.assign(to, goal);
    if (!route.bank) return { end: true };
    const velocity = reflectedVelocity({ x: shot.vx, y: shot.vy }, route.bank.seam);
    route.bank = undefined;
    return { end: false, velocity };
  }

  forgetShot(id: number) { this.shots.delete(id); }
}
