import type { SignatureContext } from './boss-director.ts';
import { abbessRefuges, abbessRingContact, abbessStride, clearAbbessFloor, refugeRadii, type AbbessRing, type RefugeRoute } from './abbess-floor.ts';
import { distance } from './geometry.ts';
import { HZ, type Vec } from './protocol.ts';

type Clock = { id: number; at: number; until: number };
type Walk = Clock & { kind: 'service-abbess-walk'; from: Vec; to: Vec };
export type Refuge = Clock & Vec & RefugeRoute & { kind: 'service-abbess-refuge'; lockedAt: number; progress: number; required: number };
type Wave = Clock & AbbessRing & { kind: 'service-abbess-wave'; bornAt: number; inner: boolean; damage: number; beat: number };
type Opening = Clock & Vec & { kind: 'service-abbess-open'; multiplier: number };
export type AbbessCue = Walk | Refuge | Wave | Opening;
export type AbbessSound = 'abbess-gather' | 'abbess-wave' | 'abbess-vigil';

const ticks = (seconds: number) => Math.ceil(HZ * seconds);
const center = ({ x, y }: Vec) => ({ x, y });
const real = (id: string) => !id.startsWith('retinue:') && !id.startsWith('decoy:');
const connected = (p: SignatureContext['targets'][number]) => !('connected' in p) || p.connected === true;
function handsFree(p: SignatureContext['targets'][number]) {
  if (!('input' in p) || !p.input || typeof p.input !== 'object') return true;
  const input = p.input as Record<string, unknown>;
  return !['fire', 'q', 'e', 'ultimate', 'technique1', 'technique2', 'technique3', 'dodge'].some(action => input[action] === true);
}
export const abbessRules = {
  firstWarning: 1.8, replyWarning: 1.5, normalWaveSeconds: 2.8, advancedWaveSeconds: 2.45,
  vigilSeconds: .9, advancedVigilSeconds: 1.1, openingSeconds: 3.1,
  openingMultiplier: 1.40, advancedOpeningMultiplier: 1.51, width: 24,
  normalDamage: 17, advanceDamage: 18, mercyRadius: refugeRadii.mercy, vigilRadius: refugeRadii.vigil,
} as const;

export function refugeCenter(refuge: Refuge, time: number) {
  const amount = Math.max(0, Math.min(1, (time - refuge.at) / (refuge.lockedAt - refuge.at)));
  return { x: refuge.from.x + (refuge.to.x - refuge.from.x) * amount, y: refuge.from.y + (refuge.to.y - refuge.from.y) * amount };
}

function processions(c: SignatureContext): boolean[] {
  if (c.variant === 'crazed') return c.phase === 0 ? [false, true] : [false, true, false];
  if (c.brutal) return c.phase >= 2 ? [true, false, true] : [true, false];
  return c.phase === 0 ? [true] : c.phase === 1 ? [false] : [true, false];
}

export class RedAbbess {
  private stride: Walk | undefined;
  private wave: Wave | undefined;
  private opening: Opening | undefined;
  private refuges: Refuge[] = [];
  private remaining: boolean[] = [];
  private hits = new Set<string>();
  private held = new Map<string, { last: number; ticks: number }>();
  private attendants = new Set<string>();
  private targetId: string | undefined;
  private patrolled = 0;
  private beat = 0;
  private active = false;
  private advanced = false;
  private nextBeat = 0;
  private incoming = false;
  nextSignatureAt = 0;
  releaseAt = 0;

  reset(encounter: boolean) {
    this.stride = this.wave = this.opening = undefined;
    this.refuges = this.remaining = [];
    this.hits.clear();
    this.held.clear();
    this.attendants.clear();
    this.targetId = undefined;
    this.active = this.incoming = false;
    this.nextBeat = this.nextSignatureAt = this.releaseAt = this.beat = 0;
    if (encounter) this.patrolled = 0;
  }

  busy(now: number) { return this.active || (this.opening?.until ?? 0) > now; }
  multiplier(now: number) {
    return this.opening && this.opening.at <= now && now < this.opening.until ? this.opening.multiplier : 1;
  }

  cues(): AbbessCue[] {
    const results: AbbessCue[] = [...this.refuges];
    if (this.stride) results.push(this.stride);
    if (this.wave) results.push(this.wave);
    if (this.opening) results.push(this.opening);
    return structuredClone(results);
  }

  private target(c: SignatureContext) {
    const humans = c.targets.filter(p => real(p.id) && connected(p));
    if (humans.length === 0) return;
    return (this.beat === 0 ? humans.find(p => p.id === this.targetId) : undefined) ?? humans[(this.patrolled + this.beat) % humans.length];
  }

  cast(c: SignatureContext, target: Vec) {
    if (this.busy(c.tick)) return;
    this.active = true;
    this.advanced = c.brutal;
    this.remaining = processions(c);
    this.beat = 0;
    this.patrolled++;
    this.attendants.clear();
    this.targetId = 'id' in target && typeof target.id === 'string' ? target.id : undefined;
    this.nextSignatureAt = c.tick + ticks(7.1);
    this.begin(c);
  }

