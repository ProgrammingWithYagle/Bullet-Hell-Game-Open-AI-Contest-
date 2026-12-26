import { clearCaliperFloor } from './anatomist-floor.ts';
import type { SignatureContext } from './boss-director.ts';
import { distance, segmentCircle } from './geometry.ts';
import { ribOffsets, ribRadius, spineCircuit, spineContact, spineLash, spineOffsets, spinePoint, spineRadius,
  spineRib, spineShape, type LeviathanLane, type RibIndex } from './leviathan-floor.ts';
import { DT, HZ, type BossVariant, type Vec } from './protocol.ts';
import type { RaidProp } from './raid-director.ts';

type Clock = { id: number; at: number; until: number };
type LashStyle = 'stroke' | 'rake' | 'reply' | 'tail';
type Spine = Clock & { kind: 'raid-leviathan'; style: 'spine'; points: Vec[]; next: Vec;
  bodyRadius: number; centerRadius: number; dangerAt: number; dangerUntil: number; speed: number };
type Lash = Clock & LeviathanLane & { kind: 'raid-leviathan'; style: LashStyle; warnAt: number;
  anchor: Vec; rib: RibIndex; cancelled: boolean };
type Opening = Clock & Vec & { kind: 'raid-leviathan'; style: 'opening'; radius: number; multiplier: number };
export type LeviathanCue = Spine | Lash | Opening;
export type LeviathanSound = 'leviathan-lift' | 'leviathan-stroke' | 'leviathan-split' | 'leviathan-casket' | 'leviathan-tail';

type Exposure = { prop: RaidProp; openAt: number; closeAt: number; style: LashStyle; warned: boolean };
type Followup = { at: number; style: 'reply' | 'tail'; rib: RibIndex; warned: boolean };
type Strike = { cue: Lash; targets: Set<string>; emitted: boolean };
type Crossing = { openingId: number; phase: number; form: BossVariant; speed: number; until: number;
  ribs: Exposure[]; replies: Followup[]; struck: Set<string>; split: Set<number>; strikes: Strike[] };

const tick = (seconds: number) => Math.ceil(seconds * HZ);
const position = ({ x, y }: Vec): Vec => ({ x, y });
const phases = [
  { order: [0, 1, 2], speed: 73, exposure: 2.95, rake: -1 },
  { order: [2, 1, 0], speed: 82, exposure: 2.75, rake: 1 },
  { order: [1, 0, 2], speed: 91, exposure: 2.55, rake: 0 },
  { order: [2, 0, 1], speed: 103, exposure: 2.4, rake: 2 },
] as const;
export const leviathanRules = {
  warningSeconds: 1.6, ribRadius, weakTransfer: 1.5, platedMultiplier: .72,
  splitHealth: 52, openingSeconds: 3.1, openingMultiplier: 1.5, advancedOpeningMultiplier: 1.65,
  bodyDamage: 17, strokeDamage: 18, tailDamage: 23, playerRadius: 9,
} as const;

export class OssuaryLeviathan {
  private circuit?: NonNullable<ReturnType<typeof spineCircuit>>;
  private body?: Spine;
  private crossing?: Crossing;
  private opening?: Opening;
  private breakNote = false;
  private openingNote = false;

  reset(encounter: boolean) {
    this.crossing = this.opening = undefined;
    this.breakNote = this.openingNote = false;
    if (encounter) this.circuit = this.body = undefined;
    else if (this.body) this.body.dangerAt = this.body.dangerUntil = 0;
  }

  prepare(c: SignatureContext) {
    if (this.circuit) return;
    const target = c.targets[0] ?? c.boss;
    this.circuit = spineCircuit(c, target);
    if (!this.circuit) return;
    const { route, station } = this.circuit;
    const points = spineShape(route, station);
    const center = points[4];
    if (c.relocateBoss) c.relocateBoss(center);
    else Object.assign(c.boss, center);
    this.body = { kind: 'raid-leviathan', style: 'spine', id: c.id(), at: c.tick, until: 1e12,
      points, next: spinePoint(route, station + 148), bodyRadius: spineRadius, centerRadius: c.radius,
      dangerAt: 0, dangerUntil: 0, speed: 0 };
  }

  busy(now: number) {
    return !!this.crossing && now < this.crossing.until || !!this.opening && now < this.opening.until;
  }

  cues(now: number): (LeviathanCue | RaidProp)[] {
    return [
      ...(this.body ? [this.body] : []),
      ...(this.crossing?.ribs.map(rib => rib.prop) ?? []),
      ...(this.crossing?.strikes.map(strike => strike.cue).filter(cue => now < cue.until) ?? []),
      ...(this.opening && now < this.opening.until ? [this.opening] : []),
    ];
  }

