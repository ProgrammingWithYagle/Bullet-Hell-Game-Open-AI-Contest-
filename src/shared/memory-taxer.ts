import { caliperPrint } from './anatomist-floor.ts';
import type { SignatureContext } from './boss-director.ts';
import { clamp, distance, segmentCircle } from './geometry.ts';
import { taxerBodyFloor, taxerDeployment, taxerPlayerRadius, taxerPoint, taxerPrintFloor, taxerStripContact,
  taxerWalk } from './memory-taxer-floor.ts';
import { HZ, type Vec } from './protocol.ts';

export type TaxerSound = 'taxer-register' | 'taxer-request' | 'taxer-press' | 'taxer-opening' | 'taxer-blank';
type Page = 0 | 1 | 2;
type Entry = 'entry' | 'turn' | 'recount';
type Role = Entry | 'blank';
type Timed = { kind: 'endless-taxer'; id: number; at: number; until: number };
type Walk = Timed & { style: 'walk'; from: Vec; to: Vec };
type Portrait = Vec & { page: Page; id: number; radius: number };
type Print = Timed & {
  style: Entry; markedAt: number; readAt: number; order: readonly Page[]; requested: Page;
  from: Vec; to: Vec; width: number; portraits: Portrait[]; exit: Vec;
};
type Blank = Timed & Vec & { style: 'blank'; radius: number; exit: Vec };
type Opening = Timed & Vec & { style: 'opening'; count: number; multiplier: number };
export type TaxerCue = Walk | Print | Blank | Opening;
export const isTaxerPrint = (cue: TaxerCue): cue is Print =>
  cue.style === 'entry' || cue.style === 'turn' || cue.style === 'recount';
type Variant = NonNullable<SignatureContext['variant']>;
type Actor = SignatureContext['targets'][number];
type Cycle = {
  phase: number; variant: Variant; roles: Role[]; order: readonly Page[]; slot: number;
  direction: number; index: number; chain: number; targetId: string; nextAt: number;
  heading?: number;
};
type Release = { cue: Print | Blank; damage: number };

const kind = 'endless-taxer' as const;
const ticks = (seconds: number) => Math.ceil(seconds * HZ);
const orders = [[0, 1, 2], [1, 2, 0], [2, 1, 0], [1, 0, 2], [2, 0, 1], [0, 2, 1]] as const;
const eligible = (actor: Actor) => !actor.id.startsWith('retinue:') && !actor.id.startsWith('decoy:') &&
  (!('connected' in actor) || actor.connected === true) && (!('status' in actor) || actor.status === 'active');

export const taxerRules = {
  entryRead: .85, entryAnswer: 2.15, turnRead: .63, turnAnswer: 1.95, blankWarning: 1.65,
  fade: .38, gap: .58, rest: 1.48, stepSpeed: 160, openingSeconds: 2.75,
  openingMultiplier: 1.38, linkedMultiplier: 1.52, completeMultiplier: 1.62,
  entryDamage: 18, recountDamage: 21, blankDamage: 23, phaseDamage: 1.5,
} as const;

export class MemoryTaxer {
  private walk?: Walk;
  private release?: Release;
  private opening?: Opening;
  private sequence?: Cycle;
  private serial = 0;
  nextSignatureAt = 0;

  reset(encounter: boolean) {
    this.walk = this.release = this.opening = this.sequence = undefined;
    this.nextSignatureAt = 0;
    if (encounter) this.serial = 0;
  }

  get busy() { return this.sequence !== undefined; }

  multiplier(now: number) {
    return this.opening && now >= this.opening.at && now < this.opening.until ? this.opening.multiplier : 1;
  }

  cues(now: number): TaxerCue[] {
    return structuredClone([this.walk, this.release?.cue, this.opening]
      .filter((cue): cue is TaxerCue => cue !== undefined && now < cue.until));
  }

  prepare(c: SignatureContext) {
    const target = c.targets.find(eligible);
    if (!target) return;
    const floor = taxerDeployment(c, target);
    if (floor) c.relocateBoss?.(floor);
  }

  cast(c: SignatureContext, selected: Vec) {
    if (this.busy) return;
    const candidates = c.targets.filter(eligible);
    const target = candidates.find(actor => actor === selected) ?? candidates[0];
    if (!target) { this.nextSignatureAt = c.tick + ticks(.8); return; }
    const serial = this.serial++, phase = c.phase, variant = c.variant ?? 'normal';
    const roles: Role[] = ['entry'];
    if (phase >= 2) roles.push('turn');
    if (variant !== 'normal') roles.push('recount');
    if (variant === 'crazed') roles.push('blank');
    const cycle: Cycle = { phase, variant, roles, order: orders[(serial + phase) % orders.length],
      slot: (serial * 2 + phase) % 3, direction: serial % 2 === 0 ? 1 : -1, index: 0, chain: 0,
      targetId: target.id, nextAt: c.tick };
    this.sequence = cycle;
    const to = taxerWalk(c, target, cycle.direction);
    if (to) {
      const speed = taxerRules.stepSpeed * clamp(c.movementSpeedScale ?? 1, .86, 1.46);
      const at = c.tick + 1;
      const until = at + ticks(distance(c.boss, to) / speed);
      this.walk = { kind, style: 'walk', id: c.id(), from: taxerPoint(c.boss), to, at, until };
      cycle.nextAt = until;
      this.nextSignatureAt = until;
    } else this.mark(c, cycle);
  }

