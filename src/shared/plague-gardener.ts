import type { SignatureContext } from './boss-director.ts';
import { clearGardenFloor, gardenBranch, gardenerBody, gardenPlant, gardenPod, gardenStride, type GardenLane } from './garden-floor.ts';
import { distance, segmentCircle } from './geometry.ts';
import { HZ, type Vec } from './protocol.ts';
import { serviceBeamContact } from './service-director.ts';

type Clock = { id: number; at: number; until: number };
export type GardenRoot = Clock & Vec & { kind: 'service-garden-root'; radius: number; health: number; maxHealth: number; index: number };
type Vine = Clock & GardenLane & { kind: 'service-garden-vine'; rootId: number; bornAt: number;
  style: 'row' | 'fork' | 'return'; cutAt: number; safeUntil: number; pruned: boolean };
type GrowingVine = Vine & { cycle: number };
type Pod = Clock & Vec & { kind: 'service-garden-spore'; bornAt: number; radius: number; escape: Vec };
type Stride = Clock & { kind: 'service-garden-walk'; from: Vec; to: Vec };
type Bloom = Clock & Vec & { kind: 'service-garden-bloom'; multiplier: number };
export type GardenCue = GardenRoot | Vine | Pod | Stride | Bloom;
export type GardenSound = 'garden-growth' | 'garden-prune' | 'garden-pod';
type Beat = 'row' | 'fork' | 'return' | 'pod';
const ticks = (seconds: number) => Math.ceil(HZ * seconds);
const realPlayer = (id: string) => !id.startsWith('retinue:') && !id.startsWith('decoy:');
const center = ({ x, y }: Vec) => ({ x, y });
const peers = (c: SignatureContext) => (c.aimTargets ?? c.targets).filter(p => !('connected' in p) || p.connected === true);

export const gardenRules = {
  roots: 2, rootRadius: 24, rootHealth: 70, vineWarning: 1.6, branchWarning: 1.45,
  vineSeconds: .8, podWarning: 1.7, podSeconds: .42, vineDamage: 13, podDamage: 16,
  heal: 10, prunedSeconds: 3.7, naturalSeconds: 2.4, bloomSeconds: 2.6, bloomMultiplier: 1.35,
} as const;

function plan(c: SignatureContext): Beat[] {
  const { phase, brutal, variant } = c;
  if (variant === 'crazed') {
    if (!phase) return ['row', 'fork', 'pod', 'row'];
    return phase === 3 ? ['row', 'pod', 'fork', 'row', 'return'] : ['row', 'fork', 'row', 'pod', 'return'];
  }
  if (brutal) {
    if (!phase) return ['row', 'row', 'fork'];
    if (phase === 1) return ['row', 'fork', 'row'];
    return phase === 2 ? ['row', 'fork', 'pod', 'row'] : ['row', 'fork', 'pod', 'row', 'return'];
  }
  if (!phase) return ['row'];
  return phase === 1 ? ['row', 'row', 'fork'] : ['row', 'fork', 'pod', 'row'];
}

export class PlagueGardener {
  private roots: GardenRoot[] = [];
  private lanes = new Map<number, GardenLane>();
  private vines: GrowingVine[] = [];
  private healingWindows = new Map<number, Set<string>>();
  private pod: Pod | undefined;
  private stride: Stride | undefined;
  private bloom: Bloom | undefined;
  private beats: Beat[] = [];
  private crossers = new Set<string>();
  private struck = new Map<number, Set<string>>();
  private sequence = 0;
  private nextBeat = 0;
  private rowCount = 0;
  private rootHealth: number = gardenRules.rootHealth;
  private cycle = false;
  private pruneNotePending = false;
  nextSignatureAt = 0;
  releaseAt = 0;

  reset(encounter: boolean) {
    this.roots = [];
    this.lanes.clear();
    this.vines = [];
    this.healingWindows.clear();
    this.pod = this.stride = this.bloom = undefined;
    this.beats = [];
    this.crossers.clear();
    this.struck.clear();
    this.nextBeat = this.nextSignatureAt = this.releaseAt = 0;
    this.rowCount = 0;
    this.cycle = this.pruneNotePending = false;
    if (encounter) this.sequence = 0;
  }

  occupied(now: number) {
    return this.cycle || (this.bloom?.until ?? 0) > now;
  }

  multiplier(now: number) {
    return this.bloom && this.bloom.at <= now && now < this.bloom.until ? this.bloom.multiplier : 1;
  }

