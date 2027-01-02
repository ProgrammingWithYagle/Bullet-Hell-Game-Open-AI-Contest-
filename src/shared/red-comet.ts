import type { SignatureContext } from './boss-director.ts';
import { distance, segmentCircleXY } from './geometry.ts';
import { HZ, type Vec } from './protocol.ts';
import { cometApproach, cometBodyRoute, cometContact, cometDeployment, cometFloor, planCometReturn, planCometRoute,
  type CometRoute } from './red-comet-floor.ts';

export type CometSound = 'comet-route' | 'comet-dash' | 'comet-cool' | 'comet-open' | 'comet-return';
type Timed = { kind: 'endless-comet'; id: number; at: number; until: number };
type Order = 'dash' | 'return' | 'reserve';
type Dash = Timed & CometRoute & {
  style: Order; index: number; markAt: number; landsAt: number; coolsAt: number;
  laid: Vec; speed: number; radius: number; width: number; cancelled: boolean;
};
type Walk = Timed & CometRoute & { style: 'walk' };
type Refuge = Timed & Vec & { style: 'refuge'; radius: number };
type Dispatch = Timed & Vec & { style: 'dispatch'; lead: number; radius: number; held: number; required: number; earned: boolean };
type Opening = Timed & Vec & { style: 'opening'; multiplier: number };
export type CometCue = Dash | Walk | Refuge | Dispatch | Opening;
type Track = { cue: Dash; damageScale: number; hit: Set<string> };
type Cycle = { variant: 'normal' | 'brutal' | 'crazed'; phase: number; side: number;
  targetId?: string; replies: ('return' | 'reserve')[]; nextReply: number; walkLimit: number; approaches: number };
type Actor = SignatureContext['targets'][number];
const cueKind = 'endless-comet' as const;
const ticks = (seconds: number) => Math.ceil(seconds * HZ);
const point = ({ x, y }: Vec): Vec => ({ x, y });
const eligible = (actor: Actor) => !actor.id.startsWith('retinue:') && !actor.id.startsWith('decoy:') &&
  (!('connected' in actor) || actor.connected === true);
const approachSpeed = 208;

export const cometRules = {
  warning: 1.5, laterWarning: 1.35, replyWarning: 1.35, reserveWarning: 1.6,
  gap: .59, lateGap: .49, trailSeconds: 2.15, cooledTrailSeconds: 2.6,
  dispatchSeconds: 2.5, holdTicks: 15, openingSeconds: 2.9,
  openingMultiplier: 1.42, advancedMultiplier: 1.55,
  speed: 354, phaseSpeed: 18, advanceSpeed: 17, reserveSpeed: 24, maximumSpeed: 440,
  dashDamage: 17, trailDamage: 12, replyDamage: 19, reserveDamage: 21,
} as const;

export class RedComet {
  private walk?: Walk;
  private refuge?: Refuge;
  private dispatch?: Dispatch;
  private opening?: Opening;
  private sequence?: Cycle;
  private rails: Track[] = [];
  private holds = new Map<string, number>();
  private serial = 0;
  nextSignatureAt = 0;

  reset(encounter: boolean) {
    this.walk = this.refuge = this.dispatch = this.opening = this.sequence = undefined;
    this.rails = [];
    this.holds.clear();
    this.nextSignatureAt = 0;
    if (encounter) this.serial = 0;
  }

  busy() { return this.sequence !== undefined; }

  prepare(c: SignatureContext) {
    const target = c.targets.find(eligible);
    if (!target || !c.relocateBoss) return;
    const point = cometDeployment(c, target);
    if (point) c.relocateBoss(point);
  }

  multiplier(now: number) {
    return this.opening && this.opening.at <= now && now < this.opening.until ? this.opening.multiplier : 1;
  }

  cues(now: number): CometCue[] {
    const cues: CometCue[] = this.rails.map(track => track.cue);
    for (const mark of [this.walk, this.refuge, this.dispatch, this.opening]) if (mark) cues.push(mark);
    return structuredClone(cues.filter(cue => now < cue.until));
  }

  cast(c: SignatureContext, selected: Vec) {
    if (this.busy()) return;
    const variant = c.variant ?? (c.brutal ? 'brutal' : 'normal');
    const side = ++this.serial % 2 ? 1 : -1;
    const preferred = c.targets.find(actor => eligible(actor) && actor === selected);
    const cycle: Cycle = { variant, phase: c.phase, side, targetId: preferred?.id,
      replies: variant === 'normal' ? [] : variant === 'brutal' ? ['return'] : ['return', 'reserve'],
      nextReply: Infinity, walkLimit: c.tick + ticks(18), approaches: 0 };
    this.sequence = cycle;
    const target = this.target(c, cycle);
    if (!target) { this.finish(c.tick, 1); return; }
    cycle.targetId = target.id;
    if (!this.walkToward(c, cycle, target)) this.mark(c, cycle, target);
  }