  private begin(c: SignatureContext) {
    this.nextBeat = 0;
    const plan = this.remaining.shift(), target = this.target(c);
    if (plan === undefined || !target) { this.finish(c); return; }
    this.incoming = plan;
    const to = abbessStride(c, target, this.patrolled + this.beat, !plan);
    if (to) {
      const from = center(c.boss), speed = (distance(from, target) > 390 ? 144 : this.advanced ? 122 : 104) * Math.min(1.16, c.movementSpeedScale ?? 1);
      this.stride = { kind: 'service-abbess-walk', id: c.id(), from, to, at: c.tick,
        until: c.tick + Math.ceil(distance(from, to) / speed * HZ) };
    } else this.mark(c, target);
  }

  private mark(c: SignatureContext, target: Vec) {
    const bornAt = c.tick, origin = center(c.boss);
    const refuges = abbessRefuges(c, origin, target, this.patrolled + this.beat, this.advanced);
    if (!refuges.some(refuge => refuge.role === 'mercy')) { this.nextBeat = c.tick + ticks(.8); return; }
    const at = bornAt + ticks(this.beat ? abbessRules.replyWarning : abbessRules.firstWarning);
    const fullAt = at + ticks(this.advanced ? abbessRules.advancedWaveSeconds : abbessRules.normalWaveSeconds);
    const far = Math.min(940, distance(origin, target) + 223), inner = this.incoming, until = fullAt + 1;
    this.wave = { kind: 'service-abbess-wave', id: c.id(), ...origin, bornAt, at, fullAt, until,
      start: inner ? far : 32, end: inner ? 32 : far, width: abbessRules.width, inner, beat: this.beat++,
      damage: (this.advanced ? abbessRules.advanceDamage : abbessRules.normalDamage) * c.damageScale };
    this.refuges = refuges.map(route => ({ kind: 'service-abbess-refuge', id: c.id(), ...route, ...route.from,
      at: bornAt, lockedAt: at, until, progress: 0,
      required: route.role === 'vigil' ? ticks(this.advanced ? abbessRules.advancedVigilSeconds : abbessRules.vigilSeconds) : 0 }));
    this.hits.clear();
    this.held.clear();
    this.releaseAt = at;
    this.nextBeat = this.wave.until + ticks(.45);
    c.cueSound?.('abbess-gather');
  }

  private finish(c: SignatureContext) {
    this.active = false;
    this.remaining = [];
    this.nextSignatureAt = Math.max(this.nextSignatureAt, c.tick + ticks(1));
    if (!c.targets.some(p => this.attendants.has(p.id) && connected(p))) return;
    this.opening = { kind: 'service-abbess-open', ...center(c.boss), id: c.id(), at: c.tick,
      until: c.tick + ticks(abbessRules.openingSeconds),
      multiplier: this.advanced ? abbessRules.advancedOpeningMultiplier : abbessRules.openingMultiplier };
    this.nextSignatureAt = Math.max(this.nextSignatureAt, this.opening.until + ticks(.36));
    c.cueSound?.('abbess-vigil');
  }

  private watchVigil(c: SignatureContext, site: Refuge) {
    let progress = 0;
    for (const p of c.targets) {
      if (!real(p.id) || !connected(p) || !handsFree(p) || !c.interactors?.includes(p.id) || distance(p, site) + 9 > site.radius) continue;
      const prior = this.held.get(p.id);
      const count = prior && prior.last === c.tick - 1 ? prior.ticks + 1 : 1;
      this.held.set(p.id, { last: c.tick, ticks: count });
      progress = Math.max(progress, Math.min(count, site.required));
      if (count >= site.required) this.attendants.add(p.id);
    }
    site.progress = progress;
  }

  step(c: SignatureContext) {
    if (c.paused) return;
    const now = c.tick;
    if (this.opening && now >= this.opening.until) this.opening = undefined;
    if (!this.active) return;
    const stride = this.stride;
    if (stride) {
      const progress = Math.min(1, (now - stride.at + 1) / (stride.until - stride.at));
      const next = { x: stride.from.x + (stride.to.x - stride.from.x) * progress, y: stride.from.y + (stride.to.y - stride.from.y) * progress };
      const open = clearAbbessFloor(c, c.boss, next, c.radius);
      if (open) Object.assign(c.boss, next);
      if (open && now + 1 < stride.until) return;
      this.stride = undefined;
      const target = this.target(c);
      if (target) this.mark(c, target);
      else this.finish(c);
      return;
    }
    const wave = this.wave;
    if (wave && now < wave.until) {
      for (const site of this.refuges) Object.assign(site, refugeCenter(site, now));
      if (now < wave.at) return;
      if (now === wave.at) c.cueSound?.('abbess-wave');
      const vigil = this.refuges.find(site => site.role === 'vigil');
      if (vigil) this.watchVigil(c, vigil);
      const safe = (position: Vec, time: number) => this.refuges.some(site => distance(position, refugeCenter(site, time)) + 9 <= site.radius);
      for (const actor of c.targets) {
        if (this.hits.has(actor.id) || !abbessRingContact(c, wave, { x: actor.oldX, y: actor.oldY }, actor, now, safe)) continue;
        this.hits.add(actor.id);
        c.damage(actor.id, wave.damage);
      }
    } else if (wave) { this.wave = undefined; this.refuges = []; }
    if (this.nextBeat && now >= this.nextBeat) this.begin(c);
  }
}
