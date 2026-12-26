import type { SignatureContext } from './boss-director.ts';
import { clearJudgeFloor, crossedVerdict, judgeSide, judgeStride, judgeStrikeContact, judgeVerdict, type VerdictFloor } from './judge-floor.ts';
import { distance } from './geometry.ts';
import { HZ, type Vec } from './protocol.ts';

type Clock = { id: number; at: number; until: number };
type Walk = Clock & { kind: 'service-judge-walk'; from: Vec; to: Vec };
type Verdict = Clock & VerdictFloor & { kind: 'service-judge-verdict'; origin: Vec; bornAt: number; beat: number; damage: number };
type Opening = Clock & Vec & { kind: 'service-judge-open'; multiplier: number };
export type JudgeCue = Walk | Verdict | Opening;
export type JudgeSound = 'judge-warning' | 'judge-strike' | 'judge-reprieve';
type Beat = 'side' | 'turn' | 'return';

export const judgeRules = {
  warning: 1.8, nextWarning: 1.5, strikeSeconds: .46, openingSeconds: 2.8,
  multiplier: 1.4, advancedMultiplier: 1.52, standardDamage: 16, advancedDamage: 17,
} as const;
const ticks = (seconds: number) => Math.ceil(HZ * seconds);
const center = ({ x, y }: Vec) => ({ x, y });
const human = (p: SignatureContext['targets'][number]) => !p.id.startsWith('retinue:') && !p.id.startsWith('decoy:') &&
  (!('connected' in p) || p.connected === true);

function sequence(c: SignatureContext): Beat[] {
  if (c.variant === 'crazed') return c.phase >= 1 ? ['turn', 'return', 'side'] : ['turn', 'return'];
  if (c.brutal) return c.phase >= 3 ? ['side', 'turn', 'return'] : ['side', 'turn'];
  return c.phase === 0 ? ['side'] : c.phase === 1 ? ['turn'] : ['side', 'turn'];
}

export class VesperJudge {
  private stride: Walk | undefined;
  private verdict: Verdict | undefined;
  private opening: Opening | undefined;
  private queue: Beat[] = [];
  private awaiting: Beat | undefined;
  private eligible = new Set<string>();
  private crossed = new Set<string>();
  private clearAtImpact = new Set<string>();
  private earned = new Set<string>();
  private hits = new Set<string>();
  private id: string | undefined;
  private cycle = 0;
  private beat = 0;
  private active = false;
  private advanced = false;
  private nextBeat = 0;
  nextSignatureAt = 0;
  releaseAt = 0;

  reset(encounter: boolean) {
    this.stride = this.verdict = this.opening = this.awaiting = undefined;
    this.queue = [];
    this.eligible.clear();
    this.crossed.clear();
    this.clearAtImpact.clear();
    this.earned.clear();
    this.hits.clear();
    this.id = undefined;
    this.active = false;
    this.nextBeat = this.nextSignatureAt = this.releaseAt = this.beat = 0;
    if (encounter) this.cycle = 0;
  }

  busy(now: number) { return this.active || (this.opening?.until ?? 0) > now; }
  multiplier(now: number) {
    return this.opening && this.opening.at <= now && now < this.opening.until ? this.opening.multiplier : 1;
  }

  cues(): JudgeCue[] {
    const result: JudgeCue[] = [];
    if (this.stride) result.push(this.stride);
    if (this.verdict) result.push(this.verdict);
    if (this.opening) result.push(this.opening);
    return structuredClone(result);
  }

  private target(c: SignatureContext) {
    const players = c.targets.filter(human);
    if (!players.length) return;
    return (!this.beat ? players.find(p => p.id === this.id) : undefined) ?? players[(this.cycle - 1 + this.beat) % players.length];
  }

  cast(c: SignatureContext, target: Vec) {
    if (this.busy(c.tick)) return;
    this.advanced = c.brutal;
    this.active = true;
    this.beat = 0;
    this.cycle++;
    this.queue = sequence(c);
    this.earned.clear();
    this.id = 'id' in target && typeof target.id === 'string' ? target.id : undefined;
    this.nextSignatureAt = c.tick + ticks(6.5);
    this.begin(c);
  }

  private begin(c: SignatureContext) {
    this.nextBeat = 0;
    const pattern = this.queue.shift(), target = this.target(c);
    if (!pattern || !target) { this.finish(c); return; }
    const to = judgeStride(c, target, this.cycle + this.beat, pattern !== 'side');
    if (to) {
      const from = center(c.boss);
      const speed = (distance(from, target) > 470 ? 154 : this.advanced ? 132 : 111) * Math.min(1.16, c.movementSpeedScale ?? 1);
      this.stride = { kind: 'service-judge-walk', id: c.id(), from, to, at: c.tick,
        until: c.tick + Math.ceil(distance(from, to) / speed * HZ) };
      this.awaiting = pattern;
    } else this.mark(c, target, pattern);
  }