  private finish(c: SignatureContext) {
    this.sequence = undefined;
    this.nextSignatureAt = Math.max(c.tick + ticks(taxerRules.rest), this.opening?.until ?? 0);
  }

  private mark(c: SignatureContext, cycle: Cycle) {
    const index = cycle.index++;
    const style = cycle.roles[index];
    const targets = c.targets.filter(eligible);
    const lead = targets.find(actor => actor.id === cycle.targetId) ?? targets[0];
    if (!style || !lead) { this.finish(c); return; }
    const other = targets.find(actor => actor !== lead);
    const target = style === 'recount' || style === 'blank' ? other ?? lead : lead;
    const axis = Math.atan2(target.y - c.boss.y, target.x - c.boss.x);
    const phase = cycle.phase, direction = cycle.direction;
    const heading = style === 'entry' ? axis + (phase % 2 ? .68 : .12) * direction
      : (cycle.heading ?? axis) + (style === 'turn' ? 1.17 : -1.55) * direction;
    if (style === 'blank') {
      const floor = caliperPrint(c, taxerPoint(target), [], 61);
      if (floor) {
        const at = c.tick + ticks(taxerRules.blankWarning);
        this.release = { cue: { kind, style, id: c.id(), ...taxerPoint(floor), radius: floor.radius, exit: floor.exit,
          at, until: at + ticks(taxerRules.fade) }, damage: (taxerRules.blankDamage + phase * taxerRules.phaseDamage) * c.damageScale };
        c.cueSound?.('taxer-blank');
      }
    } else {
      const floor = taxerPrintFloor(c, target, heading, phase, direction);
      if (floor) {
        const requested = cycle.order[(cycle.slot + index) % 3];
        const { decoys, refuge, from, to, width, exit } = floor;
        const portraits = cycle.order.map(page => ({
          ...(page === requested ? refuge : decoys[cycle.order.filter(p => p !== requested).indexOf(page)]),
          page, id: c.id(),
        }));
        const readAt = c.tick + ticks(style === 'entry' ? taxerRules.entryRead : taxerRules.turnRead);
        const at = readAt + ticks(style === 'entry' ? taxerRules.entryAnswer : taxerRules.turnAnswer);
        this.release = { cue: { kind, style, id: c.id(), markedAt: c.tick, readAt, at, until: at + ticks(taxerRules.fade),
          order: cycle.order, requested, portraits, from, to, width, exit },
          damage: ((style === 'recount' ? taxerRules.recountDamage : taxerRules.entryDamage) + phase * taxerRules.phaseDamage) * c.damageScale };
        cycle.heading = Math.atan2(to.y - from.y, to.x - from.x);
        c.cueSound?.('taxer-register');
      } else cycle.chain = 0;
    }
    cycle.nextAt = (this.release?.cue.until ?? c.tick) + ticks(taxerRules.gap);
    this.nextSignatureAt = cycle.nextAt;
  }

  private press(c: SignatureContext, cycle: Cycle, release: Release) {
    const { cue, damage } = release;
    c.cueSound?.('taxer-press');
    for (const actor of c.targets) {
      const before = { x: actor.oldX, y: actor.oldY };
      const radius = 'radius' in actor && typeof actor.radius === 'number' ? actor.radius : taxerPlayerRadius;
      const contact = cue.style === 'blank' ? segmentCircle(before, actor, cue, cue.radius + radius) !== null :
        taxerStripContact(before, actor, cue, radius);
      if (contact) c.damage(actor.id, damage);
    }
    if (cue.style === 'blank') return;
    const portrait = cue.portraits.find(page => page.page === cue.requested);
    if (!portrait || !c.targets.some(actor => eligible(actor) && distance(actor, portrait) + taxerPlayerRadius < portrait.radius - 1e-8)) {
      cycle.chain = 0;
      return;
    }
    const count = ++cycle.chain;
    const multiplier = count === 1 ? taxerRules.openingMultiplier :
      count === 2 ? taxerRules.linkedMultiplier : taxerRules.completeMultiplier;
    this.opening = { kind, style: 'opening', id: c.id(), ...taxerPoint(c.boss), count, multiplier, at: c.tick,
      until: c.tick + ticks(taxerRules.openingSeconds) };
    c.cueSound?.('taxer-opening');
  }

  step(c: SignatureContext) {
    const cycle = this.sequence;
    if (!cycle) return;
    const now = c.tick, walk = this.walk;
    if (walk && now >= walk.at) {
      const fraction = Math.min(1, (now - walk.at + 1) / (walk.until - walk.at));
      const to = { x: walk.from.x + (walk.to.x - walk.from.x) * fraction,
        y: walk.from.y + (walk.to.y - walk.from.y) * fraction };
      if (taxerBodyFloor(c, c.boss, to)) Object.assign(c.boss, to);
      else cycle.nextAt = now;
      if (fraction >= 1 || cycle.nextAt === now) this.walk = undefined;
    }
    const release = this.release;
    if (release) {
      if (release.cue.style !== 'blank' && now === release.cue.readAt) c.cueSound?.('taxer-request');
      if (now === release.cue.at) this.press(c, cycle, release);
      if (now >= release.cue.until) this.release = undefined;
    }
    if (now >= cycle.nextAt) this.mark(c, cycle);
  }
}
