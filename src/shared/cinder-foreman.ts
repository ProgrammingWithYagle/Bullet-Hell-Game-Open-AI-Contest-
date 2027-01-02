import type { SignatureContext } from './boss-director.ts';
import { clearForemanFloor, foremanLineup, foremanWalk, type VentSite } from './foreman-floor.ts';
import { distance, segmentCircle } from './geometry.ts';
import { HZ, type Vec } from './protocol.ts';

type Life = { id: number; at: number; until: number };
type Walk = Life & { kind: 'district-foreman-walk'; from: Vec; to: Vec };
type Beat = Life & Vec & { kind: 'district-foreman-beat'; lockAt: number; variant: 'normal' | 'brutal' | 'crazed' };
type Pulse = { at: number; until: number };
type Vent = Life & VentSite & { kind: 'district-foreman-vent'; slot: number; cold: boolean; spent: boolean; pulses: Pulse[]; lockAt: number };
type Valve = Life & VentSite & { kind: 'district-foreman-valve'; required: number; progress: number; spent: boolean };
type Opening = Life & Vec & { kind: 'district-foreman-open'; multiplier: number; valve: number };
export type ForemanCue = Walk | Beat | Vent | Valve | Opening;
export type ForemanSound = 'foreman-shift' | 'foreman-vent' | 'foreman-valve' | 'foreman-open';
type Actor = SignatureContext['targets'][number];
export const foremanRules = { warning: 2.22, advancedWarning: 2.03, hold: 1.2, pulse: .78,
  opening: 2.65, multiplier: 1.38, advancedMultiplier: 1.49, damage: 14, advancedDamage: 16 } as const;
const ticks = (seconds: number) => Math.ceil(seconds * HZ);
const center = ({ x, y }: Vec) => ({ x, y });
const human = (p: Actor) => !p.id.startsWith('retinue:') && !p.id.startsWith('decoy:') && (!('connected' in p) || p.connected === true);
const on = (p: Vec, surface: VentSite) => distance(p, surface) + 9 <= surface.radius;

function pulseOrder(c: SignatureContext): { wait: number; hot: number[] }[] {
  if (c.variant === 'crazed') {
    const rhythm = [{ wait: 0, hot: [0,1] }, { wait: 1.30, hot: [0] }, { wait: 2.63, hot: [1] }];
    return c.phase >= 2 ? [...rhythm, { wait: 3.94, hot:[0,1] }] : rhythm;
  }
  if (c.brutal) return [{ wait: 0, hot: [0] }, { wait: 1.35, hot: [1] }, { wait: 2.71, hot: [0,1] }];
  return [{ wait: 0, hot: [0,1] }, { wait: 1.55, hot: c.phase >= 1 ? [0,1] : [1] }];
}

export class CinderForeman {
  private walk: Walk | undefined;
  private beat: Beat | undefined;
  private vents: Vent[] = [];
  private valve: Valve | undefined;
  private opening: Opening | undefined;
  private pulses: ReturnType<typeof pulseOrder> = [];
  private priorSlot = new Map<string, number>();
  private contact = new Set<string>();
  private operator: string | undefined;
  private addressee: string | undefined;
  private cycle = 0;
  nextSignatureAt = 0;
  releaseAt = 0;

  reset(encounter: boolean) {
    this.walk = this.beat = this.valve = this.opening = undefined;
    this.vents = [];
    this.pulses = [];
    this.priorSlot.clear();
    this.contact.clear();
    this.operator = this.addressee = undefined;
    this.nextSignatureAt = this.releaseAt = 0;
    if (encounter) this.cycle = 0;
  }

  busy() { return Boolean(this.walk || this.beat || this.opening); }
  multiplier(now: number) { return this.opening && now < this.opening.until ? this.opening.multiplier : 1; }
  cues(): ForemanCue[] {
    const cues: ForemanCue[] = [...this.vents];
    if (this.walk) cues.push(this.walk);
    if (this.beat) cues.push(this.beat);
    if (this.valve) cues.push(this.valve);
    if (this.opening) cues.push(this.opening);
    return structuredClone(cues);
  }

  private target(c: SignatureContext) {
    const actors = c.targets.filter(human);
    return actors.find(p => p.id === this.addressee) ?? actors[(this.cycle - 1) % actors.length];
  }

  cast(c: SignatureContext, nominated: Vec) {
    if (this.busy()) return;
    this.addressee = 'id' in nominated && typeof nominated.id === 'string' ? nominated.id : undefined;
    this.cycle++;
    const target = this.target(c);
    if (!target) return;
    this.nextSignatureAt = c.tick + ticks(6.9);
    const to = foremanWalk(c, target, this.cycle);
    if (!to) { this.layOut(c, target); return; }
    const from = center(c.boss), speed = (c.brutal ? 138 : 118) * Math.min(1.18, c.movementSpeedScale ?? 1);
    this.walk = { kind: 'district-foreman-walk', id: c.id(), from, to, at: c.tick, until: c.tick + ticks(distance(from, to) / speed) };
  }

