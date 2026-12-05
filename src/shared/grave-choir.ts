import type { SignatureContext } from './boss-director.ts';
import { choirNote, choirPlaces, choirRadius, choirStride, clearChoirFloor, type ChoirRay } from './choir-floor.ts';
import { distance } from './geometry.ts';
import { HZ, type Vec } from './protocol.ts';
import { serviceBeamContact } from './service-director.ts';

type Timed = { id: number; at: number; until: number };
export type ChoirVoice = Timed & Vec & {
  kind: 'service-choir-voice'; index: number; radius: number; health: number; maxHealth: number;
  oldX: number; oldY: number; moveUntil: number; killedAt: number;
};
type Note = Timed & { kind: 'service-choir-note'; voiceId: number; index: number; bornAt: number; rays: ChoirRay[];
  escape: Vec; lead: boolean; threshold: number; interrupted: number; cutAt: number };
type Silence = Timed & { kind: 'service-choir-silence'; choir: number[]; multiplier: number };
export type ChoirCue = ChoirVoice | Note | Silence;
export type ChoirSound = 'choir-move' | 'choir-cast' | 'choir-silence';
type Beat = { voiceId: number; chord: boolean; wide: boolean };
type Stride = { start: Vec; to: Vec; at: number; until: number; performer: Beat };
const tick = (seconds: number) => Math.ceil(HZ * seconds);
const point = ({ x, y }: Vec) => ({ x, y });
const active = (p: SignatureContext['targets'][number]) => !('connected' in p) || p.connected === true;

export const choirRules = {
  singers: 3, voiceHealthFraction: .34, voiceRadius: choirRadius, width: 24,
  openingWarning: 1.7, answeringWarning: 1.45, noteSeconds: .48,
  silenceSeconds: 2.9, silenceMultiplier: 1.35, advancedSilenceMultiplier: 1.46,
  leadDamage: 17, chordDamage: 19, leadInterrupt: 42, advancedLeadInterrupt: 58,
  answerInterrupt: 46, advancedAnswerInterrupt: 64, cycle: 6.1,
} as const;

export class GraveChoir {
  private voices: ChoirVoice[] = [];
  private next: Beat[] = [];
  private stride: Stride | undefined;
  private note: Note | undefined;
  private silence: Silence | undefined;
  private hitActors = new Set<string>();
  private verse = 0;
  private lead = false;
  private prize = false;
  private advanced = false;
  private nextBeat = 0;
  private targetId: string | undefined;
  private maxHealth = 0;
  private now = 0;
  nextSignatureAt = 0;
  releaseAt = 0;

  reset(encounter: boolean) {
    this.next = [];
    this.stride = this.note = this.silence = undefined;
    this.hitActors.clear();
    this.targetId = undefined;
    this.lead = this.prize = false;
    this.releaseAt = this.nextBeat = this.nextSignatureAt = 0;
    for (const voice of this.voices) { voice.moveUntil = 0; voice.oldX = voice.x; voice.oldY = voice.y; }
    if (encounter) {
      this.voices = [];
      this.verse = 0;
      this.maxHealth = this.now = 0;
    }
  }

  prepare(c: SignatureContext) {
    if (this.voices.length) return;
    this.now = c.tick;
    this.maxHealth = c.bossMaximumHealth ?? 1000;
    const health = this.maxHealth * choirRules.voiceHealthFraction;
    this.voices = choirPlaces(c, c.boss).map((site, index) => ({ kind: 'service-choir-voice', id: c.id(), ...site,
      oldX: site.x, oldY: site.y, radius: choirRules.voiceRadius, index, health, maxHealth: health,
      at: c.tick, until: Number.MAX_SAFE_INTEGER, moveUntil: 0, killedAt: 0 }));
  }

  rescale(health: number) {
    if (!this.maxHealth || this.maxHealth === health) return;
    const ratio = health / this.maxHealth;
    for (const voice of this.voices) {
      voice.health *= ratio;
      voice.maxHealth *= ratio;
    }
    this.maxHealth = health;
  }