  weakPoints() {
    return this.crossing?.ribs.map(rib => rib.prop).filter(prop => prop.active && prop.health > 0) ?? [];
  }

  bodyMultiplier(now: number) {
    return this.opening && now < this.opening.until ? this.opening.multiplier : leviathanRules.platedMultiplier;
  }

  begin(c: SignatureContext) {
    this.prepare(c);
    if (!this.body || !this.circuit || this.busy(c.tick)) return c.tick + HZ;
    const { route, station } = this.circuit;
    const phase = Math.min(phases.length - 1, c.phase);
    const design = phases[phase];
    const form = c.variant ?? (c.brutal ? 'brutal' : 'normal');
    const members = c.livingParticipants ?? c.targets.length;
    const maxHealth = Math.ceil(leviathanRules.splitHealth * (form === 'normal' ? 1 : 1.25) *
      (1 + Math.min(1.7, .28 * Math.max(0, members - 1))));
    const first = c.tick + tick(leviathanRules.warningSeconds);
    const time = tick(design.exposure - (form === 'crazed' ? .12 : 0));
    const afterRibs = first + design.order.length * time;
    const replies: Followup[] = [];
    if (form !== 'normal') replies.push({ at: afterRibs + tick(.95), style: 'reply', rib: design.order[2], warned: false });
    if (form === 'crazed') replies.push({ at: afterRibs + tick(2.65), style: 'tail', rib: 2, warned: false });
    const until = (replies.at(-1)?.at ?? afterRibs) + tick(.82);
    const ribs = design.order.map((index, beat) => {
      const p = spineRib(route, station, index);
      const openAt = first + beat * time;
      const closeAt = openAt + time;
      const prop: RaidProp = { kind: 'raid-prop', role: 'rib', id: c.id(), index, ...p, oldX: p.x, oldY: p.y,
        at: openAt, until, radius: leviathanRules.ribRadius, health: maxHealth, maxHealth, active: false,
        interrupt: maxHealth, maximumInterrupt: maxHealth };
      return { prop, openAt, closeAt, style: beat === design.rake ? 'rake' as const : 'stroke' as const, warned: false };
    });
    const speed = design.speed * Math.min(1.2, Math.max(.81, c.movementSpeedScale ?? 1)) * (form === 'crazed' ? 1.09 : 1);
    this.crossing = { openingId: c.id(), phase, form, speed, until, ribs, replies, split: new Set(), struck: new Set(), strikes: [] };
    this.body.dangerAt = first;
    this.body.dangerUntil = afterRibs;
    c.cueSound?.('leviathan-lift');
    return until + tick(form === 'normal' ? 1.15 : .83);
  }

  hit(id: number, amount: number, now: number) {
    const cross = this.crossing;
    const prop = this.weakPoints().find(p => p.id === id);
    if (!cross || !prop) return 0;
    const damage = Math.min(prop.health, Math.max(0, amount));
    prop.health -= damage;
    prop.interrupt = prop.health;
    if (prop.health > 0) return damage;
    prop.active = false;
    cross.split.add(prop.index);
    for (const { cue } of cross.strikes) if (cue.rib === prop.index && cue.style !== 'tail' && now < cue.at) cue.cancelled = true;
    this.breakNote = true;
    if (cross.split.size === 2 && this.body) {
      const radius = this.body.centerRadius;
      this.opening = { kind: 'raid-leviathan', style: 'opening', id: cross.openingId, ...this.body.points[4], at: now,
        until: now + tick(leviathanRules.openingSeconds), radius,
        multiplier: cross.form === 'normal' ? leviathanRules.openingMultiplier : leviathanRules.advancedOpeningMultiplier };
      this.openingNote = true;
    }
    return damage;
  }

  private move(c: SignatureContext, body: Spine, speed: number) {
    const { route, station } = this.circuit!;
    const next = station + speed * DT;
    const points = spineShape(route, next);
    const legal = points.every((p, i) => clearCaliperFloor(c, body.points[i], p, i === 4 ? c.radius : spineRadius) &&
      (i === 0 || clearCaliperFloor(c, points[i - 1], p, spineRadius)));
    body.speed = legal ? speed : 0;
    if (!legal) return;
    this.circuit!.station = next % route.length;
    body.points = points;
    body.next = spinePoint(route, next + 148);
    Object.assign(c.boss, points[4]);
  }