  private layOut(c: SignatureContext, target: Vec) {
    const plan = foremanLineup(c, c.boss, target, this.cycle);
    if (!plan) {
      this.nextSignatureAt = c.tick + ticks(2.1);
      return;
    }
    const first = c.tick + ticks(c.brutal ? foremanRules.advancedWarning : foremanRules.warning), lockAt = first - 9;
    this.pulses = pulseOrder(c);
    const until = first + ticks(this.pulses.at(-1)!.wait) + ticks(foremanRules.pulse);
    this.beat = { kind: 'district-foreman-beat', id: c.id(), ...center(c.boss), at: first, lockAt, until,
      variant: c.variant ?? (c.brutal ? 'brutal' : 'normal') };
    this.vents = plan.sites.map((site, slot) => ({ kind: 'district-foreman-vent', id: c.id(), ...site,
      at: first, until, lockAt, slot, cold: slot === plan.cold, spent: false, pulses: [] }));
    this.valve = { kind: 'district-foreman-valve', id: c.id(), ...plan.valve, at: first, until,
      required: ticks(foremanRules.hold), progress: 0, spent: false };
    this.nextSignatureAt = Math.max(this.nextSignatureAt, until + ticks(.35));
    this.releaseAt = first;
    this.operator = undefined;
    this.contact.clear();
    this.priorSlot = new Map(c.targets.filter(human).map(p => [p.id, this.vents.findIndex(vent => on(p, vent))]));
    c.cueSound?.('foreman-shift');
  }

  private coldPlate(c: SignatureContext) {
    const actors = c.targets.filter(human);
    const entered = actors.flatMap(p => {
      const slot = this.vents.findIndex(vent => on(p, vent)), old = this.priorSlot.get(p.id);
      this.priorSlot.set(p.id, slot);
      return slot >= 0 && slot !== old ? [slot] : [];
    });
    const latest = entered.at(-1);
    if (latest !== undefined) for (const vent of this.vents) vent.cold = vent.slot === latest;
  }

  private lock(c: SignatureContext, beat: Beat) {
    const hots = this.vents.filter(vent => !vent.cold).sort((a,b) => distance(c.boss,a) - distance(c.boss,b));
    for (const phase of this.pulses) {
      const at = beat.at + ticks(phase.wait);
      for (const index of phase.hot) hots[index].pulses.push({ at, until: at + ticks(foremanRules.pulse) });
    }
  }

  private operate(c: SignatureContext, valve: Valve) {
    const users = c.targets.filter(p => human(p) && (c.interactors ?? []).includes(p.id) && on(p, valve));
    const operator = users.find(p => p.id === this.operator) ?? users[0];
    valve.progress = operator ? operator.id === this.operator ? valve.progress + 1 : 1 : 0;
    this.operator = operator?.id;
    if (valve.progress < valve.required) return;
    valve.spent = true;
    for (const vent of this.vents) vent.spent = true;
    const until = c.tick + ticks(foremanRules.opening);
    this.opening = { kind: 'district-foreman-open', id: c.id(), ...center(c.boss), at: c.tick, until, valve: valve.id,
      multiplier: c.brutal ? foremanRules.advancedMultiplier : foremanRules.multiplier };
    this.nextSignatureAt = Math.max(this.nextSignatureAt, until + ticks(.4));
    c.cueSound?.('foreman-open');
  }

  step(c: SignatureContext) {
    if (c.paused) return;
    const now = c.tick, walk = this.walk, beat = this.beat, valve = this.valve;
    if (this.opening && now >= this.opening.until) this.opening = undefined;
    if (walk) {
      const ratio = Math.min(1, (now - walk.at + 1) / (walk.until - walk.at));
      const next = { x: walk.from.x + (walk.to.x - walk.from.x) * ratio, y: walk.from.y + (walk.to.y - walk.from.y) * ratio };
      const legal = clearForemanFloor(c, c.boss, next, c.radius);
      if (legal) Object.assign(c.boss, next);
      if (legal && now + 1 < walk.until) return;
      this.walk = undefined;
      const target = this.target(c);
      if (target) this.layOut(c, target);
      return;
    }
    if (!beat || !valve) return;
    if (now >= beat.until) {
      this.beat = this.valve = undefined;
      this.vents = [];
      return;
    }
    if (valve.spent) return;
    if (now < beat.lockAt) this.coldPlate(c);
    if (now === beat.lockAt) this.lock(c, beat);
    if (now < beat.at) return;
    if (now === valve.at) c.cueSound?.('foreman-valve');
    this.operate(c, valve);
    if (valve.spent) return;
    if (this.vents.some(vent => vent.pulses.some(pulse => pulse.at === now))) c.cueSound?.('foreman-vent');
    for (const vent of this.vents) {
      const pulse = vent.pulses.find(row => row.at <= now && now < row.until);
      if (!pulse) continue;
      for (const player of c.targets) {
        const key = vent.id + ':' + pulse.at + ':' + player.id;
        if (this.contact.has(key) || segmentCircle({x:player.oldX,y:player.oldY}, player, vent, vent.radius + 9) === null) continue;
        this.contact.add(key);
        c.damage(player.id, (c.brutal ? foremanRules.advancedDamage : foremanRules.damage) * c.damageScale, 'direct');
      }
    }
  }
}