  busy(now: number) {
    return this.lead || this.next.length > 0 || !!this.stride || !!this.note || !!this.nextBeat || (this.silence?.until ?? 0) > now;
  }

  cues(): ChoirCue[] {
    const result: ChoirCue[] = [...this.voices];
    if (this.note && this.now < this.note.until) result.push(this.note);
    if (this.silence && this.now < this.silence.until) result.push(this.silence);
    return structuredClone(result);
  }

  weakPoints() { return this.voices.filter(voice => voice.health > 0); }
  owns(id: number) { return this.voices.some(voice => voice.id === id); }

  hit(id: number, damage: number, now: number) {
    const voice = this.voices.find(singer => singer.id === id);
    if (!voice || voice.health <= 0 || damage <= 0) return 0;
    const bonus = this.silence && this.silence.at <= now && now < this.silence.until ? this.silence.multiplier : 1;
    const actual = Math.min(voice.health, damage * bonus);
    voice.health -= actual;
    if (voice.health <= 0) {
      voice.killedAt = now;
      voice.moveUntil = 0;
    }
    const note = this.note;
    if (note?.voiceId === id && !note.cutAt && now < note.until) {
      const warning = now < note.at;
      if (warning) note.interrupted = Math.min(note.threshold, note.interrupted + actual);
      if (voice.health <= 0 || warning && note.interrupted >= note.threshold) {
        this.prize ||= warning && note.lead;
        note.cutAt = Math.max(1, now);
        note.until = now + tick(.45);
        this.nextBeat = note.until + tick(.23);
      }
    }
    return actual;
  }

  private target(c: SignatureContext) {
    const targets = (c.aimTargets ?? c.targets).filter(active);
    return targets.length ? targets.find(p => p.id === this.targetId) ?? targets[this.verse % targets.length] : undefined;
  }

  cast(c: SignatureContext, at: Vec) {
    if (this.busy(c.tick)) return;
    this.prepare(c);
    this.advanced = c.brutal;
    this.verse++;
    this.lead = true;
    this.prize = false;
    const picked = 'id' in at && typeof at.id === 'string' ? at.id : undefined;
    this.targetId = picked;
    const living = this.weakPoints();
    const remaining = living.toSorted((left, right) => distance(left, at) - distance(right, at));
    const first = remaining.shift();
    if (!first) { this.finish(c); return; }
    if (c.phase === 1 || (this.verse + c.phase) % 2 === 0 || c.variant === 'brutal') remaining.reverse();
    const order = [first, ...remaining];
    if (c.variant === 'crazed' && c.phase >= 1 && order.length > 1) order.push(first);
    if (c.variant === 'brutal' && c.phase >= 3 && remaining.length) order.push(remaining[0]);
    this.next = order.map((voice, index) => ({ voiceId: voice.id,
      chord: c.variant === 'crazed' && (index === 0 || index === 3) || c.phase >= 2 && index === order.length - 1,
      wide: c.brutal || index > 0 && c.phase > 0 }));
    this.nextSignatureAt = c.tick + tick(choirRules.cycle);
    this.begin(c);
  }

  private begin(c: SignatureContext) {
    this.nextBeat = 0;
    const target = this.target(c);
    if (!target) { this.finish(c); return; }
    while (this.next.length) {
      const performer = this.next.shift()!;
      const voice = this.weakPoints().find(row => row.id === performer.voiceId);
      if (!voice) continue;
      const others = this.weakPoints().filter(row => row.id !== voice.id);
      const to = choirStride(c, voice, target, others, this.verse + voice.index, performer.wide);
      if (to) {
        const speed = (this.advanced ? 142 : 121) * Math.min(1.16, c.movementSpeedScale ?? 1);
        const until = c.tick + Math.ceil(distance(voice, to) / speed * HZ);
        voice.moveUntil = until;
        this.stride = { start: point(voice), to, at: c.tick, until, performer };
        c.cueSound?.('choir-move');
      } else this.mark(c, voice, target, performer);
      return;
    }
    this.finish(c);
  }