  private mark(c: SignatureContext, target: Vec, pattern: Beat) {
    const sign = (this.cycle + this.beat) % 2 ? 1 : -1;
    const tilt = pattern === 'side' ? 0 : pattern === 'turn' ? .72 : -.92;
    const axis = (sign > 0 ? 0 : Math.PI) + tilt * sign;
    const floor = judgeVerdict(c, target, axis);
    if (!floor) { this.nextBeat = c.tick + ticks(.60); return; }
    const bornAt = c.tick, at = bornAt + ticks(this.beat ? judgeRules.nextWarning : judgeRules.warning);
    const until = at + ticks(judgeRules.strikeSeconds);
    this.verdict = { kind: 'service-judge-verdict', id: c.id(), ...floor, origin: center(c.boss), bornAt, at, until, beat: this.beat++,
      damage: (this.advanced ? judgeRules.advancedDamage : judgeRules.standardDamage) * c.damageScale };
    this.eligible = new Set(c.targets.filter(p => human(p) && judgeSide(p, floor) >= 12 && judgeStrikeContact(p, p, floor)).map(p => p.id));
    this.crossed.clear();
    this.clearAtImpact.clear();
    this.hits.clear();
    this.releaseAt = at;
    this.nextBeat = until + ticks(.49);
    c.cueSound?.('judge-warning');
  }

  private finish(c: SignatureContext) {
    this.active = false;
    this.queue = [];
    this.nextSignatureAt = Math.max(this.nextSignatureAt, c.tick + ticks(.8));
    if (!c.targets.some(p => human(p) && this.earned.has(p.id))) return;
    this.opening = { kind: 'service-judge-open', id: c.id(), ...center(c.boss), at: c.tick,
      until: c.tick + ticks(judgeRules.openingSeconds), multiplier: this.advanced ? judgeRules.advancedMultiplier : judgeRules.multiplier };
    this.nextSignatureAt = Math.max(this.nextSignatureAt, this.opening.until + ticks(.35));
    c.cueSound?.('judge-reprieve');
  }

  step(c: SignatureContext) {
    if (c.paused) return;
    const now = c.tick;
    if (this.opening && now >= this.opening.until) this.opening = undefined;
    if (!this.active) return;
    const walk = this.stride;
    if (walk) {
      const u = Math.min(1, (now - walk.at + 1) / (walk.until - walk.at));
      const next = { x: walk.from.x + (walk.to.x - walk.from.x) * u, y: walk.from.y + (walk.to.y - walk.from.y) * u };
      const clear = clearJudgeFloor(c, c.boss, next, c.radius);
      if (clear) Object.assign(c.boss, next);
      if (clear && now + 1 < walk.until) return;
      const chosen = this.awaiting, addressee = this.target(c);
      this.stride = this.awaiting = undefined;
      if (chosen && addressee) this.mark(c, addressee, chosen);
      else this.finish(c);
      return;
    }
    const verdict = this.verdict;
    if (verdict && now < verdict.until) {
      if (now < verdict.at) {
        for (const p of c.targets) {
          const previous = { x: p.oldX, y: p.oldY };
          if (this.eligible.has(p.id) && human(p) && crossedVerdict(previous, p, verdict) && clearJudgeFloor(c, previous, p, 8.95)) this.crossed.add(p.id);
        }
        return;
      }
      if (now === verdict.at) {
        for (const p of c.targets) if (this.crossed.has(p.id) && human(p) && judgeSide(p, verdict) < -9 &&
            judgeSide({ x: p.oldX, y: p.oldY }, verdict) < -9) this.clearAtImpact.add(p.id);
        c.cueSound?.('judge-strike');
      }
      for (const p of c.targets) {
        if (this.hits.has(p.id) || !judgeStrikeContact({ x: p.oldX, y: p.oldY }, p, verdict)) continue;
        this.hits.add(p.id);
        this.clearAtImpact.delete(p.id);
        c.damage(p.id, verdict.damage);
      }
    } else if (verdict) {
      for (const p of c.targets) if (human(p) && this.clearAtImpact.has(p.id)) this.earned.add(p.id);
      this.verdict = undefined;
    }
    if (this.nextBeat && now >= this.nextBeat) this.begin(c);
  }
}