  private target(c: SignatureContext, cycle: Cycle) {
    const targets = c.targets.filter(eligible);
    return targets.find(actor => actor.id === cycle.targetId) ?? targets.reduce<Actor | undefined>((best, actor) =>
      !best || distance(actor, c.boss) < distance(best, c.boss) ? actor : best, undefined);
  }

  private walkToward(c: SignatureContext, cycle: Cycle, target: Vec) {
    if (c.tick >= cycle.walkLimit) return false;
    const alternate = cycle.approaches++ % 2 === 0 ? cycle.side : -cycle.side;
    const destination = cometApproach(c, target, alternate);
    if (!destination) return false;
    const at = c.tick + 1, until = at + ticks(distance(c.boss, destination) / approachSpeed);
    this.walk = { kind: cueKind, style: 'walk', id: c.id(), from: point(c.boss), to: destination, at, until };
    this.nextSignatureAt = until + 1;
    return true;
  }

  private rail(c: SignatureContext, cycle: Cycle, style: Order, route: CometRoute, index: number, at: number): Dash {
    const speed = Math.min(cometRules.maximumSpeed, cometRules.speed + cycle.phase * cometRules.phaseSpeed +
      (cycle.variant === 'normal' ? 0 : cometRules.advanceSpeed) + (style === 'reserve' ? cometRules.reserveSpeed : 0));
    const landsAt = at + ticks(distance(route.from, route.to) / speed);
    const coolsAt = landsAt + ticks(cometRules.trailSeconds);
    const cue: Dash = { kind: cueKind, ...route, style, id: c.id(), index, at, markAt: c.tick,
      landsAt, coolsAt, until: coolsAt + ticks(cometRules.cooledTrailSeconds), laid: point(route.from),
      radius: c.radius, width: cometFloor.trailWidth, speed, cancelled: false };
    this.rails.push({ cue, damageScale: c.damageScale, hit: new Set() });
    return cue;
  }

  private mark(c: SignatureContext, cycle: Cycle, target: Vec) {
    const plan = planCometRoute(c, target, cycle.phase, this.serial);
    if (!plan) {
      if (!this.walkToward(c, cycle, target)) this.finish(c.tick, 1.25);
      return;
    }
    const gap = ticks(cycle.phase < 2 ? cometRules.gap : cometRules.lateGap);
    const warning = cycle.phase < 2 ? cometRules.warning : cometRules.laterWarning;
    const lead = this.rail(c, cycle, 'dash', plan.legs[0], 1, c.tick + ticks(warning));
    const middle = this.rail(c, cycle, 'dash', plan.legs[1], 2, lead.landsAt + gap);
    const last = this.rail(c, cycle, 'dash', plan.legs[2], 3, middle.landsAt + gap);
    const opensAt = Math.max(last.landsAt + 3, lead.coolsAt);
    this.dispatch = { kind: cueKind, style: 'dispatch', id: c.id(), ...plan.dispatch, lead: lead.id,
      radius: cometFloor.dispatchRadius, at: opensAt, until: opensAt + ticks(cometRules.dispatchSeconds),
      held: 0, required: cometRules.holdTicks, earned: false };
    this.refuge = { kind: cueKind, style: 'refuge', id: c.id(), ...point(plan.bypass), radius: cometFloor.refugeRadius,
      at: c.tick, until: this.dispatch.until };
    cycle.nextReply = this.dispatch.until + ticks(.24);
    this.nextSignatureAt = Math.max(this.nextSignatureAt, cycle.nextReply + ticks(.6));
    c.cueSound?.('comet-route');
  }

  private finish(now: number, rest = 1.15) {
    this.walk = this.refuge = this.dispatch = this.opening = this.sequence = undefined;
    this.holds.clear();
    this.nextSignatureAt = Math.max(now + ticks(rest), ...this.rails.map(track => track.cue.coolsAt + 2));
  }

  private cutRoute(now: number) {
    for (const { cue } of this.rails) {
      if (cue.landsAt <= now) continue;
      cue.cancelled = true;
      cue.coolsAt = Math.min(cue.coolsAt, now + ticks(cometRules.trailSeconds));
      cue.until = cue.coolsAt + ticks(cometRules.cooledTrailSeconds);
    }
    this.rails = this.rails.filter(({ cue }) => !cue.cancelled || distance(cue.from, cue.laid) > .01);
    this.finish(now);
  }

  private advanceWalk(c: SignatureContext, cycle: Cycle, walk: Walk) {
    const now = c.tick;
    const fraction = Math.min(1, (now - walk.at + 1) / (walk.until - walk.at));
    const next = { x: walk.from.x + (walk.to.x - walk.from.x) * fraction,
      y: walk.from.y + (walk.to.y - walk.from.y) * fraction };
    const clear = cometBodyRoute(c, c.boss, next);
    if (clear) Object.assign(c.boss, next);
    if (clear && fraction < 1) return;
    this.walk = undefined;
    const target = this.target(c, cycle);
    if (target) this.mark(c, cycle, target);
    else this.finish(now, 1);
  }