  private mark(c: SignatureContext, voice: ChoirVoice, target: Vec, performer: Beat) {
    const plan = choirNote(c, voice, target, choirRules.width, performer.chord, (this.verse + voice.index) % 2 ? -1 : 1);
    if (!plan) { this.nextBeat = c.tick + tick(.45); return; }
    const lead = this.lead;
    this.lead = false;
    const bornAt = c.tick, at = bornAt + tick(lead ? choirRules.openingWarning : choirRules.answeringWarning);
    const until = at + tick(choirRules.noteSeconds);
    const threshold = lead ? this.advanced ? choirRules.advancedLeadInterrupt : choirRules.leadInterrupt
      : this.advanced ? choirRules.advancedAnswerInterrupt : choirRules.answerInterrupt;
    this.note = { kind: 'service-choir-note', id: c.id(), voiceId: voice.id, index: voice.index,
      bornAt, at, until, ...plan, lead, threshold, interrupted: 0, cutAt: 0 };
    this.hitActors.clear();
    this.releaseAt = at;
    this.nextBeat = until + tick(.32);
    c.cueSound?.('choir-cast');
  }

  private finish(c: SignatureContext) {
    this.next = [];
    this.lead = false;
    this.nextBeat = 0;
    this.nextSignatureAt = Math.max(this.nextSignatureAt, c.tick + tick(.86));
    if (!this.prize) return;
    this.prize = false;
    const choir = this.weakPoints().map(voice => voice.id);
    if (!choir.length) return;
    this.silence = { kind: 'service-choir-silence', id: c.id(), choir, at: c.tick,
      until: c.tick + tick(choirRules.silenceSeconds), multiplier: this.advanced ? choirRules.advancedSilenceMultiplier : choirRules.silenceMultiplier };
    this.nextSignatureAt = Math.max(this.nextSignatureAt, this.silence.until + tick(.3));
    c.cueSound?.('choir-silence');
  }

  step(c: SignatureContext) {
    if (c.paused) return;
    const now = this.now = c.tick;
    for (const voice of this.voices) { voice.oldX = voice.x; voice.oldY = voice.y; }
    if (this.silence && now >= this.silence.until) this.silence = undefined;
    const stride = this.stride;
    if (stride) {
      const voice = this.weakPoints().find(row => row.id === stride.performer.voiceId);
      const target = this.target(c);
      if (voice && target) {
        const u = Math.min(1, (now - stride.at + 1) / (stride.until - stride.at));
        const to = { x: stride.start.x + (stride.to.x - stride.start.x) * u,
          y: stride.start.y + (stride.to.y - stride.start.y) * u };
        const open = clearChoirFloor(c, voice, to, voice.radius);
        if (open) { voice.x = to.x; voice.y = to.y; }
        if (open && now + 1 < stride.until) return;
        voice.moveUntil = 0;
        this.stride = undefined;
        this.mark(c, voice, target, stride.performer);
      } else {
        if (voice) voice.moveUntil = 0;
        this.stride = undefined;
        this.begin(c);
      }
      return;
    }
    if (this.note && now >= this.note.until) this.note = undefined;
    const note = this.note;
    if (note && now >= note.at && !note.cutAt) for (const actor of c.targets) {
      if (this.hitActors.has(actor.id) || !note.rays.some(ray => serviceBeamContact({ x: actor.oldX, y: actor.oldY }, actor, ray))) continue;
      this.hitActors.add(actor.id);
      c.damage(actor.id, (note.rays.length > 1 ? choirRules.chordDamage : choirRules.leadDamage) * c.damageScale);
    }
    if (this.nextBeat && now >= this.nextBeat) this.begin(c);
  }
}