  private warn(c: SignatureContext, cross: Crossing, rib: RibIndex, at: number, style: LashStyle) {
    const { route, station } = this.circuit!;
    // At release there have been exactly this many completed movement ticks.
    const releaseStation = station + cross.speed * DT * (at - c.tick);
    const offset = style === 'tail' ? spineOffsets[0] : ribOffsets[rib];
    const anchor = style === 'tail' ? spinePoint(route, releaseStation + offset) : spineRib(route, releaseStation, rib);
    const before = spinePoint(route, releaseStation + offset - 6), after = spinePoint(route, releaseStation + offset + 6);
    const facing = Math.atan2(after.y - before.y, after.x - before.x);
    const candidates = [...(c.aimTargets?.length ? c.aimTargets : c.targets)].sort((a, b) => distance(a, anchor) - distance(b, anchor));
    const target = candidates[0] ?? spinePoint(route, releaseStation + 201);
    const bearing = Math.atan2(target.y - anchor.y, target.x - anchor.x);
    const heading = style === 'stroke' ? bearing : facing + (style === 'reply' ? Math.PI : Math.PI / 2);
    const radius = style === 'stroke' ? 18 + 2 * cross.phase : style === 'tail' ? 29 : 24;
    const spread = style === 'tail' ? 130 : style === 'rake' ? 121 : 104;
    const spinesWhileLive = [0, 7, 13].map(age => spineShape(route, releaseStation + age * cross.speed * DT));
    const lane = spineLash(c, anchor, heading, target, radius, spread, spinesWhileLive);
    if (!lane) return;
    const cue: Lash = { kind: 'raid-leviathan', style, id: c.id(), at, until: at + tick(.44), warnAt: c.tick,
      ...lane, anchor, rib, cancelled: style !== 'tail' && cross.split.has(rib) };
    cross.strikes.push({ cue, targets: new Set(), emitted: false });
    c.cueSound?.(style === 'tail' ? 'leviathan-tail' : 'leviathan-lift');
  }

  private release(c: SignatureContext, cross: Crossing, body: Spine, strike: Strike) {
    const { cue, targets } = strike;
    if (c.tick < cue.at || c.tick >= cue.until || cue.cancelled) return;
    if (!strike.emitted) {
      const { route, station } = this.circuit!;
      const real = cue.style === 'tail' ? body.points[0] : spineRib(route, station, cue.rib);
      if (distance(real, cue.anchor) > 9) { cue.cancelled = true; return; }
      strike.emitted = true;
      c.cueSound?.('leviathan-stroke');
    }
    if (!clearCaliperFloor(c, cue.from, cue.to, cue.radius)) { cue.cancelled = true; return; }
    const damage = cue.style === 'tail' ? leviathanRules.tailDamage : leviathanRules.strokeDamage + 2 * cross.phase;
    for (const player of c.targets) {
      if (!targets.has(player.id) && spineContact({ x: player.oldX, y: player.oldY }, player, cue.from, cue.to, cue.radius)) {
        targets.add(player.id);
        c.damage(player.id, damage * c.damageScale, 'direct');
      }
    }
  }

  step(c: SignatureContext) {
    if (!this.body) return;
    const body = this.body, now = c.tick;
    if (this.crossing && now >= this.crossing.until) this.crossing = undefined;
    if (this.opening && now >= this.opening.until) this.opening = undefined;
    const cross = this.crossing;
    this.move(c, body, cross?.speed ?? 54);
    if (this.breakNote) c.cueSound?.('leviathan-split');
    if (this.openingNote) c.cueSound?.('leviathan-casket');
    this.breakNote = this.openingNote = false;
    if (this.opening) Object.assign(this.opening, position(c.boss));
    if (!cross) return;

    const { route, station } = this.circuit!;
    for (const rib of cross.ribs) {
      const { prop } = rib;
      const p = spineRib(route, station, prop.index as RibIndex);
      Object.assign(prop, { oldX: prop.x, oldY: prop.y, ...p, active: prop.health > 0 && now >= rib.openAt && now < rib.closeAt });
      if (!rib.warned && now >= rib.openAt) {
        rib.warned = true;
        this.warn(c, cross, prop.index as RibIndex, rib.closeAt, rib.style);
      }
    }
    for (const reply of cross.replies) if (!reply.warned && now >= reply.at - tick(1.45)) {
      reply.warned = true;
      this.warn(c, cross, reply.rib, reply.at, reply.style);
    }
    for (const strike of cross.strikes) this.release(c, cross, body, strike);

    if (now < body.dangerAt || now >= body.dangerUntil) return;
    for (const target of c.targets) {
      if (cross.struck.has(target.id)) continue;
      const start = { x: target.oldX, y: target.oldY };
      if (segmentCircle(start, target, body.points[4], c.radius + leviathanRules.playerRadius) !== null ||
          body.points.some((p, i) => i > 0 && spineContact(start, target, body.points[i - 1], p, body.bodyRadius))) {
        cross.struck.add(target.id);
        c.damage(target.id, leviathanRules.bodyDamage * c.damageScale, 'direct');
      }
    }
  }
}