  private advanceDash(c: SignatureContext, cue: Dash) {
    const prior = point(c.boss);
    const fraction = (c.tick - cue.at + 1) / (cue.landsAt - cue.at);
    const next = { x: cue.from.x + (cue.to.x - cue.from.x) * fraction,
      y: cue.from.y + (cue.to.y - cue.from.y) * fraction };
    if (distance(c.boss, cue.laid) > .01 || !cometBodyRoute(c, prior, next)) {
      this.cutRoute(c.tick);
      return;
    }
    if (c.tick === cue.at) c.cueSound?.('comet-dash');
    Object.assign(c.boss, next);
    cue.laid = next;
    return { prior, next };
  }

  private contact(c: SignatureContext, track: Track, move?: { prior: Vec; next: Vec }) {
    const { cue, hit, damageScale } = track;
    if (!move && distance(cue.from, cue.laid) < .01) return;
    const trail = { from: cue.from, to: move?.prior ?? cue.laid };
    for (const actor of c.targets) {
      if (hit.has(actor.id)) continue;
      const { oldX, oldY, x, y } = actor;
      const radius = 'radius' in actor && typeof actor.radius === 'number' ? actor.radius : cometFloor.playerRadius;
      const bodyHit = move && segmentCircleXY(oldX - move.prior.x, oldY - move.prior.y,
        x - move.next.x, y - move.next.y, 0, 0, cue.radius + radius) !== null;
      const laidHit = distance(trail.from, trail.to) > .01 && cometContact({ x: oldX, y: oldY }, actor, trail, cue.width, radius);
      if (!bodyHit && !laidHit) continue;
      const damage = !bodyHit ? cometRules.trailDamage : cue.style === 'reserve' ? cometRules.reserveDamage :
        cue.style === 'return' ? cometRules.replyDamage : cometRules.dashDamage;
      hit.add(actor.id);
      c.damage(actor.id, damage * damageScale, bodyHit ? 'direct' : undefined);
    }
  }

  private claim(c: SignatureContext, cycle: Cycle, dispatch: Dispatch) {
    const now = c.tick;
    if (now === dispatch.at) c.cueSound?.('comet-cool');
    const active = c.targets.filter(actor => eligible(actor) && c.interactors?.includes(actor.id) &&
      distance(actor, dispatch) + cometFloor.playerRadius <= dispatch.radius);
    const next = new Map(active.map(actor => [actor.id, (this.holds.get(actor.id) ?? 0) + 1]));
    this.holds = next;
    dispatch.held = Math.max(0, ...next.values());
    if (dispatch.held < dispatch.required) return;
    dispatch.earned = true;
    this.opening = { kind: cueKind, style: 'opening', id: c.id(), ...point(c.boss), at: now,
      until: now + ticks(cometRules.openingSeconds),
      multiplier: cycle.variant === 'normal' ? cometRules.openingMultiplier : cometRules.advancedMultiplier };
    if (cycle.replies[0] === 'return') cycle.replies.shift();
    cycle.nextReply = Math.max(cycle.nextReply, this.opening.until + ticks(.28));
    this.nextSignatureAt = Math.max(this.nextSignatureAt, cycle.nextReply + ticks(.6));
    c.cueSound?.('comet-open');
  }

  private reply(c: SignatureContext, cycle: Cycle) {
    const order = cycle.replies.shift(), target = this.target(c, cycle);
    if (!order || !target) { this.finish(c.tick); return; }
    const reserve = order === 'reserve';
    const plan = planCometReturn(c, target, reserve, cycle.side);
    if (!plan) { cycle.nextReply = c.tick + ticks(.7); return; }
    const at = c.tick + ticks(reserve ? cometRules.reserveWarning : cometRules.replyWarning);
    const dash = this.rail(c, cycle, order, plan.path, reserve ? 5 : 4, at);
    this.refuge = { kind: cueKind, style: 'refuge', id: c.id(), ...point(plan.bypass), radius: cometFloor.refugeRadius,
      at: c.tick, until: dash.coolsAt };
    cycle.nextReply = dash.coolsAt + ticks(.21);
    this.nextSignatureAt = cycle.nextReply + ticks(1.15);
    c.cueSound?.('comet-return');
  }

  step(c: SignatureContext) {
    if (c.paused) return;
    const now = c.tick;
    this.rails = this.rails.filter(track => now < track.cue.until);
    const cycle = this.sequence;
    if (cycle && this.walk && now >= this.walk.at) this.advanceWalk(c, cycle, this.walk);
    for (const track of this.rails) {
      const { cue } = track;
      if (now < cue.at || now >= cue.coolsAt) continue;
      const move = !cue.cancelled && now < cue.landsAt ? this.advanceDash(c, cue) : undefined;
      this.contact(c, track, move);
    }
    if (cycle && this.sequence === cycle) {
      const mark = this.dispatch;
      if (mark && mark.at <= now && now < mark.until && !mark.earned) this.claim(c, cycle, mark);
      if (now >= cycle.nextReply) this.reply(c, cycle);
    }
  }
}