  cues(): GardenCue[] {
    const timed = [this.pod, this.stride, this.bloom].filter(cue => cue !== undefined);
    return structuredClone([...this.roots, ...this.vines.map(({ cycle, ...cue }) => cue), ...timed]);
  }

  weakPoints() { return this.roots.filter(root => root.health > 0); }

  hit(id: number, damage: number, now: number) {
    const root = this.roots.find(candidate => id === candidate.id && candidate.health > 0 && now < candidate.until);
    if (!root) return 0;
    const actual = Math.max(0, Math.min(root.health, damage));
    root.health -= actual;
    if (root.health <= 0) {
      root.until = now + ticks(.32);
      this.pruneNotePending = true;
      for (const vine of this.vines) if (vine.rootId === id && now < vine.until && (!vine.cutAt || now < vine.cutAt)) {
        vine.cutAt = Math.max(1, now);
        vine.safeUntil = now + ticks(gardenRules.prunedSeconds);
        vine.until = vine.safeUntil;
        vine.pruned = true;
      }
    }
    return actual;
  }

  cast(c: SignatureContext) {
    if (this.occupied(c.tick)) return;
    const candidates = peers(c);
    if (!candidates.length) {
      this.nextSignatureAt = c.tick + ticks(1.5);
      return;
    }
    this.cycle = true;
    this.crossers.clear();
    this.rowCount = 0;
    this.rootHealth = gardenRules.rootHealth * (c.brutal ? 1.55 : 1);
    this.beats = plan(c);
    this.nextSignatureAt = c.tick + ticks(c.brutal ? 8.8 : 7.1);
    const turn = this.sequence++;
    const lead = candidates[turn % candidates.length];
    const walkTo = gardenStride(c, lead, turn);
    if (walkTo) {
      const speed = (c.phase === 0 ? 94 : 112) * Math.min(1.22, c.movementSpeedScale ?? 1);
      const from = center(c.boss);
      this.stride = { kind: 'service-garden-walk', id: c.id(), from, to: walkTo, at: c.tick,
        until: c.tick + Math.ceil(distance(from, walkTo) / speed * HZ) };
    }
    this.advanceBeat(c);
  }

  private startVine(c: SignatureContext, root: GardenRoot, lane: GardenLane, style: Vine['style'], natural: boolean) {
    this.releaseAt = c.tick + ticks(style === 'row' ? gardenRules.vineWarning : gardenRules.branchWarning);
    const harmUntil = this.releaseAt + ticks(gardenRules.vineSeconds);
    const safeUntil = natural ? harmUntil + ticks(gardenRules.naturalSeconds) : 0;
    const cycle = this.sequence;
    if (!this.healingWindows.has(cycle)) this.healingWindows.set(cycle, new Set());
    const cue: GrowingVine = { kind: 'service-garden-vine', id: c.id(), ...lane, style, rootId: root.id, bornAt: c.tick,
      at: this.releaseAt, until: safeUntil || harmUntil, cutAt: natural ? harmUntil : 0, safeUntil, pruned: false, cycle };
    this.vines.push(cue);
    this.nextBeat = harmUntil + ticks(.39);
    c.cueSound?.('garden-growth');
  }

  private advanceBeat(c: SignatureContext) {
    const targets = peers(c);
    while (targets.length && this.beats.length) {
      const beat = this.beats.shift()!;
      const target = targets[(this.sequence - 1 + this.rowCount) % targets.length];
      if (beat === 'row') {
        const index = this.rowCount++;
        const heading = Math.atan2(target.y - c.boss.y, target.x - c.boss.x) + (this.sequence % 2 ? .62 : -.62) + index * 1.7;
        const lane = gardenPlant(c, target, heading, this.roots);
        if (!lane) {
          if (index === 0 && !this.beats.includes('pod')) this.beats.unshift('pod');
          continue;
        }
        const root: GardenRoot = { kind: 'service-garden-root', id: c.id(), x: lane.x2, y: lane.y2,
          radius: gardenRules.rootRadius, health: this.rootHealth, maxHealth: this.rootHealth,
          index, at: c.tick, until: c.tick + ticks(15) };
        this.roots.push(root);
        this.lanes.set(root.id, lane);
        this.startVine(c, root, lane, 'row', index === 0);
        return;
      }
      if (beat === 'pod') {
        const location = gardenPod(c, target, this.vines.filter(vine => vine.safeUntil > c.tick));
        if (!location) continue;
        this.releaseAt = c.tick + ticks(gardenRules.podWarning);
        this.pod = { kind: 'service-garden-spore', id: c.id(), ...location, bornAt: c.tick,
          at: this.releaseAt, until: this.releaseAt + ticks(gardenRules.podSeconds) };
        this.nextBeat = this.pod.until + ticks(.38);
        c.cueSound?.('garden-pod');
        return;
      }
      const helpful = this.vines.filter(vine => vine.safeUntil > c.tick);
      const choices = this.weakPoints().toSorted((left, right) => distance(left, target) - distance(right, target));
      for (const root of choices) {
        const base = this.lanes.get(root.id);
        if (!base) continue;
        const lane = gardenBranch(c, root, base, target, beat === 'return');
        if (!lane || helpful.some(vine => serviceBeamContact(lane.escape, lane.escape, vine, gardenerBody))) continue;
        this.startVine(c, root, lane, beat, false);
        return;
      }
    }
    this.cycle = false;
    const { tick } = c;
    this.roots = [];
    this.lanes.clear();
    this.nextSignatureAt = Math.max(this.nextSignatureAt, tick + ticks(1.7), ...this.vines.map(vine => vine.until + 1));
    if (c.targets.some(p => this.crossers.has(p.id) && (!('connected' in p) || p.connected === true))) {
      this.bloom = { kind: 'service-garden-bloom', id: c.id(), ...center(c.boss), at: tick,
        until: tick + ticks(gardenRules.bloomSeconds), multiplier: gardenRules.bloomMultiplier };
      this.nextSignatureAt = Math.max(this.nextSignatureAt, this.bloom.until + ticks(.43));
    }
  }

  private touch(c: SignatureContext, shape: Clock, id: string, damage: number) {
    const touched = this.struck.get(shape.id) ?? new Set();
    if (touched.has(id)) return;
    touched.add(id);
    this.struck.set(shape.id, touched);
    c.damage(id, damage * c.damageScale);
  }

  step(c: SignatureContext) {
    if (c.paused) return;
    const { tick } = c;
    const stride = this.stride;
    if (stride && tick >= stride.at) {
      const ratio = Math.min(1, (tick - stride.at + 1) / (stride.until - stride.at));
      const point = { x: stride.from.x + (stride.to.x - stride.from.x) * ratio,
        y: stride.from.y + (stride.to.y - stride.from.y) * ratio };
      if (clearGardenFloor(c, c.boss, point, c.radius)) Object.assign(c.boss, point);
      else this.stride = undefined;
      if (tick + 1 >= stride.until) this.stride = undefined;
    }
    if (this.pruneNotePending) { this.pruneNotePending = false; c.cueSound?.('garden-prune'); }
    this.roots = this.roots.filter(root => root.until > tick);
    this.vines = this.vines.filter(vine => vine.until > tick);
    if (this.pod && tick >= this.pod.until) this.pod = undefined;
    if (this.bloom && tick >= this.bloom.until) this.bloom = undefined;
    for (const id of this.struck.keys()) if (id !== this.pod?.id && !this.vines.some(vine => id === vine.id)) this.struck.delete(id);
    for (const id of this.lanes.keys()) if (!this.roots.some(root => id === root.id)) this.lanes.delete(id);
    for (const cycle of this.healingWindows.keys()) {
      if ((!this.cycle || cycle !== this.sequence) && !this.vines.some(vine => vine.cycle === cycle)) this.healingWindows.delete(cycle);
    }
    const targets = [...c.targets, ...peers(c).filter(p => p.id.startsWith('decoy:'))];

    for (const vine of this.vines) for (const p of targets) {
      if (vine.cutAt && tick >= vine.cutAt) {
        if (!realPlayer(p.id) || 'connected' in p && p.connected !== true || !serviceBeamContact(p, p, vine, 0)) continue;
        const before = { x: p.oldX, y: p.oldY };
        if (serviceBeamContact(before, before, vine, 0)) continue;
        if (vine.pruned && this.cycle && vine.cycle === this.sequence) this.crossers.add(p.id);
        const healed = this.healingWindows.get(vine.cycle)!;
        if (!healed.has(p.id)) {
          healed.add(p.id);
          c.restore?.(p.id, gardenRules.heal);
        }
      } else if (tick >= vine.at && serviceBeamContact({ x: p.oldX, y: p.oldY }, p, vine, gardenerBody))
        this.touch(c, vine, p.id, gardenRules.vineDamage);
    }
    const pod = this.pod;
    if (pod && tick >= pod.at) for (const p of targets)
      if (segmentCircle({ x: p.oldX, y: p.oldY }, p, pod, pod.radius + gardenerBody) !== null)
        this.touch(c, pod, p.id, gardenRules.podDamage);
    if (this.cycle && tick >= this.nextBeat) this.advanceBeat(c);
  }
}
